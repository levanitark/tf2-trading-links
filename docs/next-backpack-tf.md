# next.backpack.tf (snapshots)

    https://next.backpack.tf/classifieds/snapshots/<name, URL-encoded>
    https://backpack.tf/api/classifieds/listings/snapshot?appid=440&sku=<name>      JSON

Checked 2026-12-22, on the site and through the API. Both use the same names. The API needs a login or
a token (`X-Auth-Token`), and allows about 60 requests a minute for everything that uses the account.

## The name

`[Non-Craftable] [Strange] [effect or quality] [Festivized] [killstreak] [Australium] <item> [(wear)]`

The API calls it `sku`, but it's a name. It has to be exact:

| Item | Name | Not |
|---|---|---|
| Unique with "The" | `The Team Captain` | `Team Captain` |
| The same with anything in front | `Non-Craftable Team Captain`, `Killstreak Air Strike` | with "The" |
| Renamed item | `The Force-a-Nature` | `The Force-A-Nature` |
| Unusual | `Burning Flames Team Captain` | `Unusual Burning Flames ...` |
| Unusual, any effect | `Unusual Team Captain` | |
| Unusual skin | `Hot Jazzy War Paint (Factory New)` | with "Unusual" |
| Killstreak Kit | `Non-Craftable Specialized Killstreak Scattergun Kit` | without `Non-Craftable` |
| Unusualifier | `Non-Craftable Unusual Taunt: Soldier's Requiem Unusualifier` | without `Non-Craftable` |
| Numbered crate | `Mann Co. Supply Crate #1` | `Mann Co. Supply Crate Series #1` |
| Case | `The Concealed Killer Weapons Case #93` | without the number |
| Strangifier Chemistry Set | `Merc's Pride Scarf Strangifier Chemistry Set` | without the hat, or with a series |
| Collector's Chemistry Set | `Collector's Shortstop Chemistry Set` | without `Collector's` |

Cases don't show their number anywhere on backpack.tf's item pages. `caseSeries` in
[data/defindex-map.json](../data/defindex-map.json) has it for each case. We tried all 55 cases: without
the number, the page has nothing, or a few stray listings. (Unlocked Winter 2016 Cosmetic Case had none
either way.)

backpack.tf's own item pages show a Strangifier Chemistry Set without its hat. Take the hat from
`priceindex` (see [backpack-tf.md](backpack-tf.md)).

"The" isn't in `data-name` either. It's in the item's `title`, and `proper_name` in TF2's item schema
says which items have it. See [renamed items](steam-market.md#renamed-items) for the spelling.

## An empty page proves little

The page opens for any name and says "There are no snapshots for this item". That is also what an item
says that nobody listed or removed in the last month, because snapshots are deleted after a month.
