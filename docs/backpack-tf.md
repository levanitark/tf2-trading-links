# backpack.tf

Checked 2026-12-22 in a browser. backpack.tf turns away scripts (HTTP 403) and limits how fast a
browser may load pages (HTTP 429 after about 50 quick requests).

## Links

    https://backpack.tf/stats/<quality>/<name>/Tradable/<Craftable|Non-Craftable>[/<priceindex>]

| Item | Example path after `/stats/` |
|---|---|
| Normal item | `Strange/Rocket Launcher/Tradable/Craftable` |
| Killstreak, Australium, Festivized | `Strange/Professional Killstreak Australium Rocket Launcher/Tradable/Craftable` |
| Unusual | `Unusual/Team Captain/Tradable/Craftable/13` |
| Strange Unusual | `Strange Unusual/Team Captain/Tradable/Craftable/13` |
| Skin | `Decorated Weapon/Red Rock Roscoe \| Pistol (Field-Tested)/Tradable/Craftable` |
| Strange skin | `Strange/Red Rock Roscoe \| Pistol (Field-Tested)/Tradable/Craftable` |
| Unusual skin | `Unusual/Red Rock Roscoe \| Pistol (Field-Tested)/Tradable/Craftable/701` |
| War Paint | `Decorated Weapon/Bloom Buffed \| War Paint (Field-Tested)/Tradable/Craftable` |
| Killstreak kit | `Unique/Professional Killstreak Kit/Tradable/Non-Craftable/3-225` |
| Kit Fabricator | `Unique/Professional Killstreak Fabricator/Tradable/Craftable/6526-6-205` |
| Strangifier | `Unique/Strangifier/Tradable/Craftable/378` |
| Unusualifier | `Unusual/Unusualifier/Tradable/Non-Craftable/30673` |
| Strangifier Chemistry Set | `Unique/Chemistry Set/Tradable/Craftable/6522-6-647` |
| Collector's Chemistry Set | `Unique/Chemistry Set/Tradable/Craftable/220-14` |
| Crate | `Unique/Mann Co. Supply Crate/Tradable/Craftable/71` |

Names that don't work:

- A leading "The": `The Team Captain` has no page, `Team Captain` does.
- "Kit Fabricator": it is `Professional Killstreak Fabricator`.
- A target in the name: `Pomson 6000 Strangifier` has no page, `Strangifier/…/588` does.

## Page data

The item on a `/stats/` page is `.stats-header-item > .item`. Its `title` has the full name. Useful
`data-` attributes:

| Attribute | Notes |
|---|---|
| `defindex` | Often not the traded one, see below |
| `quality`, `quality_elevated` | `quality_elevated="11"` is Strange as a second quality |
| `craftable` | `1` or `0` |
| `priceindex` | Depends on the item, see below. `0` when there is none |
| `effect_id` | Unusual effect |
| `ks_tier` | Killstreak 1 to 3 |
| `australium`, `festivized` | `1`, or missing |
| `crate` | Crate series |
| `paint_kit`, `wear_tier` | Names, not numbers: `Red Rock Roscoe`, `Field-Tested` |
| `name`, `base_name` | A kit is just `Kit` and a skin's `base_name` is the weapon |
| `target_item` | The target's name. Missing on Collector's Chemistry Sets |

### priceindex

| `base_name` | Format | Example |
|---|---|---|
| `Kit` | tier-target | `3-225` |
| `Fabricator` | output-quality-target | `6526-6-205` |
| `Chemistry Set` | output-quality-target, or output-quality for Collector's | `6522-6-647`, `220-14` |
| `Strangifier`, `Unusualifier` | target | `378` |
| Crates | series | `71` |
| Unusuals | effect | `13` |

A plain number can be a target, a series or an effect, so look at `base_name` first.

### Defindexes that differ from the markets

backpack.tf uses one defindex per name:

- Default weapons: mostly the default one (`18` Rocket Launcher, `10` Shotgun, `23` Pistol), but `200`
  for Scattergun and `194` for Knife.
- Skins: the weapon's defindex. War Paints: always `9536`.
- Crates: always `5022`. Munitions: always `5734`. Chemistry Sets: always `20001`.
- Promo items: one number for all qualities, sometimes the normal one (`810`) and sometimes the
  Genuine one (`833`).
- Name Tag `2093`, Pyrovision Goggles `743`, Lugermorph `294`.
- A kit page without a target gives an unrelated number: `5728`, the basic Sniper Rifle kit, even for a
  Professional kit.
