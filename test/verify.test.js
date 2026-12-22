import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "fs";
import { parsePage, evaluate } from "../lib/marketplace.js";
import * as stn from "../lib/stn.js";
import * as mannco from "../lib/mannco.js";
import * as steam from "../lib/steam.js";
import * as next from "../lib/next-backpack.js";
import { loadCases, loadStnCases, loadManncoCases, loadSteamCases, loadNextCases, sweepCases } from "../lib/cases.js";
import { browserScript, changes } from "../tools/verify.mjs";
import { caseSeries, notOnSteam } from "../tools/update-data.mjs";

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

test("STN: reads found, missing and unreadable pages", () => {
    const stnHtml = title => `<title>\n${title} </title><script>itemData = {"itemName":"x"}</script>`;
    assert.deepEqual(stn.parsePage(200, stnHtml("Tyrant&#039;s Helm")), { status: 200, title: "Tyrant's Helm", found: true });
    assert.deepEqual(stn.parsePage(200, "<title>Item not found!</title>"), { status: 200, title: null, found: false });
    for (const [status, body] of [[403, "<title>Captcha</title>"], [200, "<title>Captcha</title>"], [200, ""]]) {
        assert.equal(stn.parsePage(status, body).found, null);
    }
});

test("STN: results", () => {
    const found = title => ({ status: 200, title, found: true });
    const missing = { status: 200, title: null, found: false };
    const result = (key, pages, wrong) => stn.evaluate([{ id: "x", key, wrong }], pages)[0].result;
    assert.equal(result("Bat", { Bat: found("Bat") }), "ok");
    assert.equal(result("Hot Case", { "Hot Case": found("The Hot Case") }), "ok");
    assert.equal(result("Killstreak Bat Kit", { "Killstreak Bat Kit": found("Killstreak Bat Kit With Hot Rod") }), "ok");
    assert.equal(result("Bat", { Bat: found("Bat With Hot Rod") }), "fail");
    assert.equal(result("Bat", { Bat: missing }), "no-stock");
    assert.equal(result("Bat", {}), "not-checked");
    assert.equal(result(null, { Ball: missing }, ["Ball"]), "ok");
    assert.equal(result(null, { Ball: found("Ball") }, ["Ball"]), "fail");
    assert.equal(result(null, {}, ["Ball"]), "not-checked");
});

test("STN: the browser script runs on its own", async () => {
    const requested = [];
    const fetch = async url => (requested.push(url), { status: 200, text: async () => '<title>Crate Series #1</title>itemName' });
    const run = new Function("fetch", "console", "setTimeout", `return ${browserScript([{ id: "x", key: "Crate Series #1", wrong: [] }], "cases", "stn")}`);
    assert.deepEqual(await run(fetch, { table() {}, log() {} }, resolve => resolve()), { ok: 1 });
    assert.deepEqual(requested, ["https://stntrading.eu/item/tf2/Crate+Series+%231"]);
    delete globalThis.tradingLinksReport;
});

test("Mannco.store: both slug styles, The, and the exceptions", () => {
    const slugs = read("mannco-slugs.json");
    for (const [name, slug] of [
        ["Vintage Tyrant's Helm", "vintage-tyrants-helm"], // old style
        ["Collector's Shortstop Chemistry Set", "collector-s-shortstop-chemistry-set"], // new style
        ["Somebody's Brand-New Hat Mk.II", "somebody-s-brand-new-hat-mk-ii"], // not in the list
        ["The Somebody's Brand-New Hat", "the-somebody-s-brand-new-hat"],
        ["Team Captain", "the-team-captain"],
        ["Uncraftable Team Captain", "uncraftable-the-team-captain"],
        ["The Medi Gun", "medi-gun"],
        ["Strange Haunted Ghosts Übersaw (Field-Tested)", "strange-haunted-ghosts-ubersaw-field-tested"],
        ["Unleash the Beast Cosmetic Case", "unleash-the-beast-cosmetic-case-1"],
        ["Summer 2026 War Paint Case", "cool-summer-2026-war-paint-case"],
    ]) assert.equal(mannco.manncoSlug(name, slugs), slug, name);
});

test("Mannco.store: a filter knows everything that was put in", () => {
    const keys = Array.from({ length: 2000 }, (_, i) => `item-${i}`);
    const filter = mannco.makeFilter(keys, 10, 7);
    assert.ok(keys.every(key => mannco.inFilter(filter, key)));
    const others = keys.filter(key => mannco.inFilter(filter, "other-" + key)).length;
    assert.ok(others < 60, `${others} of 2000 others`);
});

