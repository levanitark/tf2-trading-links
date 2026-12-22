// Mannco.store item links: the slug rules, the data that they need, and the live check.

// "Vintage Tyrant's Helm" → "vintage-tyrants-helm", or with dashes "vintage-tyrant-s-helm".
// Mannco made links the first way for years, and the second way for everything added since.
export function slugify(name, dashes = false) {
    return name
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, text => (dashes || /[\s-]/.test(text) ? "-" : ""))
        .replace(/^-+|-+$/g, "");
}

// 32-bit FNV-1a.
function fnv1a(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
    return hash;
}

function bitPositions(key, hashes, size) {
    const first = fnv1a(key), step = fnv1a("#" + key) | 1;
    return Array.from({ length: hashes }, (_, i) => ((first + Math.imul(i, step)) >>> 0) % size);
}

// A Bloom filter: a list too long to ship, as a few bits per entry. It knows every entry that was
// put in, and now and then also says yes to another one.
export function makeFilter(keys, bitsPerKey, hashes) {
    const bytes = new Uint8Array(Math.ceil((keys.length * bitsPerKey) / 8));
    for (const key of keys) for (const bit of bitPositions(key, hashes, bytes.length * 8)) bytes[bit >> 3] |= 1 << (bit & 7);
    return { hashes, bits: Buffer.from(bytes).toString("base64") };
}

const decoded = new WeakMap();
export function inFilter(filter, key) {
    if (!decoded.has(filter)) decoded.set(filter, Uint8Array.from(atob(filter.bits), c => c.charCodeAt(0)));
    const bytes = decoded.get(filter);
    return bitPositions(key, filter.hashes, bytes.length * 8).every(bit => bytes[bit >> 3] & (1 << (bit & 7)));
}

// The slug (without "440-") for a name in Mannco's word order: "Uncraftable Team Captain",
// "Burning Flames Strange Unusual Team Captain". "The" may be there or not.
export function manncoSlug(name, { the, noThe, plain, renamed }) {
    const bare = name.replace(/^(Uncraftable )?The /, "$1");
    const bareKey = slugify(bare);
    const hasThe = inFilter(the, bareKey) || (bare !== name && !noThe.includes(bareKey));
    const full = hasThe ? bare.replace(/^(Uncraftable )?/, "$1The ") : bare;
    const key = slugify(full);
    if (Object.hasOwn(renamed, key)) return renamed[key] || key;
    return inFilter(plain, key) ? key : slugify(full, true);
}

