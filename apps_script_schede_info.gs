/**
 * SISTEMA SCHEDE INFO (v2, veloce)
 * Copia banner e celle unite da "Info Attacchi" alle 7 schede Info,
 * unisce intestazioni (righe 5-6) e righe dati,
 * applica font/bordi/colori/righe alternate e calcola l'altezza delle righe.
 *
 * Uso: Estensioni > Apps Script > incolla in Code.gs > Salva >
 * esegui "SistemaSchedeInfo". Modifica solo le 7 schede elencate in CONFIG.
 */
var TEMPLATE = 'Info Attacchi';
var LAST_COL = 58;        // ultima colonna tabella (BF)
var BANNER_COLS = 44;     // colonne del banner in Info Attacchi (A..AR)
var COL_W_DEFAULT = 20;

var TITLES = {
  'Info Poteri': 'POTERI PSICHICI',
  'Info Augmentazioni': 'AUGMENTAZIONI',
  'Info Mutazioni': 'MUTAZIONI',
  'Info Dispositivi': 'DISPOSITIVI',
  'Info Accessori': 'ACCESSORI PER ARMI',
  'Info Equipaggiamento': 'EQUIPAGGIAMENTO',
  'Info Kit': 'KIT'
};

// last = ultima riga dati; blocks = coppie [primaColonna, ultimaColonna] in numeri (B=2, F=6, ...)
var CONFIG = {
  'Info Equipaggiamento': { last: 68,  blocks: [[2, 6],  [7, 12],  [13, 18]] },
  'Info Kit':             { last: 10,  blocks: [[2, 12], [13, 31], [32, 58]] },
  'Info Accessori':       { last: 19,  blocks: [[2, 12], [13, 31], [32, 58]] },
  'Info Poteri':          { last: 225, blocks: [[2, 10], [11, 12], [13, 31], [32, 58]] },
  'Info Augmentazioni':   { last: 127, blocks: [[2, 12], [13, 31], [32, 58]] },
  'Info Mutazioni':       { last: 54,  blocks: [[2, 12], [13, 31], [32, 58]] },
  'Info Dispositivi':     { last: 131, blocks: [[2, 12], [13, 31], [32, 58]] }
};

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

function gridRange(sheetId, r1, c1, r2, c2) {
  return {
    sheetId: sheetId,
    startRowIndex: r1 - 1,
    endRowIndex: r2,
    startColumnIndex: c1 - 1,
    endColumnIndex: c2
  };
}

function mergeKey(r1, c1, r2, c2) {
  return r1 + ',' + c1 + ',' + r2 + ',' + c2;
}

function sendBatch(spreadsheetId, token, requests) {
  var url = 'https://sheets.googleapis.com/v4/spreadsheets/' + spreadsheetId + ':batchUpdate';
  for (var i = 0; i < requests.length; i += 400) {
    var chunk = requests.slice(i, i + 400);
    var res = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token },
      payload: JSON.stringify({ requests: chunk }),
      muteHttpExceptions: true
    });
    if (res.getResponseCode() !== 200) {
      throw new Error('Errore Google Sheets API (' + res.getResponseCode() + '): ' + res.getContentText());
    }
  }
}

