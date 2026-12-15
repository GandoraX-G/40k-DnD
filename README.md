# Warhammer 40,000 — 5E Homebrew (Manuale + Scheda)

This repository contains the cleaned **Warhammer 40k 5E** homebrew manual (from GM Binder) and a working interactive character sheet that uses only content from that manual.

## Files

| File | Description |
| --- | --- |
| `index.html` | Interactive character sheet (Scheda) + compendium (Compendio). |
| `sheet.css` | Style of the sheet: one consistent style for every class and archetype. |
| `sheet.js` | Sheet logic: ability scores, HP, AC, saves, skills, features, resources, psionic slots, attacks, inventory, export/import, print. |
| `data.js` | Generated data from the manual: 5 species groups with subraces, 12 classes, 73 archetypes, backgrounds, 13 homebrew feats, 154 weapons, 39 armors, gear, kits, 24 psychic disciplines, augmentations, mutations and devices. |
| `manual.md` | Cleaned manual in Markdown (typos fixed, broken headings fixed, unused appendix removed). |
| `manual.html` | Readable manual with table of contents and print layout. |
| `sheet-data/*.csv` | Reference CSV files exported from the Google Sheet: `gear.csv`, `kits.csv`, `attachments.csv`, `powers.csv`, `augmentations.csv`, `mutations.csv`, `devices.csv`. |
| `apps_script_schede_info.gs` | Google Apps Script that applies the `Info Attacchi` style (banner images, merged cells, row heights) to the 7 new Info tabs. |

## Google Sheet tabs

The source Google Spreadsheet ("Mondo 40k") has these tabs, in manual section order:

- `Scheda`, `Additional`, `Inventario`
- `Info Indossabili`, `Info Attacchi`, `Info Classi`, `Info Specie`
- **New Info tabs** (reference tables, mirrored as CSV files in `sheet-data/`):

| Tab | Rows | Content |
| --- | --- | --- |
| `Info Poteri` | 219 | Psychic powers: name in B, level in K, category in M, full text in AF. |
| `Info Augmentazioni` | 121 | Augmentations (duplicates already listed in `Info Mutazioni` are excluded). |
| `Info Mutazioni` | 48 | Mutations. |
| `Info Dispositivi` | 125 | Devices. |
| `Info Accessori` | 13 | Weapon attachments. |
| `Info Equipaggiamento` | 62 | Gear with cost in G. |
| `Info Kit` | 4 | Kits. |

All 7 tabs share the same layout: title in row 2, headers in row 5, data from row 7, name in B, category in M, long description in AF, Trebuchet MS 8, thin black borders, alternating grey rows (#F3F3F3 on odd rows), hidden gridlines and 6 frozen rows.

## Apps Script: banner, merged cells and row heights

The 7 new Info tabs have fonts, colors and borders, but Google Sheets API tools could not add merged cells or banner images. `apps_script_schede_info.gs` fills that gap. It copies the style from `Info Attacchi`:

1. Rows 1-4: banner images, merged cells and row heights. The title is written in Q2 (merged Q2:AC3), like `Info Attacchi`.
2. Column widths copied from the template (A..AR), then 20 px up to BF.
3. Merged header rows 5-6 and data blocks per tab: `B..F`, `G..L`, `M..R` in `Info Equipaggiamento` (Cost in G); `B..J`, `K..L`, `M..AE`, `AF..BF` in `Info Poteri` (Level in K); `B..L`, `M..AE`, `AF..BF` in the other tabs.
4. Formats all blocks, hides gridlines and freezes 6 rows.
5. Sets each row height from the wrapped text in the blocks (12 px per line + 8 px padding), so the long text in AF is readable.

How to run it: open the spreadsheet, **Estensioni → Apps Script**, paste the script, save, run `SistemaSchedeInfo` and authorize. To revert, use **File → Cronologia delle versioni**. If a row still cuts text, raise `5.8` in `wrapLines` (for example to `6.2`) and run it again.

## Manual fixes

- Fixed typos and inconsistent names (Battlefield Roll, Librarian, Chaplain, Proficiencies, Rogue, Malleus, Vindicare, Canoness, Guardian, Narthecium, Daemon, Servant/Servo names, etc.).
- Fixed broken heading levels (duplicate `##` headings for Chaplain, Thunderfire Cannon, Commissar and `## Class Feature`).
- Removed the unfinished "Nothing beyond this point is Used as of now / Archetypes in Progress" appendix.
- All rule content stays in the manual.

## Character Sheet

Open `index.html` (no build step needed). All content is local.

- **Specie e sottorazze** from the manual: Sapiens (Human, Ratling, Ogryn, Squat, Psykana, Pariah), Astartes (Adeptus, Primaris), Cult Mechanicus, Aeldari (Asuryani, Drukhari), Orks (Boy, Weird Boy, Gretchin). Fixed starting stats are applied automatically; choice bonuses can be entered in the "Bonus a scelta" fields.
- **Classi e archetipi**: every class and archetype in the manual uses the same layout, with level table, core features, archetype description, archetype features and sub-specializations (e.g. Rogue Trader: Gunslinger, Desperado, Ganger).
- **Calcoli automatici**: proficiency bonus, HP, initiative, passive perception, saving throws, skill bonuses, AC with armor/shield, attack bonus and damage.
- **Risorse**: class resource pips (Wrath, Chaos Wrath, Rages, Grit, Schematics, etc.) and psionic tables with power slots, warp charges and spell/power tables.
- **Compendio**: weapons, armors, gear, kits, attachments, feats, psychic powers, special abilities, augmentations, mutations and devices, with search and "add to sheet" buttons.
- **Salvataggio** automatico nel browser (localStorage), esportazione/importazione JSON e stampa.

Only content that exists in the manual is included: no standard D&D races, classes or spells outside the manual lists.

## Credits

Original homebrew manual: GM Binder share `-MArHu7A5XkVz9Otswp0` ("Warhammer 40k 5E"). Warhammer 40,000 is a Games Workshop IP; D&D 5E is a Wizards of the Coast system. This is an unofficial fan work.