const STRANGIFIER_SET = / Strangifier Chemistry Set( Series #\d+)?$/;

// items: Mannco's own list, [{ name, craftable, effect, url, assetcount }].
// schemaItems: TF2's, [{ defindex, item_name, proper_name }]. respelled: { old name: current name }.
export function buildSlugData(items, schemaItems, respelled = {}) {
    const entries = items.map(({ name, craftable, effect, url, assetcount = 0 }) => ({
        name: `${craftable ? "" : "Uncraftable "}${effect ? effect.replace("★ ", "") + " " : ""}${name.replace(/\s+/g, " ")}`,
        slug: url.replace(/^440-/, ""),
        stock: assetcount,
    }));
    // Some items have two pages. Link to the one with more stock.
    const better = (a, b) => !b || a.stock > b.stock || (a.stock === b.stock && a.slug.length < b.slug.length);
    const pick = keysOf => {
        const best = new Map();
        for (const entry of entries) for (const key of keysOf(entry)) if (better(entry, best.get(key))) best.set(key, entry);
        return best;
    };

    const byBareName = pick(({ name }) => [slugify(name.replace(/^(Uncraftable )?The /, "$1"))]);
    const withThe = [...byBareName].filter(([, e]) => /^(Uncraftable )?The /.test(e.name)).map(([key]) => key);
    const the = makeFilter(withThe, 32, 22);
    const wrong = [...byBareName.keys()].filter(key => inFilter(the, key) && !withThe.includes(key));
    if (wrong.length) throw new Error(`the "The" filter also matches ${wrong}`);
    const proper = new Set(schemaItems.filter(i => i.proper_name).flatMap(i => [slugify(i.item_name), slugify(`Uncraftable ${i.item_name}`)]));
    const noThe = [...byBareName.keys()].filter(key => proper.has(key) && !withThe.includes(key)).sort();

    // These have a number that backpack.tf leaves out.
    const names = ({ name }) => [name, ...(/( Keyless Case|Late Summer Crate) Series #\d+$/.test(name) ? [name.replace(/ Series #\d+$/, "")] : [])];
    const best = pick(entry => names(entry).map(name => slugify(name)));
    const current = name => Object.entries(respelled).reduce((text, [old, now]) => text.replace(old, now), name);
    // One item can have two spellings with the same key: "Balkan's Brute" and "Balkans Brute".
    const dashed = new Map();
    for (const name of entries.flatMap(names).flatMap(name => [name, current(name)])) dashed.set(slugify(name), (dashed.get(slugify(name)) ?? new Set()).add(slugify(name, true)));
    const isPlain = ([key, e]) => e.slug === key && [...dashed.get(key)].some(slug => slug !== key);
    const plain = makeFilter([...best].filter(isPlain).map(([key]) => key), 10, 7);
    const renamed = {}; // what the rules get wrong, the filter's own mistakes included; "" = the plain slug
    for (const [key, e] of [...best].sort(([a], [b]) => (a < b ? -1 : 1))) {
        const slugs = inFilter(plain, key) ? [key] : [...dashed.get(key)];
        if (slugs.some(slug => slug !== e.slug)) renamed[key] = e.slug === key ? "" : e.slug;
    }

    // backpack.tf's Strangifier Chemistry Sets give the hat as a number.
    const defindexes = new Map([...schemaItems].reverse().map(i => [i.item_name, i.defindex]));
    const chemistrySets = {};
    for (const { name } of best.values()) {
        const target = STRANGIFIER_SET.test(name) && defindexes.get(name.replace(STRANGIFIER_SET, ""));
        if (target) chemistrySets[target] = name;
    }
    return { the, noThe, plain, renamed, chemistrySets };
}

// The two below are pasted into a browser tab, so each must be self-contained.

// A page is { status, title, found }. title and found are null when it isn't an item page or a
// "not found" (a captcha, an error, a new layout).
export function parsePage(status, html) {
    if (status === 404) return { status, title: null, found: false };
    // Not the <title>: the key page has its own.
    const heading = html.match(/<h1 class="page-heading__title">([\s\S]*?)<\/h1>/)?.[1];
    const title = heading?.replace(/<[^>]*>/g, "").trim().replace(/&#0?39;|&#x27;|&apos;/gi, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/^★ /, "");
    const isItem = status === 200 && !!title;
    return { status, title: isItem ? title : null, found: isItem ? true : null };
}

// cases: [{ id, key, title, wrong: [slug] }], pages: { slug: page }. key is the slug, or null when
// there should be no link. The slugs in wrong must not have a page.
// Returns [{ id, key, result, notes }], result: "ok" | "no-stock" | "fail" | "not-checked".
// "no-stock" here means that Mannco has no page for the item, so the slug rests on similar items.
export function evaluate(cases, pages) {
    return cases.map(({ id, key, title, wrong = [] }) => {
        const failures = [];
        const unread = [...(key === null ? [] : [key]), ...wrong].filter(slug => typeof pages[slug]?.found !== "boolean");
        const page = pages[key];
        if (page?.found && page.title !== title) failures.push(`title is "${page.title}", expected "${title}"`);
        for (const slug of wrong) if (pages[slug]?.found) failures.push(`"${slug}" used to be missing and now has a page`);
        const result = failures.length ? "fail" : unread.length ? "not-checked" : key !== null && !page.found ? "no-stock" : "ok";
        return { id, key, result, notes: [...failures, ...unread.map(slug => `"${slug}" could not be read (HTTP ${pages[slug]?.status ?? "none"})`)] };
    });
}
