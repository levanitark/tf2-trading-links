# Marketplace.tf

    https://marketplace.tf/items/tf2/<SKU>

Verified 2026-12-22, results in [status/](../status). The order of the parts after the quality doesn't
matter.

## How to tell a wrong link

Every link answers HTTP 200, so the status says nothing. Look at the page:

| Page | Meaning |
|---|---|
| Title `Unknown sku …` | The code doesn't exist |
| Title without the target, series or pattern (`Uncraftable Professional Kit`) | Part of the code is missing |
| Right title, "None Available" | Out of stock, **or the wrong defindex** |
| Right title, "N Available" | Correct |

The third row is the trap: `18;11` opens "Strange Rocket Launcher" and is always empty, because the
listings are under `205;11`.

## Items that need extra parts

| Item | Code | Without it |
|---|---|---|
| Killstreak kit | `6526;6;uncraftable;kt-3;td-225` | no weapon |
| Kit Fabricator | `20003;6;kt-3;td-205;od-6526;oq-6` | with only `td-`, the title is a kit instead of a Fabricator |
| Strangifier | `6522;6;td-378` | "Strangifier" |
| Unusualifier | `9258;5;uncraftable;td-30673` | "Unusualifier" |
| Strangifier Chemistry Set | `20000;6;td-647;od-6522;oq-6` | no hat |
| Collector's Chemistry Set | `20006;6;od-220;oq-14` | no item |
| Crate | `5041;6;c71` | no series |
| War Paint | `17200;15;w3;pk200` | with `9536`, no pattern |

Kits are 6527 basic, 6523 Specialized, 6526 Professional, and always `uncraftable`. Fabricators are
20002 Specialized and 20003 Professional, with the matching kit as output.

If the target or series isn't known, it is better to show no link than one to a page for no
particular item.

## Which defindex

Start from backpack.tf's defindex and use the first rule that fits. Table names are keys in
[data/defindex-map.json](../data/defindex-map.json).

1. **War Paint**: `warPaints[paintkit]`. It is 16000 + paintkit or 17000 + paintkit, with no simple
   cutoff.
2. **Skin**: `skins[paintkit][weapon name]`. If there is no entry, the skin was made with a War Paint
   and keeps the weapon's own defindex: go on with rule 9 (`205;15;w3;pk201`).
3. **Chemistry Set**, strangifier: `chemistrySets.strangifier[target]`, otherwise `20000`.
4. **Chemistry Set**, Collector's: `20006`, or `20007` when it makes a Festive weapon.
5. **Strangifier**: `strangifiers[target]`, otherwise `6522`. The 16 weapons in that table have their
   own old Strangifier, and all their listings are there. On the day of the check, the Phlogistinator
   Strangifier had 193 under `5722` and none under `6522`.
6. **Numbered crate**: `crates[defindex][series]`.
7. **Vintage**: `vintage[defindex]` (only the Lugermorph).
8. **Promo item**: `genuinePromos[defindex]` if it is Genuine. For any other quality, use the same
   table backwards.
9. **Anything else**: `sameItem[defindex]`, then `stockWeapons[defindex]`, otherwise unchanged.

## Good to know

- Basic kits for 26 weapons have two codes, both with listings: Rocket Launcher is `5726` and `6527`.
  `6527` matches backpack.tf, so that is the one to link to.
- An Unusual skin opens with quality 5 or 15: `15013;5;u701;w3;pk0`.
- Titles differ from backpack.tf: "Uncraftable" instead of "Non-Craftable", "Basic Killstreak", and
  "Genuine Strange" instead of "Strange Genuine".

## Not confirmed by a listing

Nothing was for sale on the day of the check, so these rest on the title or the community table:

- `20007` for Festive Collector's Chemistry Sets.
- `20009` for the third Chemistry Set series. Not in the test items either.
- Some skins and War Paints, listed in [status/marketplace-sweep.json](../status/marketplace-sweep.json).
