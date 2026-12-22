// Reads Steam Market item pages and compares them with the expected names.

// A page is { status, listed }: how many are for sale now, 0 for none, or null when the page has no
// clear answer. Steam sends HTTP 200 for every name, also for made-up ones, and says inside the page
// whether it could load the item. That fails for an item that exists but isn't for sale, too.
export function parsePage(status, html) {
    const answer = html.match(/\{\\*"success\\*":(true|false),\\*"(?:appid|debug)\\*":\\*"?([^,}\\]*)/);
    let listed = null;
    if (status === 200 && answer?.[1] === "true") listed = Number(html.match(/cSellOrders\\*":(\d+)/)?.[1] ?? 1);
    if (status === 200 && answer?.[1] === "false" && answer[2] === "Failed to load item description") listed = 0;
    return { status, listed };
}

// cases: [{ id, key }], pages: { name: page }. key is the market name.
// Returns [{ id, key, result, notes }], result: "ok" | "no-stock" | "not-checked".
// There is no "fail": Steam can't tell a wrong name from one that nobody is selling.
export function evaluate(cases, pages) {
    return cases.map(({ id, key }) => {
        const page = pages[key];
        if (typeof page?.listed !== "number") return { id, key, result: "not-checked", notes: [`"${key}" could not be read (HTTP ${page?.status ?? "none"})`] };
        return { id, key, result: page.listed > 0 ? "ok" : "no-stock", notes: [] };
    });
}
