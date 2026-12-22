// Checks the links in data/ against the live site.
//
//   npm run verify                      writes out/verify-marketplace.js
//   npm run verify -- --sweep           same, for every skin, war paint and crate in the map
//   npm run verify -- --stn             writes out/verify-stn.js
//   npm run verify -- --mannco          writes out/verify-mannco.js
//   npm run verify -- --steam           checks the Steam Market right away and saves the result
//   npm run verify -- --next            same for next.backpack.tf; needs BPTF_API_TOKEN in the environment
//   npm run verify -- report.json       saves the result to status/ and lists what changed
//
// The other sites turn away scripts, so the check runs in a normal browser tab: open the site, paste the
// generated file into the DevTools console, then save the report it prints. It makes 4 requests at
// a time on Marketplace.tf, and one at a time with a pause on STN.tf and Mannco.store.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import * as marketplace from "../lib/marketplace.js";
import * as stn from "../lib/stn.js";
import * as mannco from "../lib/mannco.js";
import * as steam from "../lib/steam.js";
import * as next from "../lib/next-backpack.js";
import { loadCases, loadStnCases, loadManncoCases, loadSteamCases, loadNextCases, sweepCases } from "../lib/cases.js";

const root = new URL("../", import.meta.url);

const SITES = {
    marketplace: {
        ...marketplace,
        home: "https://marketplace.tf",
        workers: 4,
        pause: 0,
        pagesOf: c => [c.sku, ...Object.keys(c.wrong ?? {})],
        pageUrl: sku => "https://marketplace.tf/items/tf2/" + sku,
    },
    stn: {
        ...stn,
        home: "https://stntrading.eu",
        workers: 1,
        pause: 800,
        pagesOf: c => [c.key, ...c.wrong].filter(name => name !== null),
        pageUrl: name => "https://stntrading.eu/item/tf2/" + name.split(" ").map(encodeURIComponent).join("+"),
    },
    mannco: {
        parsePage: mannco.parsePage,
        evaluate: mannco.evaluate,
        home: "https://mannco.store",
        workers: 1,
        pause: 700,
        pagesOf: c => [c.key, ...c.wrong].filter(slug => slug !== null),
        pageUrl: slug => "https://mannco.store/item/440-" + slug,
    },
    steam: {
        ...steam,
        home: "https://steamcommunity.com/market/",
        workers: 1,
        pause: 7000,
        pagesOf: c => [c.key],
        pageUrl: name => "https://steamcommunity.com/market/listings/440/" + encodeURIComponent(name),
    },
    next: {
        parsePage: next.parsePage,
        evaluate: next.evaluate,
        home: "https://next.backpack.tf",
        workers: 1,
        pause: 1100,
        pagesOf: c => [c.key],
        pageUrl: name => "https://backpack.tf/api/classifieds/listings/snapshot?appid=440&sku=" + encodeURIComponent(name),
    },
};

export function browserScript(cases, kind, site = "marketplace") {
    const { parsePage, evaluate, workers, pause, pagesOf, pageUrl } = SITES[site];
    return `(async () => {
${parsePage}
${evaluate}
const kind = ${JSON.stringify(kind)};
const cases = ${JSON.stringify(cases)};
const queue = ${JSON.stringify([...new Set(cases.flatMap(pagesOf))])};
const pageUrl = ${pageUrl};
const total = queue.length;
const pages = {};
let blocked = 0;
await Promise.all(Array.from({ length: ${workers} }, async () => {
    while (queue.length && blocked < 5) {
        const key = queue.shift();
        try {
            const res = await fetch(pageUrl(key), { headers: globalThis.tradingLinksHeaders ?? {} });
            pages[key] = parsePage(res.status, await res.text());
            if (res.status === 403 || res.status === 429) blocked++;
        } catch {
            pages[key] = { status: 0, title: null };
        }
        await new Promise(resolve => setTimeout(resolve, ${pause}));
    }
}));
const results = evaluate(cases, pages);
const counts = {};
for (const r of results) counts[r.result] = (counts[r.result] ?? 0) + 1;
const noStock = results.filter(r => r.result === "no-stock").map(r => r.id);
const problems = results.filter(r => r.result === "fail" || r.result === "not-checked");
globalThis.tradingLinksReport = JSON.stringify({ site: ${JSON.stringify(site)}, kind, checkedAt: new Date().toISOString(), counts, problems, noStock }, null, 1);
console.table(problems.map(r => ({ ...r, notes: r.notes.join("; ") })));
console.log(Object.keys(pages).length + " of " + total + " pages read.", counts, "Run copy(tradingLinksReport) and save it as report.json.");
return counts;
})()
`;
}

