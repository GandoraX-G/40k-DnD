/* Warhammer 40,000 5E — Character Sheet
   All rules content comes from data.js, generated from the cleaned manual. */
(function () {
  'use strict';

  // ------------------------------------------------------------------ utils
  const AB = [['str', 'Forza'], ['dex', 'Destrezza'], ['con', 'Costituzione'], ['int', 'Intelligenza'], ['wis', 'Saggezza'], ['cha', 'Carisma']];
  const AB_NAMES = { strength: 'str', dexterity: 'dex', constitution: 'con', intelligence: 'int', wisdom: 'wis', charisma: 'cha', str: 'str', dex: 'dex', con: 'con', int: 'int', wis: 'wis', cha: 'cha' };
  const SKILLS = [
    ['Acrobatics', 'Acrobazia', 'dex'], ['Animal Handling', 'Addestrare Animali', 'wis'], ['Athletics', 'Atletica', 'str'],
    ['Deception', 'Inganno', 'cha'], ['History', 'Storia', 'int'], ['Insight', 'Intuizione', 'wis'],
    ['Intimidation', 'Intimidire', 'cha'], ['Investigation', 'Investigare', 'int'], ['Medicine', 'Medicina', 'wis'],
    ['Nature', 'Natura', 'int'], ['Perception', 'Percezione', 'wis'], ['Persuasion', 'Persuasione', 'cha'],
    ['Religion', 'Religione', 'int'], ['Sleight of Hand', 'Rapidità di Mano', 'dex'], ['Stealth', 'Furtività', 'dex'],
    ['Survival', 'Sopravvivenza', 'wis'], ['Technology', 'Tecnologia', 'int'], ['Science', 'Scienza', 'int'],
    ['Warp', 'Warp', 'int'], ['Tech', 'Tecnica', 'int']
  ];
  const SKILL_IT = {};
  SKILLS.forEach(s => SKILL_IT[s[0].toLowerCase()] = s[0]);
  const RACE_SPEED = { 'Human': 30, 'Ratling': 25, 'Ogryn': 20, 'Squat': 25, 'Psykana': null, 'Pariah (Blank)': null, 'Adeptus': 30, 'Primaris': 30, 'Cult Mechanicus': 30, 'Asuryani': 40, 'Drukhari': 40, 'Boy': 30, 'Weird Boy (Orc)': 30, 'Gretchen / Grot': 35 };
  const CARRY_SKILLS = new Set(['technology', 'science', 'warp', 'tech']);
  const STORE = 'wh40k5e-sheet-v2';

  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  const num = (v, def) => { const n = parseInt(v, 10); return isNaN(n) ? (def || 0) : n; };
  const mod = score => Math.floor((num(score, 10) - 10) / 2);
  const fmtMod = n => (n >= 0 ? '+' : '') + n;

  function inline(s) {
    s = esc(s);
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    return s;
  }
  function htmlTable(rows) {
    if (!rows.length) return '';
    let h = '<div class="table-wrap"><table><thead><tr>' + rows[0].map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>';
    for (let i = 1; i < rows.length; i++) {
      h += '<tr>' + rows[i].map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>';
    }
    return h + '</tbody></table></div>';
  }
  function md(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    let out = [], para = [], i = 0;
    const flush = () => { if (para.length) { const t = para.join(' ').trim(); if (t) out.push('<p>' + inline(t) + '</p>'); para = []; } };
    while (i < lines.length) {
      const s = lines[i].trim();
      if (!s) { flush(); i++; continue; }
      if (s.startsWith('|')) {
        flush(); const rows = [];
        while (i < lines.length) {
          const cur = lines[i].trim();
          if (cur.startsWith('|')) {
            if (!/^\|[\s:\-\|]+\|?$/.test(cur)) rows.push(cur.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
            i++;
          } else if (cur === '' && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
            i++;
          } else break;
        }
        out.push(htmlTable(rows)); continue;
      }
      if (s.startsWith('- ')) {
        flush(); out.push('<ul>');
        while (i < lines.length && lines[i].trim().startsWith('- ')) { out.push('<li>' + inline(lines[i].trim().slice(2)) + '</li>'); i++; }
        out.push('</ul>'); continue;
      }
      if (s.startsWith('#### ')) { flush(); out.push('<h5>' + inline(s.slice(5)) + '</h5>'); i++; continue; }
      if (s.startsWith('### ')) { flush(); out.push('<h4>' + inline(s.slice(4)) + '</h4>'); i++; continue; }
      para.push(s); i++;
    }
    flush();
    return out.join('\n');
  }
  function mdTables(text) {
    const lines = String(text || '').replace(/\r/g, '').split('\n');
    const tables = []; let i = 0;
    while (i < lines.length) {
      if (lines[i].trim().startsWith('|')) {
        const rows = [];
        while (i < lines.length) {
          const cur = lines[i].trim();
          if (cur.startsWith('|')) {
            if (!/^\|[\s:\-\|]+\|?$/.test(cur)) rows.push(cur.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim()));
            i++;
          } else if (cur === '' && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
            i++;
          } else break;
        }
        if (rows.length > 1) tables.push({ header: rows[0], rows: rows.slice(1) });
      } else i++;
    }
    return tables;
  }

  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  // ------------------------------------------------------------------ state
  function defaultState() {
    return {
      version: 2, name: '', player: '', alignment: '', xp: '',
      raceGroup: '', raceSub: '', raceBase: '',
      classId: '', archetype: '', subpath: '', level: 1,
      bgGroup: '', bgOption: '',
      abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
      custom: { str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 },
      saves: [], skills: [],
      hpCur: null, hpTemp: 0, hdUsed: 0,
      acOverride: '', acMisc: 0, armorId: 'none', shieldId: 'none', speedBonus: 0,
      attacks: [], inventory: [], notes: '', conditions: '',
      choices: {}, used: {}, slots: {},
      powers: [], feats: [], extraFeatures: []
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      const d = defaultState();
      const merged = Object.assign(d, s);
      merged.abilities = Object.assign(d.abilities, s.abilities || {});
      merged.custom = Object.assign(d.custom, s.custom || {});
      return merged;
    } catch (e) { return defaultState(); }
  }
  let state = loadState();
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { /* ignore */ } }

  // ------------------------------------------------------------------ lookups
  const clsOf = id => DATA.classes.find(c => c.id === id) || null;
  function raceInfo() {
    const g = DATA.races.find(r => r.id === state.raceGroup) || null;
    let sub = null, base = null;
    if (g && g.subraces && g.subraces.length) sub = g.subraces.find(s => s.name === state.raceSub) || g.subraces[0] || null;
    if (sub && (sub.name === 'Psykana' || sub.name === 'Pariah (Blank)') && g) base = g.subraces.find(s => s.name === state.raceBase) || null;
    const bonuses = {}; const fixed = {}; let note = ''; const skills = [];
    AB.forEach(([k]) => { bonuses[k] = 0; });
    function addBonuses(b) { if (b) Object.keys(b).forEach(k => { if (bonuses[k] !== undefined) bonuses[k] += b[k]; }); }
    function addFixed(f) { if (f) Object.keys(f).forEach(k => { fixed[k] = f[k]; }); }
    if (g) {
      addBonuses(g.bonuses); addFixed(g.fixed); if (g.note) note += g.note;
      (g.skills || []).forEach(s => skills.push(s));
      if (sub) {
        addBonuses(sub.bonuses); addFixed(sub.fixed); if (sub.note) note += (note ? ' ' : '') + sub.note;
        (sub.skills || []).forEach(s => skills.push(s));
        if (base) { addBonuses(base.bonuses); addFixed(base.fixed); if (base.note) note += ' ' + base.note; (base.skills || []).forEach(s => skills.push(s)); }
      }
    }
    const hasFixed = Object.keys(fixed).length > 0;
    let speed = 30;
    if (g) {
      const sk = base ? base.name : (sub ? sub.name : g.name);
      speed = RACE_SPEED[sk] != null ? RACE_SPEED[sk] : (RACE_SPEED[sub && sub.name] != null ? RACE_SPEED[sub.name] : 30);
      if (RACE_SPEED[g.name] != null) speed = RACE_SPEED[g.name];
    }
    return { g, sub, base, bonuses: hasFixed ? {} : bonuses, fixed: hasFixed ? fixed : {}, note, skills, speed };
  }
  function backgroundInfo() {
    const g = DATA.backgrounds.find(x => x.name === state.bgGroup) || null;
    const opt = g ? g.options.find(o => o.name === state.bgOption) || null : null;
    return { g, opt, bonuses: (opt && opt.bonuses) || {} };
  }
  function parseSaves(cls) {
    if (!cls || !cls.proficiencies || !cls.proficiencies['Saving Throws']) return [];
    const txt = cls.proficiencies['Saving Throws'];
    const out = [];
    AB.forEach(([k]) => {
      const name = { str: 'strength', dex: 'dexterity', con: 'constitution', int: 'intelligence', wis: 'wisdom', cha: 'charisma' }[k];
      if (new RegExp(name, 'i').test(txt)) out.push(k);
    });
    return out;
  }
  function parseSkillInfo(cls) {
    if (!cls || !cls.proficiencies || !cls.proficiencies.Skills) return { count: 0, list: [], text: '' };
    const txt = cls.proficiencies.Skills;
    let count = 0;
    const m = /choose\s+(\d+|one|two|three|four)/i.exec(txt);
    if (m) { const w = { one: 1, two: 2, three: 3, four: 4 }; count = w[m[1].toLowerCase()] || num(m[1], 0); }
    const list = [];
    SKILLS.forEach(([n]) => { if (new RegExp('(^|[^A-Za-z])' + n + '([^A-Za-z]|$)', 'i').test(txt)) list.push(n); });
    return { count, list, text: txt };
  }
  function parseArmorAC(acStr, dexMod) {
    const s = String(acStr || '').toLowerCase().trim();
    if (!s) return 0;
    let m = /^\s*\+\s*(\d+)/.exec(s);
    if (m) return parseInt(m[1], 10);
    const baseM = /(\d+)/.exec(s); if (!baseM) return 0;
    let val = parseInt(baseM[1], 10);
    if (s.indexOf('dex') !== -1) {
      let capV = null;
      let cm = /max\s*\+?\s*(\d+)/.exec(s);
      if (cm) capV = parseInt(cm[1], 10);
      else { const pm = /(\d+)\s*\+\s*(\d+)/.exec(s); if (pm) capV = parseInt(pm[2], 10); }
      val += capV !== null ? Math.min(dexMod, capV) : dexMod;
    }
    return val;
  }
  function abilityLabel(k) { return AB.find(a => a[0] === k)[1]; }

  // ------------------------------------------------------------------ calculations
  function calc() {
    const info = raceInfo();
    const bg = backgroundInfo();
    const cls = clsOf(state.classId);
    const level = Math.min(20, Math.max(1, num(state.level, 1)));
    state.level = level;
    let arch = null, subpath = null;
    if (cls) {
      arch = cls.archetypes.find(a => a.name === state.archetype) || cls.archetypes[0] || null;
      if (arch && arch.subpathData && state.subpath) subpath = arch.subpathData.find(s => s.name === state.subpath) || null;
    }
    // abilities
    const baseTotal = {}; const totals = {}; const mods = {};
    AB.forEach(([k]) => {
      const base = num(state.abilities[k], 10);
      baseTotal[k] = base;
      totals[k] = base + (info.bonuses[k] || 0) + num(state.custom[k], 0) + (bg.bonuses[k] || 0);
      mods[k] = mod(totals[k]);
    });
    // class table
    let pb = Math.ceil(level / 4) + 1;
    let row = null, headers = [];
    if (cls) {
      headers = cls.table.columns;
      row = cls.table.rows[level - 1] || cls.table.rows[cls.table.rows.length - 1];
      const pbi = headers.findIndex(h => /proficien/i.test(h));
      if (row && pbi >= 0) { const p = parseInt(String(row[pbi]).replace(/[^0-9]/g, ''), 10); if (!isNaN(p)) pb = p; }
      if (level >= 17) pb = 6; else if (level >= 13) pb = 5; else if (level >= 9) pb = 4; else if (level >= 5) pb = 3;
    }
    // hp
    const dieMax = cls ? num(String(cls.hitDie).replace(/[^0-9]/g, ''), 8) : 8;
    const hpAvg = Math.floor(dieMax / 2) + 1;
    const hpMax = cls ? Math.max(1, (cls.hpFirst || dieMax) + (level - 1) * hpAvg + level * mods.con) : 0;
    if (state.hpCur === null || state.hpCur === undefined || state.hpCur === '') state.hpCur = hpMax;
    // armor / AC
    let ac = 0, acParts = [];
    if (state.acOverride !== '' && state.acOverride !== null && !isNaN(parseInt(state.acOverride, 10))) {
      ac = parseInt(state.acOverride, 10); acParts.push('override');
    } else {
      const armor = state.armorId !== 'none' ? DATA.armor[num(state.armorId, -1)] : null;
      const shield = state.shieldId !== 'none' ? DATA.armor[num(state.shieldId, -1)] : null;
      let base = 10;
      if (armor) { base = parseArmorAC(armor.ac, mods.dex); acParts.push(armor.name + ' (' + base + ')'); }
      else {
        base = 10 + mods.dex;
        if (info.g && info.g.id === 'cult-mechanicus') { base = 10 + mods.dex + mods.con; acParts.push('10 + DES + COS'); }
        else acParts.push('10 + DES');
      }
      let shieldBonus = 0;
      if (shield) { shieldBonus = parseArmorAC(shield.ac, mods.dex); acParts.push(shield.name + ' +' + shieldBonus); }
      // defense style bonus from chosen options
      let styleBonus = 0;
      Object.values(state.choices).forEach(arr => (arr || []).forEach(nm => { if (nm === 'Defense' || nm === 'Defence') styleBonus += 1; }));
      ac = base + shieldBonus + num(state.acMisc, 0) + styleBonus;
      if (num(state.acMisc, 0)) acParts.push('misc ' + fmtMod(num(state.acMisc, 0)));
      if (styleBonus) acParts.push('stile +' + styleBonus);
    }
    // speed / init / passive
    const speed = (info.speed || 30) + num(state.speedBonus, 0);
    const init = mods.dex + num(state.custom.init || 0);
    const raceSkills = info.skills || [];
    const skillTotals = {};
    SKILLS.forEach(s => {
      const auto = raceSkills.some(r => r.toLowerCase() === s[0].toLowerCase());
      const prof = auto || state.skills.indexOf(s[0]) !== -1;
      skillTotals[s[0]] = { ab: s[2], mod: mods[s[2]], prof, auto, total: mods[s[2]] + (prof ? pb : 0) };
    });
    const passive = 10 + (skillTotals['Perception'] ? skillTotals['Perception'].total : mods.wis);
    const saves = {};
    AB.forEach(([k]) => { const p = state.saves.indexOf(k) !== -1; saves[k] = { prof: p, total: mods[k] + (p ? pb : 0) }; });
    // class saves default
    const classSaves = parseSaves(cls);
    // features
    const keyPre = cls ? cls.id + ':' : '';
    const coreFeats = cls ? cls.features.filter(f => f.level <= level) : [];
    const archFeats = arch ? arch.features.filter(f => f.level <= level) : [];
    const subFeats = subpath ? subpath.features.filter(f => f.level <= level) : [];
    // resources from extra columns
    const resources = [];
    if (cls && row) {
      for (let i = 0; i < headers.length; i++) {
        if (i === 0 || /proficien/i.test(headers[i]) || /feature/i.test(headers[i])) continue;
        resources.push({ label: headers[i], value: row[i], col: headers[i], index: i });
      }
    }
    // power table from archetype features (or class core features)
    let powerTable = null;
    const scan = [];
    if (arch) { scan.push({ text: arch.description || '' }); scan.push.apply(scan, arch.features || []); }
    if (subpath) { scan.push({ text: subpath.description || '' }); scan.push.apply(scan, subpath.features || []); }
    if (cls) scan.push.apply(scan, cls.features || []);
    for (const f of scan) {
      const tabs = mdTables(f.text);
      for (const t of tabs) {
        if (/cantrips|powers known|tomb pages|spell runes|power runes/i.test(t.header.join(' '))) { powerTable = t; break; }
      }
      if (powerTable) break;
    }
    let powerRow = null;
    if (powerTable) {
      const li = powerTable.header.findIndex(h => /^level$/i.test(h.trim()));
      if (li >= 0) powerRow = powerTable.rows.find(r => num(String(r[li]).replace(/[^0-9]/g, ''), -1) === level) || null;
    }
    // total inventory weight
    let totalWeight = 0;
    (state.inventory || []).forEach(it => { const w = parseFloat(it.weight); if (!isNaN(w)) totalWeight += w * num(it.qty, 1); });
    return { info, bg, cls, arch, subpath, level, baseTotal, totals, mods, pb, row, headers, dieMax, hpAvg, hpMax, ac, acParts, speed, init, passive, raceSkills, skillTotals, saves, classSaves, coreFeats, archFeats, subFeats, resources, powerTable, powerRow, totalWeight, keyPre };
  }

  // ------------------------------------------------------------------ feature rendering
  const openFeatures = new Set();
  function featureHtml(f, opts) {
    const o = opts || {};
    const key = o.key || (o.src + ':' + f.name);
    const open = openFeatures.has(key) || o.forceOpen ? ' open' : '';
    const badgeClass = o.badgeClass || '';
    let body = md(f.text || '');
    let extra = '';
    if (f.options && f.options.length) {
      const cKey = o.choiceKey;
      const picked = state.choices[cKey] || [];
      let limit = /level 10|10th level|at level 10|one more|level 10 get|one more/i.test(f.text || '') ? (o.level >= 10 ? 2 : 1) : 1;
      const cm = /choose\s+(one|two|three|four|\d+)/i.exec(f.text || '');
      if (cm) { const w = { one: 1, two: 2, three: 3, four: 4 }; limit = Math.max(limit, w[cm[1].toLowerCase()] || num(cm[1], 1)); }
      extra += '<div class="options-box">';
      extra += '<div class="subhead" style="margin-top:.2rem">Scegli ' + limit + (limit > 1 ? ' opzioni' : ' opzione') + '</div>';
      for (let s = 0; s < limit; s++) {
        extra += '<div class="option-pick"><select data-change="choice" data-key="' + esc(cKey) + '" data-slot="' + s + '"><option value="">— scegli —</option>';
        f.options.forEach(op => {
          const sel = picked[s] === op.name ? ' selected' : '';
          extra += '<option value="' + esc(op.name) + '"' + sel + '>' + esc(op.name) + '</option>';
        });
        extra += '</select>';
        if (picked[s]) {
          const op = f.options.find(x => x.name === picked[s]);
          if (op) extra += '<div class="option-text md">' + md(op.text) + '</div>';
        }
        extra += '</div>';
      }
      extra += '</div>';
    }
    return '<details class="feature" data-fkey="' + esc(key) + '"' + open + '>' +
      '<summary><span class="lvl-badge ' + badgeClass + '">' + esc(o.badge || ('Lv ' + f.level)) + '</span>' +
      '<span class="f-name">' + esc(f.name) + '</span><span class="f-src">' + esc(o.src || '') + '</span></summary>' +
      '<div class="f-body md">' + body + extra + '</div></details>';
  }

  // ------------------------------------------------------------------ views
  function renderSheet() {
    const c = calc();
    const view = $('#view-sheet');
    const S = state;

    // ---- identity
    const groupOpts = DATA.races.map(g => '<option value="' + esc(g.id) + '"' + (S.raceGroup === g.id ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('');
    const curGroup = c.info.g;
    const subs = curGroup && curGroup.subraces ? curGroup.subraces : [];
    const subOpts = subs.map(s => '<option value="' + esc(s.name) + '"' + (S.raceSub === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('');
    const isBaseChooser = c.info.sub && (c.info.sub.name === 'Psykana' || c.info.sub.name === 'Pariah (Blank)');
    const baseOpts = isBaseChooser ? subs.filter(s => ['Human', 'Ratling', 'Ogryn', 'Squat'].indexOf(s.name) !== -1).map(s => '<option value="' + esc(s.name) + '"' + (S.raceBase === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>').join('') : '';
    const classOpts = DATA.classes.map(cl => '<option value="' + esc(cl.id) + '"' + (S.classId === cl.id ? ' selected' : '') + '>' + esc(cl.name) + '</option>').join('');
    const archOpts = c.cls ? c.cls.archetypes.map(a => '<option value="' + esc(a.name) + '"' + (c.arch && c.arch.name === a.name ? ' selected' : '') + '>' + esc(a.name) + '</option>').join('') : '';
    const subpathOpts = c.arch && c.arch.subpathData ? c.arch.subpathData.map(sp => '<option value="' + esc(sp.name) + '"' + (S.subpath === sp.name ? ' selected' : '') + '>' + esc(sp.name) + '</option>').join('') : '';
    const bgGroupOpts = DATA.backgrounds.map(g => '<option value="' + esc(g.name) + '"' + (S.bgGroup === g.name ? ' selected' : '') + '>' + esc(g.name) + '</option>').join('');
    const bgGroup = DATA.backgrounds.find(g => g.name === S.bgGroup);
    const bgOpts = bgGroup ? bgGroup.options.map(o => '<option value="' + esc(o.name) + '"' + (S.bgOption === o.name ? ' selected' : '') + '>' + esc(o.name) + '</option>').join('') : '';
    const lvlOpts = Array.from({ length: 20 }, (_, i) => '<option value="' + (i + 1) + '"' + (c.level === i + 1 ? ' selected' : '') + '>' + (i + 1) + '</option>').join('');

    const identity = `
      <div class="card col-span-2">
        <h2>Identità <span class="hint">tutto viene dal manuale</span></h2>
        <div class="identity-grid">
          <label class="field">Nome del personaggio<input type="text" data-live="name" value="${esc(S.name)}" placeholder="es. Cassius Verro"></label>
          <label class="field">Giocatore<input type="text" data-live="player" value="${esc(S.player)}" placeholder="nome giocatore"></label>
          <label class="field">Specie
            <select data-change="raceGroup"><option value="">— scegli specie —</option>${groupOpts}</select>
          </label>
          <label class="field">Sottorazza
            <select data-change="raceSub" ${subs.length ? '' : 'disabled'}>
              ${subs.length ? subOpts : '<option value="">—</option>'}
            </select>
          </label>
          ${isBaseChooser ? `<label class="field">Sottorazza base (Psykana / Pariah)<select data-change="raceBase"><option value="">— scegli —</option>${baseOpts}</select></label>` : ''}
          <label class="field">Classe
            <select data-change="classId"><option value="">— scegli classe —</option>${classOpts}</select>
          </label>
          <label class="field">Archetipo / Specializzazione
            <select data-change="archetype" ${c.cls ? '' : 'disabled'}>${c.cls ? archOpts : '<option value="">—</option>'}</select>
          </label>
          <label class="field">Livello
            <select data-change="level">${lvlOpts}</select>
          </label>
          <label class="field">Background
            <select data-change="bgGroup"><option value="">— nessuno —</option>${bgGroupOpts}</select>
          </label>
          <label class="field">Opzione del background
            <select data-change="bgOption" ${bgGroup ? '' : 'disabled'}>${bgGroup ? bgOpts : '<option value="">—</option>'}</select>
          </label>
          <label class="field">Allineamento<input type="text" data-live="alignment" value="${esc(S.alignment)}" placeholder="es. Leale Neutrale"></label>
          <label class="field">Esperienza (XP)<input type="text" data-live="xp" value="${esc(S.xp)}" placeholder="0"></label>
        </div>
        ${c.arch && c.arch.subpathData ? `<div class="form-row" style="margin-top:.6rem"><label class="field" style="max-width:280px">Specializzazione di ${esc(c.arch.name)}<select data-change="subpath">${subpathOpts}</select></label></div>` : ''}
        ${c.info.g ? `<div class="info-line" style="margin-top:.6rem"><strong>${esc(c.info.g.name)}${c.info.sub ? ' · ' + esc(c.info.sub.name) : ''}${c.info.base ? ' (' + esc(c.info.base.name) + ')' : ''}</strong> — Velocità ${c.speed} ft · Taglia: ${esc(/(small)/i.test((c.info.sub ? c.info.sub.description : c.info.g.description) || '') ? 'Piccola' : /(large)/i.test((c.info.sub ? c.info.sub.description : c.info.g.description) || '') ? 'Grande' : 'Media')}</div>` : ''}
        ${c.cls ? `<div class="info-line"><strong>${esc(c.cls.name)} ${c.level}</strong> · ${esc(c.cls.hitDie)} · Competenza ${fmtMod(c.pb)} · ${c.arch ? 'Archetipo: ' + esc(c.arch.name) : ''}</div>` : ''}
        ${c.info.note ? `<div class="note-box mt"><strong>Nota razziale:</strong> ${esc(c.info.note)}</div>` : ''}
        ${c.cls && c.cls.prerequisites ? `<div class="note-box mt"><strong>Prerequisiti:</strong> ${esc(c.cls.prerequisites)}</div>` : ''}
      </div>

      <div class="card">
        <h2>Difesa e Salute <span class="hint">${c.cls ? 'dado vita ' + c.cls.hitDie : 'scegli una classe'}</span></h2>
        <div class="derived-grid">
          <div class="stat"><div class="s-label">Punti Ferita</div><div class="s-value" data-der="hpMax">${c.cls ? c.hpMax : '—'}</div>
            <div class="hp-box"><input type="number" data-change="hpCur" value="${esc(S.hpCur === null ? '' : S.hpCur)}" title="PF attuali" ${c.cls ? '' : 'disabled'}> / <span>${c.cls ? c.hpMax : '—'}</span></div>
            <div class="s-sub">Temp: <input type="number" data-change="hpTemp" value="${esc(S.hpTemp)}" style="width:44px;padding:.1rem .2rem"></div>
          </div>
          <div class="stat"><div class="s-label">Classe Armatura</div><div class="s-value">${c.ac}</div><div class="s-sub">${esc(c.acParts.join(' · ')) || '—'}</div></div>
          <div class="stat"><div class="s-label">Iniziativa</div><div class="s-value">${fmtMod(c.init)}</div><div class="s-sub">DES ${fmtMod(c.mods.dex)}</div></div>
          <div class="stat"><div class="s-label">Velocità</div><div class="s-value">${c.speed} ft</div><div class="s-sub">base ${c.info.speed || 30} ft</div></div>
          <div class="stat"><div class="s-label">Percezione passiva</div><div class="s-value">${c.passive}</div><div class="s-sub">10 + Percezione</div></div>
          <div class="stat"><div class="s-label">Dadi Vita</div><div class="s-value">${c.cls ? c.level + c.dieMax : '—'}</div><div class="s-sub">${c.cls ? c.cls.hitDie + ' · spesi ' : ''}${c.cls ? `<input type="number" data-change="hdUsed" value="${esc(S.hdUsed)}" style="width:44px;padding:.1rem .2rem">` : ''}</div></div>
        </div>
        <div class="frow mt">
          <label class="field">Armatura
            <select data-change="armorId"><option value="none"${S.armorId === 'none' ? ' selected' : ''}>Nessuna (10 + DES)</option>
            ${DATA.armor.map((a, i) => a.category !== 'Shield' ? `<option value="${i}"${String(S.armorId) === String(i) ? ' selected' : ''}>${esc(a.category + ' · ' + a.name)} (${esc(a.ac)})</option>` : '').join('')}
            </select>
          </label>
          <label class="field">Scudo
            <select data-change="shieldId"><option value="none"${S.shieldId === 'none' ? ' selected' : ''}>Nessuno</option>
            ${DATA.armor.map((a, i) => a.category === 'Shield' ? `<option value="${i}"${String(S.shieldId) === String(i) ? ' selected' : ''}>${esc(a.name)} (${esc(a.ac)})</option>` : '').join('')}
            </select>
          </label>
          <label class="field">Bonus CA extra<input type="number" data-change="acMisc" value="${esc(S.acMisc)}"></label>
          <label class="field">CA forzata (override)<input type="number" data-change="acOverride" value="${esc(S.acOverride)}" placeholder="auto"></label>
        </div>
        <div class="frow">
          <label class="field">Velocità extra (ft)<input type="number" data-change="speedBonus" value="${esc(S.speedBonus)}"></label>
          <div class="form-row" style="align-items:center;padding-top:.9rem">
            <button class="btn small" data-action="longRest" type="button">☾ Riposo lungo</button>
            <span class="muted small">ripristina PF, usi e slot</span>
          </div>
        </div>
      </div>`;

    // ---- abilities
    const abHtml = AB.map(([k, label]) => {
      const fixed = c.info.fixed[k] !== undefined;
      const bon = c.info.bonuses[k] || 0;
      const bgB = c.bg.bonuses[k] || 0;
      const brk = [fixed ? 'fisso' : null, bon ? (bon > 0 ? '+' : '') + bon + ' razza' : null, num(S.custom[k], 0) ? fmtMod(num(S.custom[k], 0)) + ' scelti' : null, bgB ? (bgB > 0 ? '+' : '') + bgB + ' bg' : null].filter(Boolean).join(' · ');
      return `<div class="ability">
        <div class="ab-name">${label}</div>
        <div class="ab-score">${c.totals[k]}</div>
        <div class="ab-mod">${fmtMod(c.mods[k])}</div>
        <div class="ab-break">${brk || '&nbsp;'}</div>
        <input type="number" data-change="ability" data-ab="${k}" value="${esc(S.abilities[k])}" title="Punteggio base">
      </div>`;
    }).join('');

    const extraBonusHtml = AB.map(([k, label]) => `<label class="field">${label.slice(0, 3).toUpperCase()} scelti<input type="number" data-change="custom" data-ab="${k}" value="${esc(S.custom[k])}" title="Bonus razziali/background a scelta"></label>`).join('');
    const pointBuyNote = !c.info.fixed.str && ['Human', 'Sapiens', 'Aeldari', 'Asuryani', 'Drukhari', ''].some(x => x === '' || x === (c.info.sub ? c.info.sub.name : '') || x === (c.info.g ? c.info.g.name : ''));

    const abilitiesCard = `
      <div class="card col-span-2">
        <h2>Caratteristiche <span class="hint">base · razza · scelti · background</span></h2>
        <div class="ability-grid">${abHtml}</div>
        <div class="ab-legend">
          ${c.info.g ? `<span><span class="dot"></span>${esc(c.info.g.name)}${c.info.sub ? ' / ' + esc(c.info.sub.name) : ''}${c.info.base ? ' / ' + esc(c.info.base.name) : ''}</span>` : '<span>Seleziona una specie per applicare i modificatori.</span>'}
          <span>Bonus: ${fmtMod(c.mods.str)} FOR · ${fmtMod(c.mods.dex)} DES · ${fmtMod(c.mods.con)} COS · ${fmtMod(c.mods.int)} INT · ${fmtMod(c.mods.wis)} SAG · ${fmtMod(c.mods.cha)} CAR</span>
        </div>
        <div class="subhead">Bonus a scelta (es. +1 a due caratteristiche, +2 a una)</div>
        <div class="form-grid g3">${extraBonusHtml}</div>
        ${c.info.g && !c.info.fixed.str ? `<div class="info-line mt">Point buy / creazione: ${esc(c.info.note || 'usa le regole della specie selezionata.')}</div>` : ''}
      </div>`;

    // ---- saves & skills
    const saveRows = AB.map(([k, label]) => {
      const s = c.saves[k];
      return `<tr><td><label class="check-row"><input type="checkbox" data-change="saveToggle" data-ab="${k}" ${s.prof ? 'checked' : ''}> ${label}</label></td><td class="num">${fmtMod(s.total)}</td></tr>`;
    }).join('');
    const skillsInfo = parseSkillInfo(c.cls);
    const skillRows = SKILLS.map(([name, it, ab]) => {
      const s = c.skillTotals[name];
      const disabled = s.auto ? 'disabled checked' : (s.prof ? 'checked' : '');
      const banned = c.cls && skillsInfo.list.length && skillsInfo.list.indexOf(name) === -1 && !s.auto;
      return `<tr class="${s.auto ? 'auto' : ''}"><td><label class="check-row"><input type="checkbox" data-change="skillToggle" data-skill="${esc(name)}" ${disabled}> ${esc(name)} <span class="muted">(${ab.toUpperCase()})</span>${s.auto ? '<span class="tag gold">razza</span>' : ''}${banned ? '<span class="tag" title="Non nell\'elenco della classe">—</span>' : ''}</label></td><td class="num">${fmtMod(s.total)}</td></tr>`;
    }).join('');
    const savesSkillsCard = `
      <div class="card col-span-2">
        <h2>Tiri Salvezza e Abilità <span class="hint">${c.cls ? 'scelte classe: ' + S.skills.filter(s => skillsInfo.list.indexOf(s) !== -1).length + '/' + skillsInfo.count : ''}</span></h2>
        <div class="two-col-list">
          <div>
            <div class="subhead">Tiri Salvezza <span class="muted">(PB ${fmtMod(c.pb)})</span></div>
            <table class="prof-table"><tbody>${saveRows}</tbody></table>
            <div class="info-line mt">TS classe: <strong>${c.cls ? esc(c.cls.proficiencies['Saving Throws'] || '—') : '—'}</strong></div>
            ${c.cls ? `<div class="note-box mt"><strong>Competenze di classe:</strong><br>Armi: ${esc(c.cls.proficiencies.Weapons || '—')}<br>Armature: ${esc(c.cls.proficiencies.Armor || '—')}<br>Strumenti: ${esc(c.cls.proficiencies.Tools || '—')}</div>` : ''}
          </div>
          <div>
            <div class="subhead">Abilità <span class="muted">${skillsInfo.count ? 'scegli ' + skillsInfo.count + ' dalla lista classe' : ''}</span></div>
            <table class="prof-table"><tbody>${skillRows}</tbody></table>
            ${c.cls && skillsInfo.text ? `<div class="info-line mt"><strong>Classe:</strong> ${esc(skillsInfo.text)}</div>` : ''}
          </div>
        </div>
      </div>`;

    // ---- features
    let featHtml = '';
    if (!c.cls && !c.info.g && !c.bg.opt && !S.feats.length) featHtml = '<p class="empty">Scegli una specie e una classe per vedere le capacità.</p>';
    if (c.info.g) {
      if (c.info.g.description) featHtml += featureHtml({ name: 'Tratti — ' + c.info.g.name, text: c.info.g.description }, { key: 'race:group', badge: 'Razza', badgeClass: 'race', src: 'Specie' });
      (c.info.g.implants || []).forEach(im => { featHtml += featureHtml({ name: im.name + ' — ' + c.info.g.name, text: im.text }, { key: 'implant:' + im.name, badge: 'Razza', badgeClass: 'race', src: 'Specie' }); });
    }
    if (c.info.sub) {
      const txt = c.info.sub.description || '';
      featHtml += featureHtml({ name: c.info.sub.name, text: txt }, { key: 'race:sub:' + c.info.sub.name, badge: 'Sottorazza', badgeClass: 'race', src: 'Specie' });
    }
    if (c.info.base) {
      featHtml += featureHtml({ name: c.info.base.name + ' (base)', text: c.info.base.description || '' }, { key: 'race:base:' + c.info.base.name, badge: 'Sottorazza', badgeClass: 'race', src: 'Specie' });
    }
    if (c.bg.opt) {
      featHtml += featureHtml({ name: c.bg.opt.name, text: c.bg.opt.text || '' }, { key: 'bg:' + c.bg.opt.name, badge: 'Background', badgeClass: 'bg', src: c.bg.g.name });
    }
    if (c.cls) {
      c.coreFeats.forEach(f => {
        const isChoice = f.options && f.options.length;
        featHtml += featureHtml(f, { key: c.keyPre + 'core:' + f.name, badgeClass: '', src: c.cls.name, choiceKey: c.keyPre + f.name, level: c.level });
      });
      if (c.arch && c.arch.description) featHtml += featureHtml({ name: c.arch.name, text: c.arch.description }, { key: c.keyPre + 'archintro:' + c.arch.name, badge: 'Archetipo', badgeClass: 'sub', src: 'Privilegi e descrizione' });
      c.archFeats.forEach(f => { featHtml += featureHtml(f, { key: c.keyPre + 'arch:' + c.arch.name + ':' + f.name, badgeClass: 'sub', src: c.arch.name }); });
      if (c.subpath && c.subpath.description) featHtml += featureHtml({ name: c.subpath.name, text: c.subpath.description }, { key: c.keyPre + 'subintro:' + c.subpath.name, badge: 'Specializzazione', badgeClass: 'sub', src: c.arch.name });
      c.subFeats.forEach(f => { featHtml += featureHtml(f, { key: c.keyPre + 'sub:' + c.subpath.name + ':' + f.name, badgeClass: 'sub', src: c.subpath.name }); });
    }
    S.feats.forEach(fn => {
      const f = DATA.feats.find(x => x.name === fn);
      if (f) featHtml += featureHtml(f, { key: 'feat:' + f.name, badge: 'Talento', badgeClass: 'feat', src: 'Talento' });
      else featHtml += featureHtml({ name: fn, text: 'Talento del Manuale del Giocatore (lista approvata).' }, { key: 'feat:' + fn, badge: 'Talento', badgeClass: 'feat', src: 'Talento base' });
    });
    S.extraFeatures.forEach((f, i) => {
      featHtml += featureHtml({ name: f.name || 'Capacità', text: f.text || '' }, { key: 'extra:' + i, badge: 'Extra', badgeClass: 'feat', src: 'Scheda' });
    });

    const featCard = `
      <div class="card col-span-3">
        <h2>Capacità e Tratti <span class="hint">${c.coreFeats.length + c.archFeats.length + c.subFeats.length} di classe/archetipo</span></h2>
        <div class="feature-list">${featHtml}</div>
        <div class="no-print">
          <div class="subhead">Aggiungi talento</div>
          <div class="quick-add">
            <select id="featSelect">
              <option value="">— scegli un talento —</option>
              <optgroup label="Talenti Homebrew (manuale)">${DATA.feats.map(f => `<option value="${esc(f.name)}">${esc(f.name)}</option>`).join('')}</optgroup>
              <optgroup label="Talenti base approvati">${DATA.coreFeats.map(f => `<option value="${esc(f)}">${esc(f)}</option>`).join('')}</optgroup>
            </select>
            <button class="btn" data-action="addFeat" type="button">Aggiungi</button>
          </div>
          <div class="subhead">Aggiungi capacità personalizzata</div>
          <div class="quick-add">
            <input type="text" id="extraFeatName" placeholder="Nome capacità">
            <input type="text" id="extraFeatText" placeholder="Descrizione">
            <button class="btn" data-action="addExtraFeature" type="button">Aggiungi</button>
          </div>
        </div>
      </div>`;

    // ---- resources
    let resHtml = '';
    if (c.resources.length) {
      resHtml += '<div class="subhead">Risorse di classe</div><div class="res-grid">';
      c.resources.forEach(r => {
        const val = String(r.value || '—').trim();
        const n = parseInt(val.replace(/[^0-9]/g, ''), 10);
        const isNum = /^\d+$/.test(val) && n > 0 && n <= 20;
        resHtml += '<div class="res-card"><div class="r-label">' + esc(r.label) + '</div><div class="r-value">' + esc(val) + '</div>';
        if (isNum) {
          const used = num((state.used || {})[r.col], 0);
          resHtml += '<div class="pips">';
          for (let i = 0; i < n; i++) resHtml += `<button class="pip ${i < used ? 'used' : ''}" data-action="pip" data-col="${esc(r.col)}" data-i="${i}" type="button" title="Usa/perdi uso"></button>`;
          resHtml += '</div>';
        }
        resHtml += '</div>';
      });
      resHtml += '</div>';
    }
    if (c.powerTable) {
      resHtml += '<div class="subhead">Tabella psionica · livello ' + c.level + '</div>';
      const ph = c.powerTable.header;
      const lvlIdx = ph.findIndex(h => /^level$/i.test(h.trim()));
      const pRow = c.powerRow;
      if (pRow) {
        // stat values (warp charges etc.)
        const stats = [];
        const slotCols = [];
        ph.forEach((h, i) => {
          if (i === lvlIdx) return;
          if (/^(cantrips|prepared|powers known|tomb pages|spell runes|power runes|warp charges?|power slots|slot level|warp touched)/i.test(h.trim())) stats.push({ h: h.trim(), v: pRow[i] });
          if (/^\d+(st|nd|rd|th)$/i.test(h.trim())) slotCols.push({ h: h.trim(), v: pRow[i], key: h.trim() });
        });
        if (stats.length) {
          resHtml += '<div class="res-grid">' + stats.map(s => `<div class="res-card"><div class="r-label">${esc(s.h)}</div><div class="r-value">${esc(s.v)}</div></div>`).join('') + '</div>';
        }
        if (slotCols.length) {
          resHtml += '<div class="res-grid" style="margin-top:.5rem">';
          slotCols.forEach(sc => {
            const cnt = parseInt(sc.v.replace(/[^0-9]/g, ''), 10);
            if (isNaN(cnt) || cnt <= 0) return;
            const usedKey = (state.slots || {});
            resHtml += '<div class="res-card"><div class="r-label">Slot ' + esc(sc.h) + '</div><div class="pips">';
            for (let i = 0; i < cnt; i++) {
              const k = sc.key + '-' + i;
              resHtml += `<button class="pip ${usedKey[k] ? 'used' : ''}" data-action="slot" data-key="${esc(k)}" type="button" title="Slot ${esc(sc.h)} ${i + 1}"></button>`;
            }
            resHtml += '</div></div>';
          });
          resHtml += '</div>';
        }
        resHtml += '<div class="table-wrap mt"><table class="ref-table"><thead><tr>' + ph.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
          c.powerTable.rows.map(r => `<tr class="${pRow === r ? 'current' : ''}">` + r.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('') +
          '</tbody></table></div>';
      } else {
        resHtml += '<div class="info-line">Nessun dato per il livello ' + c.level + ' (controlla la tabella nel manuale).</div>';
      }
    }
    if (!resHtml) resHtml = '<p class="empty">Scegli una classe per vedere risorse, usi e slot.</p>';

    const resCard = `
      <div class="card col-span-2">
        <h2>Risorse e Usi <span class="hint">${c.cls ? esc(c.cls.name) + ' ' + c.level : ''}</span></h2>
        ${resHtml}
      </div>`;

    // ---- class table reference
    let classTableHtml = '<p class="empty">Scegli una classe per vedere la tabella di avanzamento.</p>';
    if (c.cls) {
      classTableHtml = '<div class="table-wrap"><table class="ref-table"><thead><tr>' + c.headers.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
        c.cls.table.rows.map((r, i) => `<tr class="${i + 1 === c.level ? 'current' : ''}">` + r.map(cell => '<td>' + esc(cell) + '</td>').join('') + '</tr>').join('') +
        '</tbody></table></div>';
    }
    const tableCard = `
      <div class="card">
        <h2>Tabella di Classe <span class="hint">riga evidenziata = livello attuale</span></h2>
        ${classTableHtml}
        ${c.arch ? `<div class="note-box mt"><strong>${esc(c.cls.archetypeTitle || 'Archetipo')}:</strong> ${esc(c.arch.name)}${c.subpath ? ' · ' + esc(c.subpath.name) : ''}</div>` : ''}
      </div>`;

    // ---- attacks
    const weaponOpts = DATA.weapons.map((w, i) => `<option value="${i}">${esc(w.name)} — ${esc(w.damage)} (${esc(w.category)})</option>`).join('');
    let attackRows = '';
    if (S.attacks.length) {
      attackRows += '<div class="attack-head-row"><div>Arma</div><div>Caratt.</div><div>Dado</div><div>Comp.</div><div>Bonus</div><div>Attacco</div><div>Danno</div><div></div></div>';
      S.attacks.forEach((a, i) => {
        const abil = a.ability || 'str';
        const amod = c.mods[abil] || 0;
        const prof = a.prof ? c.pb : 0;
        const atk = amod + prof + num(a.misc, 0);
        const dmgMod = amod + num(a.dmgMisc, 0);
        const dtype = a.dtype || '';
        attackRows += `<div class="attack-row">
          <div><div class="a-name">${esc(a.name)}</div><div class="a-head">${esc(a.props || '')}</div></div>
          <select data-change="attackField" data-i="${i}" data-f="ability">${AB.map(([k, l]) => `<option value="${k}"${abil === k ? ' selected' : ''}>${l.slice(0, 3).toUpperCase()}</option>`).join('')}</select>
          <input type="text" data-change="attackField" data-i="${i}" data-f="dice" value="${esc(a.dice || '')}" title="Dado danno">
          <input type="checkbox" data-change="attackField" data-i="${i}" data-f="prof" ${a.prof ? 'checked' : ''} title="Competente">
          <input type="number" data-change="attackField" data-i="${i}" data-f="misc" value="${esc(a.misc || 0)}" title="Bonus extra attacco">
          <div class="a-calc">${fmtMod(atk)} <small>${fmtMod(amod)}${prof ? ' + ' + c.pb : ''}${num(a.misc, 0) ? ' ' + fmtMod(num(a.misc, 0)) : ''}</small></div>
          <div class="a-calc">${esc(a.dice || '')}${dmgMod ? (dmgMod > 0 ? '+' : '') + dmgMod : ''} <small>${esc(dtype)}</small></div>
          <button class="btn small danger" data-action="removeAttack" data-i="${i}" type="button" title="Rimuovi">✕</button>
        </div>`;
      });
    } else attackRows = '<p class="empty">Nessun attacco. Aggiungi un\'arma dal manuale.</p>';
    const attackCard = `
      <div class="card col-span-2">
        <h2>Attacchi <span class="hint">bonus = caratteristica + competenza + extra</span></h2>
        <div class="no-print quick-add">
          <select id="weaponSelect"><option value="">— aggiungi arma dal manuale —</option>${weaponOpts}</select>
          <button class="btn" data-action="addWeapon" type="button">Aggiungi</button>
        </div>
        <div class="no-print quick-add">
          <input type="text" id="customAtkName" placeholder="Attacco personalizzato (es. Unarmed strike)">
          <input type="text" id="customAtkDice" placeholder="Dado (es. 1d4)" style="max-width:110px">
          <input type="text" id="customAtkType" placeholder="Tipo danno" style="max-width:130px">
          <button class="btn" data-action="addCustomAttack" type="button">Aggiungi</button>
        </div>
        ${attackRows}
      </div>`;

    // ---- inventory
    const kitOpts = DATA.kits.map((k, i) => `<option value="${i}">${esc(k.name)}</option>`).join('');
    let invRows = '';
    S.inventory.forEach((it, i) => {
      invRows += `<tr>
        <td><input type="text" data-live="invName" data-i="${i}" value="${esc(it.name)}" style="width:100%"></td>
        <td><input type="number" data-change="invField" data-i="${i}" data-f="qty" value="${esc(it.qty)}"></td>
        <td><input type="number" data-change="invField" data-i="${i}" data-f="weight" value="${esc(it.weight)}"></td>
        <td><input type="text" data-live="invNotes" data-i="${i}" value="${esc(it.notes || '')}" style="width:100%"></td>
        <td><button class="btn small danger" data-action="removeItem" data-i="${i}" type="button">✕</button></td>
      </tr>`;
    });
    const invCard = `
      <div class="card">
        <h2>Equipaggiamento <span class="hint">peso totale ${Math.round(c.totalWeight * 10) / 10} lb</span></h2>
        ${c.cls && c.cls.equipment ? `<div class="note-box" style="margin-bottom:.55rem"><strong>Kit di classe:</strong> ${esc(c.cls.equipment)}</div>` : ''}
        <div class="no-print">
          <div class="quick-add">
            <select id="kitSelect"><option value="">— aggiungi kit iniziale —</option>${kitOpts}</select>
            <button class="btn small" data-action="addKit" type="button">Aggiungi</button>
          </div>
          <div class="quick-add">
            <input type="text" id="itemName" placeholder="Oggetto">
            <input type="number" id="itemQty" placeholder="Qtà" value="1" style="max-width:70px">
            <input type="number" id="itemWeight" placeholder="Peso" value="0" style="max-width:80px">
            <button class="btn small" data-action="addItem" type="button">Aggiungi</button>
          </div>
        </div>
        <table class="inv-table"><thead><tr><th style="text-align:left;font-size:.66rem;color:var(--muted)">Oggetto</th><th>Qtà</th><th>Peso</th><th>Note</th><th></th></tr></thead>
        <tbody>${invRows || '<tr><td colspan="5" class="muted small">Inventario vuoto.</td></tr>'}</tbody></table>
        <div class="inv-total">Peso totale: ${Math.round(c.totalWeight * 10) / 10} lb</div>
      </div>`;

    // ---- powers & notes
    const allPowers = [];
    [['Maggiore', DATA.powers.major], ['Minore', DATA.powers.minor]].forEach(([grp, arr]) => arr.forEach(d => {
      Object.keys(d.levels).sort((a, b) => num(a) - num(b)).forEach(lv => d.levels[lv].forEach(nm => allPowers.push({ disc: d.name, lvl: num(lv, 0), name: nm, grp })));
    }));
    const powerOpts = DATA.powers.major.concat(DATA.powers.minor).map(d =>
      `<optgroup label="${esc(d.name)}">` + Object.keys(d.levels).sort((a, b) => num(a) - num(b)).map(lv => d.levels[lv].map(nm => `<option value="${esc(JSON.stringify({ disc: d.name, lvl: num(lv, 0), name: nm }))}">${lv == 0 ? 'Trucchetto' : 'Liv. ' + lv} — ${esc(nm)}</option>`).join('')).join('') + '</optgroup>'
    ).join('');
    let powerChips = '';
    if (S.powers.length) {
      powerChips = S.powers.map((p, i) => `<span class="chip">${esc(p.name)} <span class="muted">· ${p.lvl == 0 ? 'trucchetto' : 'liv. ' + p.lvl} · ${esc(p.disc)}</span><button data-action="removePower" data-i="${i}" type="button" title="Rimuovi">✕</button></span>`).join('');
    }
    const powersCard = `
      <div class="card">
        <h2>Poteri Psionici <span class="hint">${S.powers.length} conosciuti</span></h2>
        <div class="no-print quick-add">
          <select id="powerSelect"><option value="">— aggiungi potere dal manuale —</option>${powerOpts}</select>
          <button class="btn small" data-action="addPowerFromSelect" type="button">Aggiungi</button>
        </div>
        <div class="chips">${powerChips || '<span class="empty">Nessun potere selezionato.</span>'}</div>
        <div class="subhead">Note e condizioni</div>
        <textarea data-live="notes" placeholder="Storia, equipaggiamento, ferite, condizioni...">${esc(S.notes)}</textarea>
      </div>`;

    // ---- special abilities quick note for combat
    const combatCard = `
      <div class="card">
        <h2>Condizioni e Stato <span class="hint">compila liberamente</span></h2>
        <label class="field">Condizioni attive<textarea data-live="conditions" placeholder="Es. Affaticato 1, Prono...">${esc(S.conditions)}</textarea></label>
        <div class="info-line mt">Per riposare: <em>Riposo lungo</em> ripristina PF, usi e slot. Ricorda i bonus delle scelte di classe (es. Difesa +1 CA è già applicata).</div>
      </div>`;

    view.innerHTML = `<div class="sheet-grid">
      ${identity}
      ${abilitiesCard}
      ${savesSkillsCard}
      ${featCard}
      ${resCard}
      ${tableCard}
      ${attackCard}
      ${invCard}
      ${powersCard}
      ${combatCard}
    </div>`;
  }

  // ------------------------------------------------------------------ event handling (sheet)
  const view = $('#view-sheet');
  const compView = $('#view-compendium');

  function applyFixedRace(prevInfo) {
    const info = raceInfo();
    if (Object.keys(info.fixed).length) {
      AB.forEach(([k]) => { state.abilities[k] = info.fixed[k]; });
    } else if (prevInfo && Object.keys(prevInfo.fixed).length) {
      AB.forEach(([k]) => { state.abilities[k] = 10; });
    }
  }

  view.addEventListener('change', e => {
    const t = e.target.closest('[data-change]');
    if (!t) return;
    const kind = t.dataset.change;
    const val = t.type === 'checkbox' ? t.checked : t.value;
    let rerender = true;
    switch (kind) {
      case 'raceGroup': {
        const prev = raceInfo();
        state.raceGroup = val;
        const g = DATA.races.find(r => r.id === val);
        state.raceSub = g && g.subraces && g.subraces.length ? g.subraces[0].name : '';
        state.raceBase = '';
        applyFixedRace(prev);
        break;
      }
      case 'raceSub': {
        const prev = raceInfo();
        state.raceSub = val;
        state.raceBase = '';
        applyFixedRace(prev);
        break;
      }
      case 'raceBase': { const prev = raceInfo(); state.raceBase = val; applyFixedRace(prev); break; }
      case 'classId': {
        state.classId = val;
        const cl = clsOf(val);
        state.archetype = cl && cl.archetypes.length ? cl.archetypes[0].name : '';
        state.subpath = '';
        state.saves = cl ? parseSaves(cl) : [];
        state.choices = {}; state.used = {}; state.slots = {}; state.hpCur = null;
        break;
      }
      case 'archetype': {
        state.archetype = val;
        const c = calc();
        state.subpath = c.arch && c.arch.subpathData && c.arch.subpathData.length ? c.arch.subpathData[0].name : '';
        state.slots = {};
        break;
      }
      case 'subpath': state.subpath = val; break;
      case 'level': state.level = Math.min(20, Math.max(1, num(val, 1))); state.hpCur = null; break;
      case 'bgGroup': {
        state.bgGroup = val;
        const g = DATA.backgrounds.find(x => x.name === val);
        state.bgOption = g ? g.options[0].name : '';
        break;
      }
      case 'bgOption': state.bgOption = val; break;
      case 'ability': state.abilities[t.dataset.ab] = num(val, 10); break;
      case 'custom': state.custom[t.dataset.ab] = num(val, 0); break;
      case 'saveToggle': {
        const k = t.dataset.ab;
        if (val) { if (state.saves.indexOf(k) === -1) state.saves.push(k); }
        else state.saves = state.saves.filter(x => x !== k);
        break;
      }
      case 'skillToggle': {
        const s = t.dataset.skill;
        if (val) { if (state.skills.indexOf(s) === -1) state.skills.push(s); }
        else state.skills = state.skills.filter(x => x !== s);
        break;
      }
      case 'hpCur': state.hpCur = val === '' ? null : num(val, 0); break;
      case 'hpTemp': state.hpTemp = num(val, 0); break;
      case 'hdUsed': state.hdUsed = Math.max(0, num(val, 0)); break;
      case 'armorId': state.armorId = val; break;
      case 'shieldId': state.shieldId = val; break;
      case 'acMisc': state.acMisc = num(val, 0); break;
      case 'acOverride': state.acOverride = val === '' ? '' : num(val, 0); break;
      case 'speedBonus': state.speedBonus = num(val, 0); break;
      case 'choice': {
        const key = t.dataset.key, slot = num(t.dataset.slot, 0);
        const c = calc();
        const arr = (state.choices[key] || []).slice();
        arr[slot] = val;
        state.choices[key] = arr.filter((x, idx) => idx <= slot && x);
        if (!val && arr.filter(Boolean).length <= slot) state.choices[key] = arr.slice(0, slot).filter(Boolean);
        break;
      }
      case 'attackField': {
        const i = num(t.dataset.i, -1), f = t.dataset.f;
        if (state.attacks[i]) {
          if (f === 'prof') state.attacks[i][f] = val;
          else if (f === 'misc') state.attacks[i][f] = num(val, 0);
          else state.attacks[i][f] = val;
        }
        break;
      }
      case 'invField': {
        const i = num(t.dataset.i, -1), f = t.dataset.f;
        if (state.inventory[i]) state.inventory[i][f] = f === 'qty' || f === 'weight' ? num(val, 0) : val;
        break;
      }
      default: rerender = false;
    }
    save();
    if (rerender) renderSheet();
  });

  // live text inputs without rerender
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t.dataset || !t.dataset.live) return;
    const kind = t.dataset.live;
    if (kind === 'invName') { const i = num(t.dataset.i, -1); if (state.inventory[i]) { state.inventory[i].name = t.value; save(); } }
    else if (kind === 'invNotes') { const i = num(t.dataset.i, -1); if (state.inventory[i]) { state.inventory[i].notes = t.value; save(); } }
    else { state[kind] = t.value; save(); }
  });

  // open details tracking
  view.addEventListener('toggle', e => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('feature')) return;
    const k = d.dataset.fkey;
    if (!k) return;
    if (d.open) openFeatures.add(k); else openFeatures.delete(k);
  }, true);

  view.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;
    if (act === 'longRest') {
      state.hpCur = null; state.hpTemp = 0; state.used = {}; state.slots = {}; state.hdUsed = 0;
      save(); renderSheet(); toast('Riposo lungo completato'); return;
    }
    if (act === 'addFeat') {
      const sel = $('#featSelect'); const v = sel ? sel.value : '';
      if (v && state.feats.indexOf(v) === -1) { state.feats.push(v); save(); renderSheet(); toast('Talento aggiunto: ' + v); }
      return;
    }
    if (act === 'addExtraFeature') {
      const n = $('#extraFeatName'), x = $('#extraFeatText');
      if (n && n.value.trim()) { state.extraFeatures.push({ name: n.value.trim(), text: x ? x.value.trim() : '' }); save(); renderSheet(); toast('Capacità aggiunta'); }
      return;
    }
    if (act === 'removeFeat') { state.feats.splice(num(btn.dataset.i, 0), 1); save(); renderSheet(); return; }
    if (act === 'pip') {
      const col = btn.dataset.col;
      const used = num((state.used || {})[col], 0);
      const c = calc(); const r = c.resources.find(x => x.col === col);
      const maxN = r ? num(String(r.value).replace(/[^0-9]/g, ''), 0) : 0;
      const idx = num(btn.dataset.i, 0);
      state.used[col] = (used > idx) ? idx : idx + 1;
      if (state.used[col] > maxN) state.used[col] = maxN;
      save(); renderSheet(); return;
    }
    if (act === 'slot') {
      const k = btn.dataset.key;
      state.slots = state.slots || {};
      state.slots[k] = !state.slots[k];
      save(); renderSheet(); return;
    }
    if (act === 'addWeapon') {
      const sel = $('#weaponSelect'); const idx = sel ? num(sel.value, -1) : -1;
      if (idx >= 0 && DATA.weapons[idx]) {
        const w = DATA.weapons[idx];
        const ability = (w.ranged || /light|finesse/i.test(w.properties || '')) ? 'dex' : 'str';
        state.attacks.push({ name: w.name, dice: w.dice, dtype: w.damageType || '', props: w.properties || '', ranged: !!w.ranged, ability, prof: true, misc: 0, dmgMisc: 0 });
        save(); renderSheet(); toast('Arma aggiunta: ' + w.name);
      }
      return;
    }
    if (act === 'addCustomAttack') {
      const n = $('#customAtkName'), d = $('#customAtkDice'), ty = $('#customAtkType');
      if (n && n.value.trim()) {
        state.attacks.push({ name: n.value.trim(), dice: d ? d.value.trim() : '', dtype: ty ? ty.value.trim() : '', props: '', ranged: false, ability: 'str', prof: true, misc: 0, dmgMisc: 0 });
        save(); renderSheet(); toast('Attacco aggiunto');
      }
      return;
    }
    if (act === 'removeAttack') { state.attacks.splice(num(btn.dataset.i, 0), 1); save(); renderSheet(); return; }
    if (act === 'addKit') {
      const sel = $('#kitSelect'); const idx = sel ? num(sel.value, -1) : -1;
      if (idx >= 0 && DATA.kits[idx]) {
        DATA.kits[idx].items.forEach(it => {
          const m = /^(\d+)\s+(.*)$/.exec(it);
          state.inventory.push({ name: m ? m[2] : it, qty: m ? num(m[1], 1) : 1, weight: 0, notes: '' });
        });
        save(); renderSheet(); toast('Kit aggiunto: ' + DATA.kits[idx].name);
      }
      return;
    }
    if (act === 'addItem') {
      const n = $('#itemName'), q = $('#itemQty'), w = $('#itemWeight');
      if (n && n.value.trim()) {
        state.inventory.push({ name: n.value.trim(), qty: q ? num(q.value, 1) : 1, weight: w ? num(w.value, 0) : 0, notes: '' });
        save(); renderSheet();
      }
      return;
    }
    if (act === 'removeItem') { state.inventory.splice(num(btn.dataset.i, 0), 1); save(); renderSheet(); return; }
    if (act === 'addPowerFromSelect') {
      const sel = $('#powerSelect');
      if (sel && sel.value) {
        try {
          const p = JSON.parse(sel.value);
          if (!state.powers.some(x => x.name === p.name && x.disc === p.disc)) {
            state.powers.push(p); save(); renderSheet(); toast('Potere aggiunto: ' + p.name);
          }
        } catch (err) { /* ignore */ }
      }
      return;
    }
    if (act === 'removePower') { state.powers.splice(num(btn.dataset.i, 0), 1); save(); renderSheet(); return; }
  });

  // ------------------------------------------------------------------ compendium
  const compState = { tab: 'weapons', q: '' };
  const COMP_TABS = [
    ['weapons', 'Armi'], ['armor', 'Armature'], ['gear', 'Equipaggiamento'], ['feats', 'Talenti'],
    ['powers', 'Poteri Psionici'], ['special', 'Abilità Speciali'], ['aug', 'Augmentations'], ['mut', 'Mutazioni'], ['dev', 'Dispositivi']
  ];
  function compFilter() { return compState.q.trim().toLowerCase(); }
  function matchQ(text) { const q = compFilter(); return !q || String(text || '').toLowerCase().indexOf(q) !== -1; }
  function entryHtml(name, meta, body, extraAttr) {
    return `<details class="entry" ${extraAttr || ''}><summary><span class="e-name">${esc(name)}</span><span class="e-meta">${meta || ''}</span></summary><div class="e-body md">${body}</div></details>`;
  }
  function renderCompendium() {
    const tabsHtml = COMP_TABS.map(([k, l]) => `<button class="comp-tab ${compState.tab === k ? 'active' : ''}" data-ctab="${k}" type="button">${l}</button>`).join('');
    let body = '';
    const q = compFilter();
    if (compState.tab === 'weapons') {
      const cats = {};
      DATA.weapons.forEach(w => { if (matchQ(w.name + ' ' + w.properties + ' ' + w.category)) (cats[w.category] = cats[w.category] || []).push(w); });
      body += '<div class="comp-section">';
      Object.keys(cats).forEach(cat => {
        body += `<h3>${esc(cat)}</h3><div class="table-wrap"><table class="ref-table"><thead><tr><th>Nome</th><th>Danno</th><th>Costo</th><th>Peso</th><th>Proprietà</th></tr></thead><tbody>`;
        cats[cat].forEach(w => { body += `<tr><td><strong>${esc(w.name)}</strong></td><td>${esc(w.damage)}</td><td>${esc(w.cost)}</td><td>${esc(w.weight)}</td><td>${esc(w.properties)}</td></tr>`; });
        body += '</tbody></table></div>';
      });
      if (!Object.keys(cats).length) body += '<p class="empty">Nessuna arma trovata.</p>';
      body += '</div>';
    } else if (compState.tab === 'armor') {
      const cats = {};
      DATA.armor.forEach(a => { if (matchQ(a.name + ' ' + (a.properties || '') + ' ' + a.category)) (cats[a.category] = cats[a.category] || []).push(a); });
      Object.keys(cats).forEach(cat => {
        body += `<div class="comp-section"><h3>${esc(cat)}</h3><div class="table-wrap"><table class="ref-table"><thead><tr><th>Armatura</th><th>CA</th><th>Forza</th><th>Furtività</th><th>Proprietà</th><th>Peso</th><th>Costo</th></tr></thead><tbody>`;
        cats[cat].forEach(a => { body += `<tr><td><strong>${esc(a.name)}</strong></td><td>${esc(a.ac)}</td><td>${esc(a.strength)}</td><td>${esc(a.stealth)}</td><td>${esc(a.properties)}${a.abilities ? ' · ' + esc(a.abilities) : ''}</td><td>${esc(a.weight)}</td><td>${esc(a.cost)}</td></tr>`; });
        body += '</tbody></table></div></div>';
      });
      if (!body) body = '<p class="empty">Nessuna armatura trovata.</p>';
    } else if (compState.tab === 'gear') {
      let kits = '<div class="comp-section"><h3>Kit Iniziali</h3>';
      DATA.kits.forEach(k => { if (matchQ(k.name + ' ' + k.text + ' ' + k.items.join(' '))) kits += entryHtml(k.name, '', md(k.text) + (k.items.length ? '<ul>' + k.items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul>' : '')); });
      kits += '</div>';
      let gear = '<div class="comp-section"><h3>Equipaggiamento</h3><div class="table-wrap"><table class="ref-table"><thead><tr><th>Oggetto</th><th>Categoria</th><th>Costo</th></tr></thead><tbody>';
      let gn = 0;
      DATA.gear.forEach(g => { if (matchQ(g.name + ' ' + g.category)) { gn++; gear += `<tr><td><strong>${esc(g.name)}</strong></td><td>${esc(g.category)}</td><td>${esc(g.cost)}</td></tr>`; } });
      gear += '</tbody></table></div></div>';
      let att = '<div class="comp-section"><h3>Accessori per armi</h3>';
      DATA.attachments.forEach(a => { if (matchQ(a.name + ' ' + a.text)) att += entryHtml(a.name, '', md(a.text)); });
      att += '</div>';
      let wprop = '<div class="comp-section"><h3>Proprietà delle armi</h3>';
      DATA.weaponProperties.forEach(b => { const txt = ((b.title ? '**' + b.title + '**\n\n' : '') + (b.body || '')).trim(); if (txt && matchQ(b.title + ' ' + b.body)) wprop += entryHtml(b.title || 'Proprietà', '', md(txt)); });
      wprop += '</div>';
      body = kits + (gn ? gear : '') + att + wprop;
    } else if (compState.tab === 'feats') {
      body += '<div class="comp-section"><h3>Talenti Homebrew</h3>';
      DATA.feats.forEach(f => {
        if (!matchQ(f.name + ' ' + f.text)) return;
        const added = state.feats.indexOf(f.name) !== -1;
        body += entryHtml(f.name, `<button class="btn small ${added ? '' : 'primary'}" data-action="compAddFeat" data-name="${esc(f.name)}" type="button">${added ? 'Aggiunto ✓' : 'Aggiungi alla scheda'}</button>`, md(f.text));
      });
      body += '</div><div class="comp-section"><h3>Talenti base approvati</h3><div class="chips">';
      DATA.coreFeats.forEach(f => { if (matchQ(f)) body += `<span class="chip">${esc(f)}</span>`; });
      body += '</div></div>';
    } else if (compState.tab === 'powers') {
      [['Discipline Maggiori', DATA.powers.major], ['Discipline Minori', DATA.powers.minor]].forEach(([grp, arr]) => {
        arr.forEach(d => {
          const textAll = d.name + ' ' + Object.values(d.levels).flat().join(' ');
          if (!matchQ(textAll)) return;
          let inner = '<div class="power-list">';
          Object.keys(d.levels).sort((a, b) => num(a) - num(b)).forEach(lv => {
            const ps = d.levels[lv].filter(nm => matchQ(nm) || matchQ(d.name));
            if (!ps.length) return;
            inner += `<div class="power-level"><div class="pl-label">${lv == 0 ? 'Trucchetti' : 'Liv. ' + lv}</div><div>` +
              ps.map(nm => {
                const added = state.powers.some(p => p.name === nm && p.disc === d.name);
                return `<span class="power-chip ${added ? 'added' : ''}">${esc(nm)} <button data-action="compAddPower" data-disc="${esc(d.name)}" data-lvl="${lv}" data-name="${esc(nm)}" type="button" title="Aggiungi alla scheda">+</button></span>`;
              }).join('') + '</div></div>';
          });
          inner += '</div>';
          body += entryHtml(d.name, grp, inner);
        });
      });
    } else if (compState.tab === 'special') {
      DATA.specialist.forEach(s => {
        if (!matchQ(s.name + ' ' + s.body + ' ' + s.items.map(i => i.name + ' ' + i.text).join(' '))) return;
        let inner = md(s.body || '');
        s.items.forEach(it => { inner += `<h4 style="color:var(--gold-soft);margin:.8rem 0 .3rem">${esc(it.name)}</h4>` + md(it.text || ''); });
        body += entryHtml(s.name, '', inner);
      });
    } else if (compState.tab === 'aug' || compState.tab === 'mut' || compState.tab === 'dev') {
      const arr = compState.tab === 'aug' ? DATA.augmentations : compState.tab === 'mut' ? DATA.mutations : DATA.devices;
      const cats = {};
      arr.forEach(x => { if (matchQ(x.name + ' ' + x.category + ' ' + x.text)) (cats[x.category] = cats[x.category] || []).push(x); });
      Object.keys(cats).forEach(cat => {
        body += `<div class="comp-section"><h3>${esc(cat)}</h3>`;
        cats[cat].forEach(x => { body += entryHtml(x.name, '', md(x.text)); });
        body += '</div>';
      });
      if (!body) body = '<p class="empty">Nessun risultato.</p>';
    }
    compView.innerHTML = `
      <div class="card col-span-3">
        <h2>Compendio del manuale <span class="hint">contenuti presenti nel manuale</span></h2>
        <div class="comp-tabs">${tabsHtml}</div>
        <input class="comp-search" id="compSearch" type="text" placeholder="Cerca nel compendio..." value="${esc(compState.q)}">
        <div class="comp-list">${body}</div>
      </div>`;
  }
  compView.addEventListener('click', e => {
    const tab = e.target.closest('[data-ctab]');
    if (tab) { compState.tab = tab.dataset.ctab; compState.q = ''; renderCompendium(); return; }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const act = btn.dataset.action;
    if (act === 'compAddPower') {
      const p = { disc: btn.dataset.disc, lvl: num(btn.dataset.lvl, 0), name: btn.dataset.name };
      if (!state.powers.some(x => x.name === p.name && x.disc === p.disc)) { state.powers.push(p); save(); renderCompendium(); toast('Potere aggiunto: ' + p.name); }
      else toast('Potere già presente');
      return;
    }
    if (act === 'compAddFeat') {
      const nm = btn.dataset.name;
      if (state.feats.indexOf(nm) === -1) { state.feats.push(nm); save(); renderCompendium(); toast('Talento aggiunto: ' + nm); }
      return;
    }
  });
  compView.addEventListener('input', e => {
    if (e.target.id === 'compSearch') {
      compState.q = e.target.value;
      const pos = e.target.selectionStart;
      renderCompendium();
      const s = $('#compSearch'); if (s) { s.focus(); try { s.setSelectionRange(pos, pos); } catch (err) {} }
    }
  });

  // ------------------------------------------------------------------ top bar
  let currentTab = 'sheet';
  $$('.tab[data-tab]').forEach(t => t.addEventListener('click', () => {
    currentTab = t.dataset.tab;
    $$('.tab[data-tab]').forEach(x => x.classList.toggle('active', x === t));
    $('#view-sheet').classList.toggle('hidden', currentTab !== 'sheet');
    $('#view-compendium').classList.toggle('hidden', currentTab !== 'compendium');
    if (currentTab === 'sheet') renderSheet(); else renderCompendium();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }));
  $('#btnPrint').addEventListener('click', () => window.print());
  $('#btnReset').addEventListener('click', () => {
    if (!confirm('Creare un nuovo personaggio? I dati attuali della scheda verranno cancellati.')) return;
    state = defaultState(); openFeatures.clear(); save(); renderSheet(); toast('Nuova scheda pronta');
  });
  $('#btnExport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (state.name || 'personaggio') + '-40k5e.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Personaggio esportato');
  });
  $('#importFile').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(reader.result);
        const d = defaultState();
        state = Object.assign(d, obj);
        state.abilities = Object.assign({ str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, obj.abilities || {});
        state.custom = Object.assign({ str: 0, dex: 0, con: 0, int: 0, wis: 0, cha: 0 }, obj.custom || {});
        save(); renderSheet(); toast('Personaggio importato');
      } catch (err) { alert('File non valido.'); }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  // ------------------------------------------------------------------ boot
  // make sure defaults line up on first load
  if (!state.raceGroup && DATA.races.length) { /* leave empty so user picks */ }
  renderSheet();
})();