test("Mannco.store: reads pages, and unreadable ones are never a pass", () => {
    assert.deepEqual(mannco.parsePage(200, '<h1 class="page-heading__title"><!--[--><!--]-->★ Hot Unusual Tyrant&#x27;s Bat <!--]--></h1>'), { status: 200, title: "Hot Unusual Tyrant's Bat", found: true });
    assert.deepEqual(mannco.parsePage(200, '<title>Other</title><h1 class="page-heading__title">Bat</h1>'), { status: 200, title: "Bat", found: true });
    assert.equal(mannco.parsePage(404, "").found, false);
    assert.equal(mannco.parsePage(403, "<title>Just a moment...</title>").found, null);
    assert.equal(mannco.parsePage(200, "<title>Just a moment...</title>").found, null);
    const found = title => ({ status: 200, title, found: true }), missing = { status: 404, title: null, found: false };
    const result = (key, pages, wrong) => mannco.evaluate([{ id: "x", key, title: "Bat", wrong }], pages)[0].result;
    assert.equal(result("bat", { bat: found("Bat") }), "ok");
    assert.equal(result("bat", { bat: found("Ball") }), "fail");
    assert.equal(result("bat", { bat: missing }), "no-stock");
    assert.equal(result("bat", {}), "not-checked");
    assert.equal(result(null, { ball: found("Ball") }, ["ball"]), "fail");
    assert.equal(result(null, { ball: missing }, ["ball"]), "ok");
});

test("Steam: reads listed, not listed and unclear pages", () => {
    const listed = String.raw`x{\"success\":true,\"appid\":440} \\\"cSellOrders\\\":34,`;
    const none = String.raw`x{\"success\":false,\"debug\":\"Failed to load item description\"}`;
    assert.deepEqual(steam.parsePage(200, listed), { status: 200, listed: 34 });
    assert.deepEqual(steam.parsePage(200, none), { status: 200, listed: 0 });
    assert.equal(steam.parsePage(200, String.raw`{\"success\":false,\"debug\":\"Busy\"}`).listed, null);
    assert.equal(steam.parsePage(200, "<title>Market Item</title>").listed, null);
    assert.equal(steam.parsePage(429, none).listed, null);
    const result = page => steam.evaluate([{ id: "x", key: "Bat" }], page ? { Bat: page } : {})[0].result;
    assert.equal(result({ status: 200, listed: 2 }), "ok");
    assert.equal(result({ status: 200, listed: 0 }), "no-stock");
    assert.equal(result({ status: 429, listed: null }), "not-checked");
    assert.equal(result(), "not-checked");
});

test("next.backpack.tf: reads snapshots, empty ones and errors", () => {
    assert.equal(next.parsePage(200, '{"listings":[{},{}]}').listed, 2);
    assert.equal(next.parsePage(200, "{}").listed, 0);
    assert.equal(next.parsePage(200, '{"message":"Invalid token"}').listed, null);
    assert.equal(next.parsePage(429, "{}").listed, null);
    assert.equal(next.parsePage(200, "<html>").listed, null);
});

test("Steam: Unique gear is sold only from a collection or as an exception", () => {
    const item = (defindex, name, item_class = "tf_wearable") => ({ defindex, name, item_name: name, item_class });
    const items = [item(1, "Craft Hat"), item(2, "Bat", "tf_weapon_bat"), item(3, "Case Hat"), item(4, "Old Hat"), item(5, "Earbuds"), item(6, "Key", "tool"), item(9, "Taunt", "no_entity")];
    assert.deepEqual(notOnSteam(items, { a: { items: { rare: { "Case Hat": "1" } } } }, ["Earbuds"]), [[1, 2], 4, 9]);
});

test("series numbers of cases come from the game files", () => {
    const items = [{ defindex: 1, item_name: "The Weapons Case" }, { defindex: 2, item_name: "Mann Co. Supply Crate" }, { defindex: 3, item_name: "Hat" }];
    const game = { 1: { static_attrs: { "set supply crate series": "93" } }, 2: { attributes: { "set supply crate series": { value: "5" } } }, 3: {} };
    assert.deepEqual(caseSeries(items, game), { "Limited Late Summer Crate": 86, "Weapons Case": 93 });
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
        assert.ok(c.stn.name === null || c.stn.name, c.id);
        assert.ok(!c.stn.wrong?.includes(c.stn.name), c.id);
        assert.ok(c.next.name === null || c.next.name, c.id);
        assert.ok(c.steam.name === null || c.steam.name, c.id);
        assert.ok(c.mannco.slug === null || (/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.mannco.slug) && c.mannco.title), c.id);
        assert.ok(!c.mannco.wrong?.includes(c.mannco.slug), c.id);
        if (!c.marketplace || c.marketplace.sku === null) continue;
        assert.match(c.marketplace.sku, /^\d+;\d+(;[a-z]+-?\d*)*$/, c.id);
        assert.ok(c.marketplace.title, c.id);
        for (const [sku, reason] of Object.entries(c.marketplace.wrong ?? {})) {
            assert.notEqual(sku, c.marketplace.sku);
            assert.ok(["title", "empty"].includes(reason), c.id);
        }
    }
    assert.equal(loadCases().length, cases.filter(c => c.marketplace).length - 1); // the kit without a target has no page
    assert.ok(loadStnCases().length > 50);
    assert.ok(loadManncoCases().length > 50);
    assert.ok(loadSteamCases().length > 50);
    assert.ok(loadNextCases().length > 50);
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
