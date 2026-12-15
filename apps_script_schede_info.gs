/**
 * SISTEMA SCHEDE INFO (stile Info Attacchi)
 * Copia banner/immagini e celle unite da "Info Attacchi" alle 7 nuove schede Info,
 * imposta le colonne come Info Attacchi, unisce intestazioni e righe dati,
 * e calcola l'altezza delle righe per far leggere tutto il testo.
 *
 * Uso: Estensioni > Apps Script > incolla > Salva > esegui "SistemaSchedeInfo".
 * Modifica solo le 7 schede elencate in CONFIG.
 */
var TEMPLATE = 'Info Attacchi';
var COL_W_DEFAULT = 20;   // larghezza colonne oltre la zona banner
var LAST_COL = 58;        // ultima colonna tabella (BF)
var BANNER_COLS = 44;     // colonne del banner in Info Attacchi (A..AR)

var TITLES = {
  'Info Poteri': 'POTERI PSICHICI',
  'Info Augmentazioni': 'AUGMENTAZIONI',
  'Info Mutazioni': 'MUTAZIONI',
  'Info Dispositivi': 'DISPOSITIVI',
  'Info Accessori': 'ACCESSORI PER ARMI',
  'Info Equipaggiamento': 'EQUIPAGGIAMENTO',
  'Info Kit': 'KIT'
};

// last = ultima riga dati; blocks = colonne di ogni campo (la prima colonna contiene il valore)
var CONFIG = {
  'Info Equipaggiamento': { last: 68,  blocks: [['B','F'], ['G','L'], ['M','R']] },
  'Info Kit':             { last: 10,  blocks: [['B','L'], ['M','AE'], ['AF','BF']] },
  'Info Accessori':       { last: 19,  blocks: [['B','L'], ['M','AE'], ['AF','BF']] },
  'Info Poteri':          { last: 225, blocks: [['B','J'], ['K','L'], ['M','AE'], ['AF','BF']] },
  'Info Augmentazioni':   { last: 127, blocks: [['B','L'], ['M','AE'], ['AF','BF']] },
  'Info Mutazioni':       { last: 54,  blocks: [['B','L'], ['M','AE'], ['AF','BF']] },
  'Info Dispositivi':     { last: 131, blocks: [['B','L'], ['M','AE'], ['AF','BF']] }
};

function colNum(letter) {
  var n = 0;
  for (var i = 0; i < letter.length; i++) n = n * 26 + (letter.charCodeAt(i) - 64);
  return n;
}

// Stima le righe occupate da un testo in una cella larga widthPx (Trebuchet MS 8)
function wrapLines(text, widthPx) {
  var cpl = Math.max(4, Math.floor((widthPx - 10) / 5.8));
  var total = 0;
  var paras = String(text).split('\n');
  for (var p = 0; p < paras.length; p++) {
    var lines = 1, cur = 0;
    var words = paras[p].split(' ');
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      while (w.length > cpl) {
        if (cur > 0) { lines++; cur = 0; }
        w = w.substring(cpl);
        lines++;
      }
      var add = w.length + (cur > 0 ? 1 : 0);
      if (cur + add > cpl) { lines++; cur = w.length; } else { cur += add; }
    }
    total += lines;
  }
  return total;
}

