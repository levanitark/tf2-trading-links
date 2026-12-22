// Regenerates data/defindex-map.json from the TF2 item schema (schema.autobot.tf) and
// data/curated.json. Run after a TF2 update that adds weapons, skins or war paints:
//   npm run update-data

import { readFileSync, writeFileSync } from "fs";

const SCHEMA = "https://schema.autobot.tf";
const CURATED = new URL("../data/curated.json", import.meta.url);
const OUT = new URL("../data/defindex-map.json", import.meta.url);

async function json(path) {
    const res = await fetch(SCHEMA + path);
    if (!res.ok) throw new Error(`${res.status} for ${path}`);
    const body = await res.json();
    return body.value ?? body;
}

const attr = (gameItem, name) => {
    const value = gameItem?.static_attrs?.[name] ?? gameItem?.attributes?.[name];
    return value === undefined ? null : Number(typeof value === "object" ? value.value : value);
};

export function buildMap({ schemaItems, gameItems, paintkits, curated }) {
    const items = Object.values(schemaItems);
    const map = {
        stockWeapons: {}, // default weapon → the version that can be traded
        skins: {}, // paintkit id → { weapon name: defindex }
        warPaints: {}, // paintkit id → defindex
        strangifiers: {}, // target defindex → old per-weapon strangifier
        crates: {}, // backpack.tf's defindex → { series: defindex }
        genuinePromos: curated.genuinePromos, // normal version → Genuine version
        sameItem: curated.sameItem,
        vintage: curated.vintage,
        chemistrySets: { strangifier: {}, strangifierDefault: curated.chemistrySets.strangifier.default, collectors: curated.chemistrySets.collectors },
        stnChemistrySets: curated.stnChemistrySets, // target defindex → name on STN.tf
        paintkits: {}, // paintkit id → name
    };

    const upgradeable = new Map(items.filter(i => i.name.startsWith("Upgradeable ")).map(i => [i.item_name, i.defindex]));
    // 0-30 are the default weapons, 735 the default Sapper.
    for (const item of items) {
        if ((item.defindex <= 30 || item.defindex === 735) && upgradeable.has(item.item_name)) {
            map.stockWeapons[item.defindex] = upgradeable.get(item.item_name);
        }
    }

    for (const item of items) {
        const gameItem = gameItems[item.defindex];
        const paintkit = attr(gameItem, "paintkit_proto_def_index");
        if (paintkit !== null && item.item_name === "War Paint") {
            if (item.defindex !== 9536) map.warPaints[paintkit] = item.defindex;
        } else if (paintkit !== null) {
            (map.skins[paintkit] ??= {})[item.item_name] = item.defindex;
        }
        if (item.item_name === "Strangifier" && item.defindex !== 6522) {
            const target = attr(gameItem, "tool target item");
            if (target === null) throw new Error(`no target for strangifier ${item.defindex}`);
            map.strangifiers[target] = item.defindex;
        }
    }

    for (const id of new Set([...Object.keys(map.skins), ...Object.keys(map.warPaints)])) map.paintkits[id] = paintkits[id];
    for (const [family, codes] of Object.entries(curated.crateSeries)) {
        map.crates[family] = {};
        for (const [defindex, series] of Object.entries(codes)) for (const n of series) map.crates[family][n] = Number(defindex);
    }
    for (const [defindex, targets] of Object.entries(curated.chemistrySets.strangifier)) {
        if (defindex !== "default") for (const target of targets) map.chemistrySets.strangifier[target] = Number(defindex);
    }
    return map;
}

if (import.meta.main) {
    const [schemaItems, gameItems, paintkits] = await Promise.all([
        json("/raw/schema/items"), json("/raw/items_game/items"), json("/raw/schema/paintkits"),
    ]);
    const map = buildMap({ schemaItems, gameItems, paintkits, curated: JSON.parse(readFileSync(CURATED, "utf8")) });
    const count = o => Object.keys(o).length;
    const skins = Object.values(map.skins).reduce((n, s) => n + count(s), 0);
    writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString().slice(0, 10), ...map }, null, 1) + "\n");
    console.log(`Wrote data/defindex-map.json: ${count(map.stockWeapons)} stock weapons, ${skins} skins, ${count(map.warPaints)} war paints, ${count(map.strangifiers)} strangifiers.`);
}
