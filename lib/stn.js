// Reads STN.tf item pages and compares them with the expected links.
// Like lib/marketplace.js, each function is pasted into a browser tab, so it must be self-contained.

// A page is { status, title, found }. title and found are null when it isn't an item page
// (a captcha, an error, a new layout).
export function parsePage(status, html) {
    const text = html.match(/<title>\s*([^<]*?)\s*<\/title>/)?.[1] ?? "";
    const title = text.replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
    if (status === 200 && title === "Item not found!") return { status, title: null, found: false };
    const isItem = status === 200 && title !== "" && /itemName/.test(html);
    return { status, title: isItem ? title : null, found: isItem ? true : null };
}

// cases: [{ id, key, wrong: [name] }], pages: { name: page }. key is the STN name, or null when
// there should be no link. The names in wrong must not have a page.
// Returns [{ id, key, result, notes }], result: "ok" | "no-stock" | "fail" | "not-checked".
// "no-stock" here means that STN doesn't have the item, so the name rests on similar items.
export function evaluate(cases, pages) {
    return cases.map(({ id, key, wrong = [] }) => {
        const failures = [];
        const unread = [...(key === null ? [] : [key]), ...wrong].filter(name => typeof pages[name]?.found !== "boolean");
        const page = pages[key];
        // STN adds "The" to some names, and opens kits with one of their sheens.
        const isKit = / Kit( Fabricator)?$/.test(key ?? "");
        if (page?.found && page.title.replace(/^The /, "") !== key.replace(/^The /, "") && !(isKit && page.title.startsWith(key + " With "))) {
            failures.push(`title is "${page.title}", expected "${key}"`);
        }
        for (const name of wrong) if (pages[name]?.found) failures.push(`"${name}" used to be missing and now has a page`);
        const result = failures.length ? "fail" : unread.length ? "not-checked" : key !== null && !page.found ? "no-stock" : "ok";
        return { id, key, result, notes: [...failures, ...unread.map(name => `"${name}" could not be read (HTTP ${pages[name]?.status ?? "none"})`)] };
    });
}