// What changed since the last saved run, one line per item. A report lists only the items that
// aren't "ok".
export function changes(before, after) {
    if (!before) return [];
    const byId = report => new Map([...report.noStock.map(id => [id, "no-stock"]), ...report.problems.map(r => [r.id, r.result])]);
    const [old, now] = [byId(before), byId(after)];
    return [...new Set([...old.keys(), ...now.keys()])]
        .map(id => [id, old.get(id) ?? "ok", now.get(id) ?? "ok"])
        .filter(([, from, to]) => from !== to)
        .map(([id, from, to]) => `${id}: ${from} -> ${to}`);
}

function save(json, file) {
    const report = JSON.parse(json);
    if (!Object.hasOwn(SITES, report.site) || !["cases", "sweep"].includes(report.kind) || !Array.isArray(report.problems) || !Array.isArray(report.noStock)) throw new Error(`${file} is not a verify report`);
    const target = new URL(`status/${report.site}-${report.kind}.json`, root);
    const before = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : null;
    for (const line of changes(before, report)) console.log("changed  " + line);
    for (const r of report.problems) console.log(`${r.result.padEnd(12)}${r.id}: ${r.notes.join("; ")}`);
    writeFileSync(target, JSON.stringify(report, null, 1) + "\n");
    console.log(`${report.checkedAt.slice(0, 10)}  ${Object.entries(report.counts).map(([k, n]) => `${n} ${k}`).join(", ")}`);
    if (report.problems.length) process.exitCode = 1;
}

if (import.meta.main) {
    const args = process.argv.slice(2);
    const file = args.find(a => !a.startsWith("--"));
    if (file) {
        save(readFileSync(file, "utf8"), file);
    } else if (args.includes("--steam") || args.includes("--next")) {
        const site = args.includes("--next") ? "next" : "steam";
        if (site === "next") {
            if (!process.env.BPTF_API_TOKEN) throw new Error("Set BPTF_API_TOKEN to your backpack.tf access token");
            globalThis.tradingLinksHeaders = { "X-Auth-Token": process.env.BPTF_API_TOKEN };
        }
        await (0, eval)(browserScript(site === "next" ? loadNextCases() : loadSteamCases(), "cases", site)); // our own script, as in a browser
        save(globalThis.tradingLinksReport, `the ${site} check`);
    } else {
        const site = args.includes("--stn") ? "stn" : args.includes("--mannco") ? "mannco" : "marketplace";
        if (site !== "marketplace" && args.includes("--sweep")) throw new Error("--sweep is for Marketplace.tf only");
        const kind = args.includes("--sweep") ? "sweep" : "cases";
        const cases = site === "stn" ? loadStnCases() : site === "mannco" ? loadManncoCases() : kind === "sweep" ? sweepCases() : loadCases();
        mkdirSync(new URL("out/", root), { recursive: true });
        writeFileSync(new URL(`out/verify-${site}.js`, root), browserScript(cases, kind, site));
        console.log(`Wrote out/verify-${site}.js (${cases.length} items).`);
        console.log(`Open ${SITES[site].home}, paste the file into the DevTools console, and save the report.`);
        console.log("Then run: npm run verify -- report.json");
    }
}
