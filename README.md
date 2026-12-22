# TF2 trading links

How TF2 trading sites build the link to an item's page: the rules, the exceptions, and a way to check
that they still hold.

The sites don't agree on what an item is called. backpack.tf says a Strange Rocket Launcher is item
`18`, Marketplace.tf sells it as `205`. The wrong code usually doesn't give an error. It opens a page
with the right name and nothing for sale, so mistakes are easy to miss.

## What's here

| | |
|---|---|
| [docs/item-model.md](docs/item-model.md) | Item codes (SKUs) and why one item can have several |
| [docs/backpack-tf.md](docs/backpack-tf.md) | backpack.tf `/stats/` links and the data on its pages |
| [docs/marketplace-tf.md](docs/marketplace-tf.md) | Marketplace.tf rules and exceptions |
| [docs/stn-tf.md](docs/stn-tf.md) | STN.tf names and what it doesn't have |
| [docs/mannco-store.md](docs/mannco-store.md) | Mannco.store links and their two styles |
| [docs/steam-market.md](docs/steam-market.md) | Steam Market names, and what isn't sold there |
| [docs/next-backpack-tf.md](docs/next-backpack-tf.md) | next.backpack.tf's listing snapshots |
| [docs/other-sites.md](docs/other-sites.md) | PriceDB, Gladiator.tf and others |
| [data/defindex-map.json](data/defindex-map.json) | Which code to use, as data for your own project |
| [data/mannco-slugs.json](data/mannco-slugs.json) | Which style a Mannco.store link has |
| [data/cases.json](data/cases.json) | Test items: backpack.tf's data in, expected link out |
| [status/](status) | Result of the last live check |

## Status

| Site | State | Last checked |
|---|---|---|
| Marketplace.tf | Verified: 64 test items and all 379 skins, War Paints and numbered crates | 2026-12-22 |
| STN.tf | Verified: 70 test items, and the rules against STN's full item list | 2026-12-22 |
| Mannco.store | Verified: 71 test items, and the rules against Mannco's full item list | 2026-12-22 |
| Steam Market | Verified: 65 test items (12 had no seller), and the rules against 4,440 market names | 2026-12-22 |
| next.backpack.tf | Verified: 72 test items (10 had no listings), all cases, and 60 random items | 2026-12-22 |
| PriceDB | Partly checked | 2026-12-22 |
| backpack.tf | Page data checked, links partly | 2026-12-22 |
| Gladiator.tf | Partly checked by hand | 2026-12-22 |
| Archivist.tf | Partly checked by hand | 2026-12-22 |

## Use it in a project

There is no library, so it works from any language. Write your own link builder, then:

1. Copy `data/defindex-map.json` into your project and follow the order in
   [docs/marketplace-tf.md](docs/marketplace-tf.md#which-defindex).
2. Copy `data/cases.json` into your tests. For each case, build the link from `backpack.data` and
   `backpack.title`, and compare it with `marketplace.sku`,
   `stn.name`, `mannco.slug`, `steam.name` or `next.name`. `null` means that there should
   be no link. A few items have no `marketplace`, because they weren't checked there.

## Check it again

Do this after a TF2 update, or when a link looks wrong. Needs Node.js 24 or newer.

1. `npm run update-data` refreshes the codes from the TF2 item schema.
2. `npm run verify` writes `out/verify-marketplace.js`. Add `-- --sweep` to check every skin, War
   Paint and crate instead of the test items, `-- --stn` to check STN.tf (`out/verify-stn.js`) or
   `-- --mannco` to check Mannco.store (`out/verify-mannco.js`). `npm run verify -- --steam` needs no
   browser: it checks the Steam Market right away, takes about 8 minutes and updates `status/` itself.
   `-- --next` does the same for next.backpack.tf in about 2 minutes, with your access token in
   `BPTF_API_TOKEN`.
3. Open <https://marketplace.tf>, <https://stntrading.eu> or <https://mannco.store>, paste that file into the DevTools console
   and wait (about 20 seconds, 90 for the sweep, 2 minutes for STN.tf and Mannco.store).
4. Run `copy(tradingLinksReport)` in the console and save it as `report.json`.
5. `npm run verify -- report.json` lists problems and changes since the last check, and updates `status/`.

The check runs in the browser because these sites turn away scripts.

| Result | Meaning |
|---|---|
| `ok` | The right item, in stock |
| `no-stock` | The right item by name, but nothing for sale, so its code isn't confirmed by a listing. On STN.tf and Mannco.store: the name follows the rules, but the site doesn't have the item |
| `fail` | Another item, or a code listed as wrong now works: the site changed, update the rules |
| `not-checked` | The page couldn't be read. Never counts as a pass |

To add a test item, open its backpack.tf page, paste `tools/capture-bptf.js` into the console, and add
the output to `data/cases.json` with the expected Marketplace.tf code and title, the STN.tf name, and the
Mannco.store slug and title.

`npm test` checks the data and the checker without going online.

## Credits

Several exceptions (Genuine promo items, crate series, Chemistry Set series) come from
[node-tf2-schema](https://github.com/TF2Autobot/node-tf2-schema) by TF2Autobot (MIT). The other codes
come from [schema.autobot.tf](https://schema.autobot.tf).

Not affiliated with Valve or any of these sites.
