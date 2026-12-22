// Reads backpack.tf's listing snapshots and compares them with the expected names.

// A page is { status, listed }: how many listings the last snapshot has, 0 when there is none, or null
// when the answer isn't clear. A wrong name gives the same empty answer as an item without listings.
export function parsePage(status, text) {
    let data = null;
    try {
        data = JSON.parse(text);
    } catch {
        // not JSON: an error page
    }
    const clear = status === 200 && data && !data.message;
    return { status, listed: clear ? (data.listings ?? []).length : null };
}

export { evaluate } from "./steam.js";
