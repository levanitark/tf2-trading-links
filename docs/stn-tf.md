# STN.tf

    https://stntrading.eu/item/tf2/<name with + for spaces>

Verified 2026-12-22: the test items on the live site (results in [status/](../status)), and the rules
against the 149,791 names in STN's own item list.

STN uses names, not codes. Encode each word (`#` becomes `%23`) and join them with `+`.

An unknown item gives HTTP 200 with the title "Item not found!", so check the title, not the status.

## The name

`[Non-Craftable] [quality] [Australium] <item> [(wear)]`, as on the Steam Market. "The" is optional:
`Team Captain` and `The Team Captain` open the same page.

| Item | Name on STN | Not |
|---|---|---|
| Unusual | `Unusual Burning Flames Team Captain` | without the effect |
| Unusual skin | `Unusual Isotope Star Crossed Rocket Launcher (Field-Tested)` | without the wear |
| Killstreak kit | `Professional Killstreak Rocket Launcher Kit` | with `Non-Craftable` |
| Basic kit | `Killstreak Rocket Launcher Kit` | `Basic Killstreak …` |
| Kit Fabricator | `Professional Killstreak Rocket Launcher Kit Fabricator` | |
| Unusualifier | `Unusual Taunt: Soldier's Requiem Unusualifier` | with `Non-Craftable` |
| Strangifier | `Phlogistinator Strangifier` | |
| Strangifier Chemistry Set | `Blood Banker Strangifier Chemistry Set Series #2` | without the hat |
| Numbered crate | `Mann Co. Supply Crate Series #1` | `Mann Co. Supply Crate #1` |
| Cases, Reels, Stockpile Crates | `Rainy Day Cosmetic Case` | with a number |
| Paint | `An Extraordinary Abundance of Tinge` | `Paint: …` |

- STN ignores upper and lower case, but not accents. `Strange L'Etranger` works and `Strange L'Étranger`
  doesn't, although that's the current name. See [renamed items](steam-market.md#renamed-items).
- Specialized and Professional kits and Fabricators open one with a sheen, such as
  `… Kit With Fire Horns and Team Shine`. That is STN's redirect.
- `Limited Late Summer Crate` works with and without `Series #86`.
- backpack.tf accepts any crate number in its link, even #9999, so a number there proves nothing.

## Not on STN

There is no page for these, so show no link:

- Killstreak weapons and skins (only the kits), and Festivized items
- Strange as a second quality: Strange Unusual, Strange Genuine
- Self-Made, Community and Valve items
- Non-Craftable Strangifiers
- Collector's Chemistry Sets, and all but 15 Strangifier Chemistry Sets. Those 15 are in
  `stnChemistrySets` in [data/defindex-map.json](../data/defindex-map.json)

STN doesn't have every other item either. `Team Captain Strangifier` follows the rule, but STN has
only 28 Strangifiers and that isn't one of them. The check reports these as `no-stock`.

## Names that are easy to misread

When you build the name from a full item name, these words are part of the item, not a quality or
an effect:

- `Strange Part: …`, `Strange Cosmetic Part: …`, `Strange Filter: …`, `Strange Count Transfer Tool`,
  `Strange Bacon Grease`
- `Vintage Tyrolean`, `Vintage Merryweather`, `Haunted Hat`, `Haunted Metal Scrap`, `Unusual Cap`
- `Smoking Jacket`, `Smoking Skid Lid`, `Frostbite Bonnet`, `Frostbite Fit`
- `Haunted Ghosts War Paint` and the skins made with it

The reverse also happens: in `Haunted Ghosts Team Captain`, "Haunted" is part of the effect.

## The item list

STN's API ([docs](https://api.stntrading.eu/docs/)) returns every name from `GetSchema/v1`. It needs
an API key and cost 50 credits on the day of the check. Pages turn away scripts with a captcha, so
the check runs in the browser.