function SistemaSchedeInfo() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var tpl = ss.getSheetByName(TEMPLATE);
  if (!tpl) throw new Error('Manca la scheda ' + TEMPLATE);

  // Larghezze colonna: A..AR dal template, poi 20 px
  var widths = [];
  for (var c = 1; c <= LAST_COL; c++) {
    widths[c] = (c <= BANNER_COLS) ? tpl.getColumnWidth(c) : COL_W_DEFAULT;
  }

  // Unioni del banner nel template (righe 1-4)
  var bannerMerges = [];
  var tm = tpl.getRange(1, 1, 4, BANNER_COLS).getMergedRanges();
  for (var k = 0; k < tm.length; k++) {
    var mr = tm[k];
    if (mr.getLastRow() <= 4 && mr.getLastColumn() <= BANNER_COLS) {
      bannerMerges.push({ r1: mr.getRow(), c1: mr.getColumn(), r2: mr.getLastRow(), c2: mr.getLastColumn() });
    }
  }

  // Altezze righe 1-6 dal template
  var tplHeights = {};
  for (var rr = 1; rr <= 6; rr++) tplHeights[rr] = tpl.getRowHeight(rr);

  var black = { red: 0, green: 0, blue: 0 };
  var white = { red: 1, green: 1, blue: 1 };
  function borders() {
    var b = { style: 'SOLID', color: black };
    return { top: b, bottom: b, left: b, right: b };
  }
  function cellFormat(background) {
    return {
      backgroundColor: background,
      textFormat: { fontFamily: 'Trebuchet MS', fontSize: 8, bold: false, italic: false, foregroundColor: black },
      horizontalAlignment: 'CENTER',
      verticalAlignment: 'MIDDLE',
      wrapStrategy: 'WRAP',
      borders: borders()
    };
  }
  var FIELDS = 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment,verticalAlignment,wrapStrategy,borders)';

  var token = ScriptApp.getOAuthToken();
  var names = Object.keys(CONFIG);

  for (var s = 0; s < names.length; s++) {
    var name = names[s];
    var sh = ss.getSheetByName(name);
    if (!sh) throw new Error('Manca la scheda ' + name);
    var cfg = CONFIG[name];
    var sid = sh.getSheetId();

    if (sh.getMaxColumns() < LAST_COL) {
      sh.insertColumnsAfter(sh.getMaxColumns(), LAST_COL - sh.getMaxColumns());
    }

    // Rompe le unioni esistenti nel banner per poter copiare senza errori
    var old = sh.getRange(1, 1, 4, BANNER_COLS).getMergedRanges();
    for (var o = 0; o < old.length; o++) old[o].breakApart();
    // Unioni ancora presenti (righe 5+)
    var existingKeys = {};
    var still = sh.getRange(5, 1, Math.max(1, sh.getMaxRows() - 4), LAST_COL).getMergedRanges();
    for (var e = 0; e < still.length; e++) {
      var er = still[e];
      existingKeys[mergeKey(er.getRow(), er.getColumn(), er.getLastRow(), er.getLastColumn())] = true;
    }

    // Banner da Info Attacchi
    sh.getRange(1, 1, 4, BANNER_COLS).clear();
    tpl.getRange(1, 1, 4, BANNER_COLS).copyTo(sh.getRange(1, 1, 4, BANNER_COLS));
    sh.getRange('B1').clearContent(); // cella residua del template
    sh.getRange('Q2').setValue(TITLES[name]);

    // Proprietà scheda (righe bloccate + griglia nascosta) via API
    var extraReqs = [{
      updateSheetProperties: {
        properties: { sheetId: sid, gridProperties: { frozenRowCount: 6, hideGridlines: true } },
        fields: 'gridProperties.frozenRowCount,gridProperties.hideGridlines'
      }
    }];

    // Formattazione condizionale: righe dispari grigie, solo dentro i blocchi
    var cfRanges = [];
    for (var b0 = 0; b0 < cfg.blocks.length; b0++) {
      cfRanges.push(sh.getRange(7, cfg.blocks[b0][0], cfg.last - 6, cfg.blocks[b0][1] - cfg.blocks[b0][0] + 1));
    }
    var rule = SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=MOD(ROW(),2)=1')
      .setBackground('#F3F3F3')
      .setRanges(cfRanges)
      .build();
    sh.setConditionalFormatRules([rule]);

    // --- Richieste batch ---
    var reqs = extraReqs;

    // Unioni volute
    var desired = {};
    function addMerge(r1, c1, r2, c2) {
      desired[mergeKey(r1, c1, r2, c2)] = { r1: r1, c1: c1, r2: r2, c2: c2 };
    }
    for (var bm = 0; bm < bannerMerges.length; bm++) {
      addMerge(bannerMerges[bm].r1, bannerMerges[bm].c1, bannerMerges[bm].r2, bannerMerges[bm].c2);
    }
    for (var bb = 0; bb < cfg.blocks.length; bb++) {
      var c1 = cfg.blocks[bb][0];
      var c2 = cfg.blocks[bb][1];
      addMerge(5, c1, 6, c2);
      for (var rw = 7; rw <= cfg.last; rw++) addMerge(rw, c1, rw, c2);
    }

    // Rimuove unioni non volute
    for (var key in existingKeys) {
      if (!desired[key]) {
        var p = key.split(',');
        reqs.push({
          unmergeCells: { range: gridRange(sid, +p[0], +p[1], +p[2], +p[3]) }
        });
      }
    }
    // Aggiunge unioni mancanti
    for (var key2 in desired) {
      if (existingKeys[key2]) continue;
      var d = desired[key2];
      reqs.push({
        mergeCells: { range: gridRange(sid, d.r1, d.c1, d.r2, d.c2), mergeType: 'MERGE_ALL' }
      });
    }

    // Titolo in Q2 (unita Q2:AC3)
    reqs.push({
      updateCells: {
        range: gridRange(sid, 2, 17, 2, 17),
        rows: [{ values: [{ userEnteredValue: { stringValue: TITLES[name] } }] }],
        fields: 'userEnteredValue'
      }
    });
    reqs.push({
      repeatCell: {
        range: gridRange(sid, 2, 17, 2, 17),
        cell: {
          userEnteredFormat: {
            textFormat: { fontFamily: 'Trebuchet MS', fontSize: 14, bold: true, foregroundColor: black },
            horizontalAlignment: 'CENTER',
            verticalAlignment: 'MIDDLE',
            wrapStrategy: 'WRAP'
          }
        },
        fields: 'userEnteredFormat(textFormat,horizontalAlignment,verticalAlignment,wrapStrategy)'
      }
    });

    // Formato intestazioni (righe 5-6) e dati
    for (var b1 = 0; b1 < cfg.blocks.length; b1++) {
      var hc1 = cfg.blocks[b1][0];
      var hc2 = cfg.blocks[b1][1];
      reqs.push({
        repeatCell: {
          range: gridRange(sid, 5, hc1, 6, hc2),
          cell: { userEnteredFormat: cellFormat(white) },
          fields: FIELDS
        }
      });
      reqs.push({
        repeatCell: {
          range: gridRange(sid, 7, hc1, cfg.last, hc2),
          cell: { userEnteredFormat: cellFormat(white) },
          fields: FIELDS
        }
      });
    }

    // Altezze righe 1-6 dal template
    for (var rh = 1; rh <= 6; rh++) {
      reqs.push({
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'ROWS', startIndex: rh - 1, endIndex: rh },
          properties: { pixelSize: tplHeights[rh] },
          fields: 'pixelSize'
        }
      });
    }

    // Altezze righe dati in base al testo
    var blockVals = [];
    for (var b2 = 0; b2 < cfg.blocks.length; b2++) {
      blockVals.push(sh.getRange(7, cfg.blocks[b2][0], cfg.last - 6, 1).getValues());
    }
    for (var r2 = 7; r2 <= cfg.last; r2++) {
      var maxLines = 1;
      for (var b3 = 0; b3 < cfg.blocks.length; b3++) {
        var v = blockVals[b3][r2 - 7][0];
        if (v !== '' && v !== null && v !== undefined) {
          var wpx = 0;
          for (var cx = cfg.blocks[b3][0]; cx <= cfg.blocks[b3][1]; cx++) wpx += widths[cx];
          var ln = wrapLines(v, wpx);
          if (ln > maxLines) maxLines = ln;
        }
      }
      var px = Math.max(20, maxLines * 12 + 8);
      reqs.push({
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'ROWS', startIndex: r2 - 1, endIndex: r2 },
          properties: { pixelSize: px },
          fields: 'pixelSize'
        }
      });
    }

    // Larghezze colonne A..BF
    for (var cw = 1; cw <= LAST_COL; cw++) {
      reqs.push({
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'COLUMNS', startIndex: cw - 1, endIndex: cw },
          properties: { pixelSize: widths[cw] },
          fields: 'pixelSize'
        }
      });
    }

    sendBatch(ss.getId(), token, reqs);
  }
  ss.toast('Schede Info aggiornate.');
}
