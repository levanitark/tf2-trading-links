// Checks the links in data/ against the live site.
//
//   npm run verify                      writes out/verify-marketplace.js
//   npm run verify -- --sweep           same, for every skin, war paint and crate in the map
//   npm run verify -- report.json       saves the result to status/ and lists what changed
//
// Marketplace.tf turns away scripts, so the check runs in a normal browser tab: open
// https://marketplace.tf, paste the generated file into the DevTools console, then save the
// report it prints. It makes 4 requests at a time.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs";
import { parsePage, evaluate } from "../lib/marketplace.js";
import { loadCases, sweepCases } from "../lib/cases.js";

const root = new URL("../", import.meta.url);

export function browserScript(cases, kind) {
    return `(async () => {
${parsePage}
${evaluate}
const kind = ${JSON.stringify(kind)};
const cases = ${JSON.stringify(cases)};
const queue = [...new Set(cases.flatMap(c => [c.sku, ...Object.keys(c.wrong ?? {})]))];
const total = queue.length;
const pages = {};
let blocked = 0;
await Promise.all([0, 1, 2, 3].map(async () => {
    while (queue.length && blocked < 5) {
        const sku = queue.shift();
        try {
            const res = await fetch("https://marketplace.tf/items/tf2/" + sku);
            pages[sku] = parsePage(res.status, await res.text());
            if (res.status === 403 || res.status === 429) blocked++;
        } catch {
            pages[sku] = { status: 0, title: null, available: null };
        }
    }
}));
const results = evaluate(cases, pages);
const counts = {};
for (const r of results) counts[r.result] = (counts[r.result] ?? 0) + 1;
const noStock = results.filter(r => r.result === "no-stock").map(r => r.id);
const problems = results.filter(r => r.result === "fail" || r.result === "not-checked");
globalThis.tradingLinksReport = JSON.stringify({ site: "marketplace", kind, checkedAt: new Date().toISOString(), counts, problems, noStock }, null, 1);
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

function save(file) {
    const report = JSON.parse(readFileSync(file, "utf8"));
    if (report.site !== "marketplace" || !["cases", "sweep"].includes(report.kind) || !Array.isArray(report.problems) || !Array.isArray(report.noStock)) throw new Error(`${file} is not a verify report`);
    const target = new URL(`status/marketplace-${report.kind}.json`, root);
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
        save(file);
    } else {
        const kind = args.includes("--sweep") ? "sweep" : "cases";
        const cases = kind === "sweep" ? sweepCases() : loadCases();
        mkdirSync(new URL("out/", root), { recursive: true });
        writeFileSync(new URL("out/verify-marketplace.js", root), browserScript(cases, kind));
        console.log(`Wrote out/verify-marketplace.js (${cases.length} items).`);
        console.log("Open https://marketplace.tf, paste the file into the DevTools console, and save the report.");
        console.log("Then run: npm run verify -- report.json");
    }
}
