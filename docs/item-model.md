# Item codes

Most TF2 trading tools write an item as a SKU: `defindex;quality` and then any extras.

    205;11;australium;kt-3     Strange Professional Killstreak Australium Rocket Launcher

| Part | Meaning |
|---|---|
| `205` | defindex: the item's number in the TF2 schema |
| `11` | quality (below) |
| `u13` | Unusual effect |
| `australium` | Australium |
| `uncraftable` | Non-Craftable |
| `w3` | wear: 1 Factory New, 2 Minimal Wear, 3 Field-Tested, 4 Well-Worn, 5 Battle Scarred |
| `pk0` | paintkit: the pattern of a skin or War Paint |
| `strange` | Strange as a second quality (Strange Unusual, Strange Genuine) |
| `kt-3` | killstreak: 1 basic, 2 Specialized, 3 Professional |
| `td-225` | target: the item that a kit, Strangifier or Unusualifier is for |
| `festive` | Festivized |
| `od-6526` | output: what a Fabricator or Chemistry Set makes |
| `oq-6` | quality of the output |
| `c71` | crate series |

Qualities: 0 Normal, 1 Genuine, 3 Vintage, 5 Unusual, 6 Unique, 7 Community, 8 Valve, 9 Self-Made,
11 Strange, 13 Haunted, 14 Collector's, 15 Decorated Weapon.

## One name, several defindexes

TF2 often has more than one defindex for the same name, and each site picks its own. That causes most
broken links.

| Items | Example | Which one is traded |
|---|---|---|
| Default weapons | Rocket Launcher `18` and `205` | the "Upgradeable" version, `205` |
| Older skins | Red Rock Roscoe Pistol: Pistol `23` or `15013` | the skin's own defindex, `15013` |
| War Paints | War Paint `9536` or `16102` | the pattern's own defindex, `16102` |
| Crates | Mann Co. Supply Crate `5022`, `5041`, `5045` | depends on the series |
| Genuine promo items | Red-Tape Recorder `810` and `831` | `831` for Genuine, `810` for the rest |
| Weapon Strangifiers | Strangifier `6522` or Phlogistinator Strangifier `5722` | depends on the site |
| Basic killstreak kits | Kit `6527` or Rocket Launcher Kit `5726` | both |

[data/defindex-map.json](../data/defindex-map.json) has the full tables. `tools/update-data.mjs`
generates it from the schema plus `data/curated.json`, which holds what the schema doesn't say.
