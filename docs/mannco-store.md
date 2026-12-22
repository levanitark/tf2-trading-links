# Mannco.store

    https://mannco.store/item/440-<slug>

Verified 2026-12-22: the test items on the live site (results in [status/](../status)), and the rules
against all 267,374 items in Mannco's own list, in stock or not.

The slug is the item's name in lowercase with dashes. An unknown one gives a real 404. The site turns
away scripts, so the check runs in the browser.

## The name

`[Uncraftable] [effect] [Strange] [Unusual or other quality] [Festivized] [killstreak] [Australium] <item> [(wear)]`

| Item | Slug | Not |
|---|---|---|
| Unique with "The" | `the-team-captain` | `team-captain` |
| The same, Non-Craftable | `uncraftable-the-team-captain` | `uncraftable-team-captain` |
| Unusual | `burning-flames-unusual-team-captain` | `unusual-burning-flames-team-captain` |
| Strange Unusual | `distant-drift-strange-unusual-tropical-brim` | the normal Unusual |
| Unusual skin | `isotope-unusual-star-crossed-rocket-launcher-field-tested` | without the wear |
| Killstreak kit | `uncraftable-professional-killstreak-your-eternal-reward-kit` | without `uncraftable` |
| Kit Fabricator | `professional-killstreak-rocket-launcher-kit-fabricator` | |
| Unusualifier | `uncraftable-unusual-taunt-soldiers-requiem-unusualifier` | without `uncraftable` |
| Strangifier | `phlogistinator-strangifier` | |
| Strangifier Chemistry Set | `blood-banker-strangifier-chemistry-set-series-2` | without the hat |
| Collector's Chemistry Set | `collector-s-shortstop-chemistry-set` | |
| Numbered crate | `mann-co-supply-crate-series-1` | `mann-co-supply-crate-1` |
| Festivized weapon | `strange-festivized-professional-killstreak-scattergun` | killstreak first |
| Paint | `an-extraordinary-abundance-of-tinge` | `paint-…` |

Only Unique items have "The". backpack.tf leaves it out for Non-Craftable ones, so you need a list.

## Punctuation: two styles

Mannco changed how it makes slugs, and kept the old ones:

| | `Tyrant's Helm` | `Mk.II` |
|---|---|---|
| Old: punctuation is dropped | `tyrants-helm` | `mkii` |
| New: every run of other characters becomes one dash | `tyrant-s-helm` | `mk-ii` |

The style depends on when Mannco added that exact item, so the same hat has both, by quality and
effect: `vintage-tyrants-helm`, but `collector-s-shortstop-chemistry-set`. The name alone doesn't
tell. In both styles, accents are removed first (`Übersaw` → `ubersaw`).

[data/mannco-slugs.json](../data/mannco-slugs.json) says which one to use:

| Field | What it is |
|---|---|
| `plain` | Items with the old style. Everything else, new items included, has the new one |
| `renamed` | Slugs that follow neither style, such as `…-balkans-brute-1`, and corrections to `plain` |
| `the` | Items with "The" in the slug |
| `noThe` | Items without it, although TF2's own name has it |
| `chemistrySets` | Target defindex → name of the Strangifier Chemistry Set |

`plain` and `the` are Bloom filters, because the lists have thousands of names. `manncoSlug` in
[lib/mannco.js](../lib/mannco.js) shows how to read everything, in about 40 lines:

1. The key is the name in the old style, without "The".
2. `bits` is base64. For i from 0 to `hashes` - 1, look at bit `(h1 + i × h2 mod 2³²) mod (number of bits)`,
   lowest bit of each byte first. h1 is the 32-bit FNV-1a of the key, h2 that of `#` + key with its
   lowest bit set.
3. All bits set means that it's on the list.
4. When `the` has the key, put "The" back in the name, and use the new key for `renamed` and `plain`.

## No page

- Non-Craftable Strangifiers.
- Unusuals, when you don't know the effect. The Horseless Headless Horsemann's Headtaker has none.
- Kits, Strangifiers, crates and so on when you don't know which one: there are general pages like
  `uncraftable-professional-killstreak-kit`, but they aren't about any item.

An item that Mannco never had has no page either. The check reports these as `no-stock`.

## Update the list

`npm run update-mannco` downloads Mannco's list and rewrites the data file, after checking that every
item in it leads to its own page. It needs an API key in `MANNCO_API_KEY`
([docs](https://docs.mannco.store)) and takes about 6 minutes, because Mannco gives out one list every
5 minutes. New items work without it.