function SistemaSchedeInfo() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tpl = ss.getSheetByName(TEMPLATE);
  if (!tpl) throw new Error('Manca la scheda ' + TEMPLATE);

  // Larghezze colonna dal template (fino al banner), poi 20 px
  var widths = [];
  for (var c = 1; c <= LAST_COL; c++) {
    widths[c] = (c <= BANNER_COLS) ? tpl.getColumnWidth(c) : COL_W_DEFAULT;
  }

  var names = Object.keys(CONFIG);
  for (var s = 0; s < names.length; s++) {
    var name = names[s];
    var sh = ss.getSheetByName(name);
    if (!sh) throw new Error('Manca la scheda ' + name);
    var cfg = CONFIG[name];

    // Colonne: almeno fino a BF, larghezze come Info Attacchi
    if (sh.getMaxColumns() < LAST_COL) sh.insertColumnsAfter(sh.getMaxColumns(), LAST_COL - sh.getMaxColumns());
    for (var c2 = 1; c2 <= LAST_COL; c2++) sh.setColumnWidth(c2, widths[c2]);

    // Rimuove unioni e formattazione condizionale esistenti
    var old = sh.getMergedRanges();
    for (var m = 0; m < old.length; m++) old[m].breakApart();
    sh.setConditionalFormatRules([]);
    try { sh.setHiddenGridlines(true); } catch (e) {}
    sh.setFrozenRows(6);

    // --- Banner (righe 1-4) copiato da Info Attacchi ---
    sh.getRange(1, 1, 4, BANNER_COLS).clear();
    tpl.getRange(1, 1, 4, BANNER_COLS).copyTo(sh.getRange(1, 1, 4, BANNER_COLS));
    var tm = tpl.getMergedRanges();
    for (var k = 0; k < tm.length; k++) {
      if (tm[k].getLastRow() <= 4) sh.getRange(tm[k].getA1Notation()).merge();
    }
    for (var r = 1; r <= 4; r++) sh.setRowHeight(r, tpl.getRowHeight(r));
    sh.getRange('B1').clearContent(); // cella residua del template

    // Titolo (in Info Attacchi sta in Q2, unita Q2:AC3)
    var tr = sh.getRange('Q2');
    tr.setValue(TITLES[name]);
    tr.setFontFamily('Trebuchet MS').setFontSize(14).setFontWeight('bold')
      .setFontColor('#000000').setHorizontalAlignment('center')
      .setVerticalAlignment('middle').setWrap(true);

    // --- Intestazioni (righe 5-6) e righe dati ---
    sh.setRowHeight(5, tpl.getRowHeight(5));
    sh.setRowHeight(6, tpl.getRowHeight(6));
    for (var b = 0; b < cfg.blocks.length; b++) {
      var c1 = colNum(cfg.blocks[b][0]);
      var c2b = colNum(cfg.blocks[b][1]);

      var hr = sh.getRange(5, c1, 2, c2b - c1 + 1);
      hr.merge();
      hr.setBackground('#ffffff').setFontFamily('Trebuchet MS').setFontSize(8)
        .setFontWeight('normal').setFontColor('#000000')
        .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
      hr.setBorder(true, true, true, true, false, false, '#000000', SpreadsheetApp.BorderStyle.SOLID);

      for (var r2 = 7; r2 <= cfg.last; r2++) {
        var bg = (r2 % 2 === 1) ? '#f3f3f3' : '#ffffff';
        var dr = sh.getRange(r2, c1, 1, c2b - c1 + 1);
        if (c2b > c1) dr.offset(0, 1, 1, c2b - c1).clearContent();
        dr.merge();
        dr.setBackground(bg).setFontFamily('Trebuchet MS').setFontSize(8)
          .setFontWeight('normal').setFontColor('#000000')
          .setHorizontalAlignment('center').setVerticalAlignment('middle').setWrap(true);
        dr.setBorder(true, true, true, true, false, false, '#000000', SpreadsheetApp.BorderStyle.SOLID);
      }
    }

    // --- Altezza righe: il testo deve entrare tutto ---
    for (var r3 = 7; r3 <= cfg.last; r3++) {
      var maxLines = 1;
      for (var b3 = 0; b3 < cfg.blocks.length; b3++) {
        var s1 = colNum(cfg.blocks[b3][0]);
        var s2 = colNum(cfg.blocks[b3][1]);
        var v = sh.getRange(r3, s1).getValue();
        if (v !== '' && v !== null) {
          var wpx = 0;
          for (var cx = s1; cx <= s2; cx++) wpx += widths[cx];
          var ln = wrapLines(v, wpx);
          if (ln > maxLines) maxLines = ln;
        }
      }
      sh.setRowHeight(r3, Math.max(20, maxLines * 12 + 8));
    }
  }
  SpreadsheetApp.getActiveSpreadsheet().toast('Schede Info aggiornate.');
}
