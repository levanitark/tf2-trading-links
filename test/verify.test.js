import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { parsePage, evaluate } from "../lib/marketplace.js";
import { loadCases, sweepCases } from "../lib/cases.js";
import { browserScript, changes } from "../tools/verify.mjs";

const read = file => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8"));
const html = (title, stock) => `<meta property="og:title" content="${title}" /><div class="current-bids">\n\t${stock}\n</div>`;
const page = (title, available) => ({ status: 200, title, available });
const one = (c, pages) => evaluate([{ id: "x", sku: "1;6", title: "Bat", ...c }], pages)[0];

test("reads the title and stock of a page", () => {
    assert.deepEqual(parsePage(200, html("Tyrant&#039;s Helm", "4,875 Available")), page("Tyrant's Helm", 4875));
    assert.deepEqual(parsePage(200, html("Bat", "<h3>None Available</h3>")), page("Bat", 0));
    assert.deepEqual(parsePage(403, "<title>Just a moment...</title>"), { status: 403, title: null, available: null });
});

test("a page that can't be read is never a pass", () => {
    assert.equal(one({}, {}).result, "not-checked");
    assert.equal(one({}, { "1;6": { status: 403, title: null, available: null } }).result, "not-checked");
    assert.equal(one({ wrong: { "2;6": "empty" } }, { "1;6": page("Bat", 3) }).result, "not-checked");
});

test("fails on another title, and when a known-bad code starts working", () => {
    assert.equal(one({}, { "1;6": page("Bat", 3) }).result, "ok");
    assert.equal(one({}, { "1;6": page("Bat", 0) }).result, "no-stock");
    assert.equal(one({}, { "1;6": page("Unknown sku 1;6", 0) }).result, "fail");
    assert.equal(one({ wrong: { "2;6": "title" } }, { "1;6": page("Bat", 3), "2;6": page("Bat", 0) }).result, "fail");
    assert.equal(one({ wrong: { "2;6": "empty" } }, { "1;6": page("Bat", 3), "2;6": page("Bat", 1) }).result, "fail");
    assert.equal(one({ wrong: { "2;6": "empty" } }, { "1;6": page("Bat", 3), "2;6": page("Bat", 0) }).result, "ok");
});

test("the browser script runs on its own", async () => {
    const pages = { "1;6": html("Bat", "3 Available"), "2;6": html("Unknown sku 2;6", "<h3>None Available</h3>") };
    const fetch = async url => ({ status: 200, text: async () => pages[url.split("/").pop()] });
    const run = new Function("fetch", "console", `return ${browserScript([{ id: "x", sku: "1;6", title: "Bat", wrong: { "2;6": "title" } }], "cases")}`);
    assert.deepEqual(await run(fetch, { table() {}, log() {} }), { ok: 1 });
    delete globalThis.tradingLinksReport;
});

test("lists what changed between two runs", () => {
    const ok = { problems: [], noStock: [] };
    const failed = { problems: [{ id: "x", result: "fail", notes: [] }], noStock: ["y"] };
    assert.deepEqual(changes(ok, failed), ["y: ok -> no-stock", "x: ok -> fail"]);
    assert.deepEqual(changes(failed, ok), ["y: no-stock -> ok", "x: fail -> ok"]);
    assert.deepEqual(changes(null, failed), []);
});

test("cases are complete and unique", () => {
    const { cases } = read("cases.json");
    assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
    for (const c of cases) {
        assert.ok(c.backpack.path.startsWith("/stats/") && c.backpack.data.defindex && c.backpack.title, c.id);
        if (c.marketplace.sku === null) continue;
        assert.match(c.marketplace.sku, /^\d+;\d+(;[a-z]+-?\d*)*$/, c.id);
        assert.ok(c.marketplace.title, c.id);
        for (const [sku, reason] of Object.entries(c.marketplace.wrong ?? {})) {
            assert.notEqual(sku, c.marketplace.sku);
            assert.ok(["title", "empty"].includes(reason), c.id);
        }
    }
    assert.equal(loadCases().length, cases.length - 1); // the kit without a target has no page
});

test("the map is consistent", () => {
    const map = read("defindex-map.json");
    assert.equal(map.stockWeapons[18], 205);
    assert.equal(map.skins[0].Pistol, 15013);
    assert.equal(map.warPaints[102], 16102);
    assert.equal(map.warPaints[200], 17200);
    assert.equal(map.strangifiers[594], 5722);
    assert.equal(map.crates[5022][71], 5041);
    const sweep = sweepCases(map);
    assert.equal(new Set(sweep.map(c => c.sku)).size, sweep.length);
    assert.ok(sweep.every(c => !c.title.includes("undefined")));
});
