# Steam Market

    https://steamcommunity.com/market/listings/440/<market name, URL-encoded>

Checked 2026-12-22: the test items on the live site (results in [status/](../status)), and the rules
against 4,440 market names: the site's own search results, and the TF2 list of
[steam-item-name-ids](https://github.com/somespecialone/steam-item-name-ids).

No API key or login is needed to read these pages.

## The name

`[Strange] [Unusual or other quality] [Festivized] [killstreak] [Australium] <item> [(wear)]`

| Item | Name on Steam | Not |
|---|---|---|
| Unique with "The" | `The Airdog` | `Airdog` |
| Any other quality | `Strange Airdog` | with "The" |
| Unusual, any effect | `Unusual Team Captain` | with the effect |
| Unusual skin | `Unusual Star Crossed Rocket Launcher (Field-Tested)` | with the effect |
| Non-Craftable | the same page as the craftable one | with `Non-Craftable` |
| Killstreak kit | `Professional Killstreak Rocket Launcher Kit` | `Professional Killstreak Kit` |
| Unusualifier | `Unusual Taunt: Soldier's Requiem Unusualifier` | |
| Strangifier Chemistry Set | `Blood Banker Strangifier Chemistry Set Series #2` | without the hat |
| Collector's Chemistry Set | `Collector's Shortstop Chemistry Set` | |
| Numbered crate | `Mann Co. Supply Crate Series #1` | `Mann Co. Supply Crate #1` |

The spelling has to be exact, with upper case, accents and all. `Strange Übersaw` works and
`Strange Ubersaw` doesn't. See [renamed items](#renamed-items).

## What Steam doesn't sell

Show no link for these. They are easy to get wrong, because the page opens anyway:

- Unique weapons and craft hats, such as `The Team Captain`. With a killstreak they are sold.
- Unique Festivized weapons without a killstreak.
- Most taunts, medals, metal and tokens.
- Self-Made, Community, Valve and Normal items.
- Keyless Cases and the Limited Late Summer Crate.

A Unique hat, weapon or taunt is only sold when it belongs to a collection, so it came from a case, or
when it is one of the 153 others in `steamUniques` in [data/curated.json](../data/curated.json): Earbuds,
Bill's Hat, Festive weapons and so on. `notOnSteam` in
[data/defindex-map.json](../data/defindex-map.json) has the result as defindexes, `35` or `[37, 40]` for
all from 37 to 40. It only applies to Unique items without a killstreak. A new item isn't on the list,
so it gets a link.

## Every page answers 200

A made-up name gives the same status and title as a real one. Inside the page, `"success":true` means
that it's for sale now. `"success":false` with "Failed to load item description" means that nobody sells
it: the name may be wrong, or the item is just rare. So a missing item proves nothing on its own.
Common items do: Mannco.store had 16,301 Vaccinators in stock and Steam none.

`priceoverview` answers `{"success":true}` for made-up names too.

Steam answers 429 after about 70 pages in a minute, and also when you keep going at one page every
3 seconds. The check waits 7 seconds between pages.

## Finding names

`https://steamcommunity.com/market/search?appid=440&q=<text>&count=100` lists up to 100 names inside the
page (`strHash`). The old `/market/search/render/` address is gone.

## Renamed items

Valve changed the spelling of some items. backpack.tf and Steam use the current name, while other sites
still have old ones: STN.tf says `Force-A-Nature`, Mannco.store also says `Ubersaw`. A backpack.tf link
with an old name goes to the home page. `respelled` in
[data/defindex-map.json](../data/defindex-map.json) lists the 48 that we found, old name → current name.
