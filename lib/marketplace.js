// Reads Marketplace.tf item pages and compares them with the expected links.
// These functions are also pasted into a browser tab (tools/verify.mjs), so each one must be
// self-contained: no imports and no helpers from outside.

// A page is { status, title, available }. title and available are null when the page isn't an
// item page (a Cloudflare check, an error, a new layout).
export function parsePage(status, html) {
    const title = html.match(/<meta property="og:title" content="([^"]*)"/)?.[1] ?? null;
    const stock = html.match(/class="current-bids">\s*(?:<h3>)?\s*(None|[\d,]+) Available/)?.[1] ?? null;
    return {
        status,
        title: title && title.replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&"),
        available: stock === null ? null : stock === "None" ? 0 : Number(stock.replace(/,/g, "")),
    };
}

// cases: [{ id, sku, title, wrong: { sku: "title" | "empty" } }], pages: { sku: page }
//   wrong "title": this code must open a differently named page.
//   wrong "empty": this code opens a page with the same name, but it must have no stock.
// Returns [{ id, sku, result, notes }], result: "ok" | "no-stock" | "fail" | "not-checked".
// "no-stock" is the right page with nothing for sale today, so its code is less certain.
export function evaluate(cases, pages) {
    const readable = page => Boolean(page) && page.status === 200 && page.title !== null && page.available !== null;
    return cases.map(({ id, sku, title, wrong = {} }) => {
        const page = pages[sku];
        if (!readable(page)) return { id, sku, result: "not-checked", notes: [`no readable page (HTTP ${page?.status ?? "none"})`] };
        const failures = [];
        const unread = [];
        if (page.title !== title) failures.push(`title is "${page.title}", expected "${title}"`);
        for (const [code, reason] of Object.entries(wrong)) {
            const other = pages[code];
            if (!readable(other)) {
                unread.push(`${code} could not be read`);
            } else if (reason === "title" && other.title === title) {
                failures.push(`${code} used to open another page and now opens this item`);
            } else if (reason === "empty" && other.available > 0) {
                failures.push(`${code} used to be empty and now has ${other.available} in stock`);
            }
        }
        const result = failures.length ? "fail" : unread.length ? "not-checked" : page.available === 0 ? "no-stock" : "ok";
        return { id, sku, result, notes: [...failures, ...unread] };
    });
}
