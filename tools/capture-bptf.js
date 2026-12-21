// Paste into the DevTools console on a backpack.tf /stats/ page. Prints the item's attributes in the
// shape of "backpack" in data/cases.json. backpack.tf turns away scripts, so this runs in the browser.
(() => {
    const element = document.querySelector(".stats-header-item > .item");
    if (!element) return "No item on this page.";
    const keep = ["defindex", "quality", "quality_elevated", "effect_id", "priceindex", "craftable", "ks_tier", "australium", "festivized", "crate", "name", "base_name", "paint_kit", "wear_tier", "target_item"];
    return JSON.stringify({
        path: location.pathname,
        title: element.getAttribute("title") || element.dataset.originalTitle,
        data: Object.fromEntries(keep.filter(key => key in element.dataset).map(key => [key, element.dataset[key]])),
    }, null, 2);
})();
