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
| Mannco.store | `https://mannco.store/item/440-<name-in-lowercase-with-dashes>` | Unusuals as `<effect>-unusual-<name>`, Non-Craftable as `uncraftable-…`. Turns away scripts |
| Steam Market | `https://steamcommunity.com/market/listings/440/<market name>` | |
| Gladiator.tf | `https://gladiator.tf/sales?item=<backpack.tf name>` | Needs a login. Its robots.txt asks scripts to stay off `/sales` |
| next.backpack.tf | `https://next.backpack.tf/classifieds/snapshots/<backpack.tf name>` | |
| Archivist.tf | `https://archivist.tf/history?item=<backpack.tf name>&at=<YYYY-MM-DD>` | |
