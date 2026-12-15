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
- **Compendio**: weapons, armors, gear, kits, feats, psychic powers, special abilities, augmentations, mutations and devices, with search and "add to sheet" buttons.
- **Salvataggio** automatico nel browser (localStorage), esportazione/importazione JSON e stampa.

Only content that exists in the manual is included: no standard D&D races, classes or spells outside the manual lists.

## Credits

Original homebrew manual: GM Binder share `-MArHu7A5XkVz9Otswp0` ("Warhammer 40k 5E"). Warhammer 40,000 is a Games Workshop IP; D&D 5E is a Wizards of the Coast system. This is an unofficial fan work.
