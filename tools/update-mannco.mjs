// Regenerates data/mannco-slugs.json from Mannco.store's own item list and the TF2 item schema:
//   npm run update-mannco                        needs MANNCO_API_KEY, takes about 6 minutes
//   npm run update-mannco -- list.json [...]     from saved answers of GET /item/prices
//
// Mannco allows one list every 5 minutes, and there are two: in stock and out of stock.

import { readFileSync, writeFileSync } from "fs";
import { buildSlugData, manncoSlug } from "../lib/mannco.js";

const API = "https://api.mannco.store";

async function request(path, options) {
    for (let attempt = 0; attempt < 4; attempt++) {
        const res = await fetch(API + path, options);
        const text = await res.text();
        const wait = text.match(/in (\d+) seconds/)?.[1];
        if (res.status !== 429 || !wait) {
            if (!res.ok) throw new Error(`${res.status} for ${path}`);
            return JSON.parse(text);
        }
        console.log(`Mannco asks to wait ${wait} seconds.`);
        await new Promise(resolve => setTimeout(resolve, (Number(wait) + 1) * 1000));
    }
    throw new Error(`still rate limited: ${path}`);
}

async function download() {
    if (!process.env.MANNCO_API_KEY) throw new Error("set MANNCO_API_KEY, or give the saved lists as files");
    const login = await request("/user/login", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ apiKey: process.env.MANNCO_API_KEY }),
    });
    const headers = { Authorization: `Bearer ${login.content.jwt}` };
    const lists = [];
    for (const outOfStock of [0, 1]) lists.push(await request(`/item/prices?game=440&outofstock=${outOfStock}`, { headers }));
    return lists.flat();
}

const files = process.argv.slice(2);
const items = files.length ? files.flatMap(file => JSON.parse(readFileSync(file, "utf8"))) : await download();
if (items.length < 200000) throw new Error(`only ${items.length} items: one of the two lists is missing`);
const res = await fetch("https://schema.autobot.tf/raw/schema/items");
if (!res.ok) throw new Error(`${res.status} for the TF2 schema`);
const schema = await res.json();
const { respelled } = JSON.parse(readFileSync(new URL("../data/curated.json", import.meta.url), "utf8"));
const data = buildSlugData(items, Object.values(schema.value ?? schema), respelled);

// Every item must lead to its own page, or to the other page of the same item.
const known = new Set(items.map(i => i.url));
let same = 0, twin = 0;
for (const { name, craftable, effect, url } of items) {
    const slug = "440-" + manncoSlug(`${craftable ? "" : "Uncraftable "}${effect ? effect.replace("★ ", "") + " " : ""}${name.replace(/\s+/g, " ")}`, data);
    if (slug === url) same++;
    else if (known.has(slug)) twin++;
    else throw new Error(`${name}: ${slug} instead of ${url}`);
}
writeFileSync(new URL("../data/mannco-slugs.json", import.meta.url), JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), ...data }, null, 1) + "\n");
console.log(`Wrote data/mannco-slugs.json: ${same} items lead to their page, ${twin} to a second page of the same item. ${Object.keys(data.renamed).length} exceptions.`);
