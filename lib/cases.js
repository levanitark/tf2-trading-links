// Test cases for a check: the hand-picked items in data/cases.json, or every entry of
// data/defindex-map.json (the "sweep").

import { readFileSync } from "fs";

const read = file => JSON.parse(readFileSync(new URL(`../data/${file}`, import.meta.url), "utf8"));

export function loadCases() {
    return read("cases.json").cases.filter(c => c.marketplace?.sku).map(c => ({ id: c.id, ...c.marketplace }));
}

// Items without an STN link are included when they list names that must not have a page.
export function loadStnCases() {
    return read("cases.json").cases
        .filter(({ stn }) => stn.name !== null || stn.wrong)
        .map(({ id, stn }) => ({ id, key: stn.name, wrong: stn.wrong ?? [] }));
}

// Mannco.store's titles are its names, with the effect in front.
export function loadManncoCases() {
    return read("cases.json").cases
        .filter(({ mannco }) => mannco.slug !== null || mannco.wrong)
        .map(({ id, mannco }) => ({ id, key: mannco.slug, title: mannco.title, wrong: mannco.wrong ?? [] }));
}

export function loadSteamCases() {
    return read("cases.json").cases.filter(({ steam }) => steam.name !== null).map(({ id, steam }) => ({ id, key: steam.name }));
}

export function loadNextCases() {
    return read("cases.json").cases.filter(({ next }) => next.name !== null).map(({ id, next }) => ({ id, key: next.name }));
}

export function sweepCases(map = read("defindex-map.json")) {
    const cases = [];
    const add = (id, sku, title, wrong) => cases.push({ id, sku, title, wrong });
    for (const [paintkit, weapons] of Object.entries(map.skins)) {
        for (const [weapon, defindex] of Object.entries(weapons)) {
            add(`skin ${paintkit} ${weapon}`, `${defindex};15;w3;pk${paintkit}`, `${map.paintkits[paintkit]} ${weapon} (Field-Tested)`);
        }
    }
    for (const [paintkit, defindex] of Object.entries(map.warPaints)) {
        add(`war paint ${paintkit}`, `${defindex};15;w3;pk${paintkit}`, `${map.paintkits[paintkit]} War Paint (Field-Tested)`);
    }
    for (const [family, series] of Object.entries(map.crates)) {
        const name = family === "5022" ? "Mann Co. Supply Crate" : "Mann Co. Supply Munition";
        for (const [n, defindex] of Object.entries(series)) {
            add(`crate ${n}`, `${defindex};6;c${n}`, `${name} #${n}`, String(defindex) === family ? {} : { [`${family};6;c${n}`]: "empty" });
        }
    }
    return cases;
}
