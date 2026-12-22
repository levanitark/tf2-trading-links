# Other sites

**Checked** means tried live on the date given. **Not verified** means that the format is in use, but
nobody has tested it here item type by item type.

## PriceDB

    https://pricedb.io/item/<SKU>          page
    https://pricedb.io/api/item/<SKU>      JSON, 404 when unknown; open to scripts

Checked 2026-12-22 on about 40 codes, through the API. Same defindexes as Marketplace.tf, except:

- Weapon Strangifiers use `6522` (`6522;6;td-594`), not the old per-weapon codes.
- Pyrovision Goggles are `743`, not `744`.

It doesn't have every item: no Chemistry Set, Team Captain Strangifier or Professional Rocket Launcher
Fabricator was found under any code tried.

## Not verified

| Site | Format in use | Notes |
|---|---|---|
| Gladiator.tf | `https://gladiator.tf/sales?item=<backpack.tf name>` | Needs a login. Its robots.txt asks scripts to stay off `/sales`, so open it by hand. On 2026-12-22 `Team Captain`, `The Team Captain`, `Non-Craftable Specialized Killstreak Scattergun Kit` and `Mann Co. Supply Crate #1` all showed data, and so did `Terrifying Trove Case #145` (see [next-backpack-tf.md](next-backpack-tf.md) for the numbers) |
| Archivist.tf | `https://archivist.tf/history?item=<backpack.tf name>&at=<YYYY-MM-DD>` | Its robots.txt turns scripts away, so open it by hand. Only seems to have Unusuals with an effect. On 2026-12-22 `Burning Flames Team Captain`, `Unusual Burning Flames Team Captain` and `Strange Vivid Plasma California Cap` showed data. `Hot Jazzy War Paint (Factory New)`, `Strange Professional Killstreak Australium Rocket Launcher` and the first four names tried on Gladiator.tf didn't. Unusual taunts weren't tried |
