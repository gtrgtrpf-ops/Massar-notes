// Logique Massar portée depuis massar_competences.py (lecture export_notesCC, remplissage LivretsDeCompetences).
(function (root) {
  const GEN = [20, [16, 12, 10]]; // CO, PO, LF et codes inconnus : barème /20
  const COMMON = [['VLA1F', 1, [1, .5, null]], ['VLA', 5, [4.5, 3.5, 2.5]], ['PE', 6, [5.25, 4.5, 3]]];
  const LEVELS = {
    '1AC': [['CE1F', 1, [1, .75, .5]], ['CE1', 4, [3.75, 3, 2]], ['CE2', 3, [2.75, 2.25, 1.5]]],
    '2AC': [['CE1F', 2, [2, 1.5, 1]], ['CE1', 1, [1, .75, .5]], ['CE2', 2, [1.75, 1.5, 1]], ['CE3', 3, [2.75, 2.25, 1.5]]],
    '3AC': [['CE1F', 1, [1, .75, .5]], ['CE1', 2, [2, 1.5, 1]], ['CE2', 2, [1.75, 1.5, 1]], ['CE3', 3, [2.75, 2.25, 1.5]]],
  };
  const table = lvl => { const t = {}; [...LEVELS[lvl], ...COMMON].forEach(([c, b, x]) => t[c] = [b, x]); return t; };
  // Niveau selon la borne basse de chaque intervalle (A, B, C ; sinon D). fromMean : note /20 ramenée au barème de la compétence.
  function grade(t, code, score, fromMean) {
    const [bar, lo] = t[code] || GEN;
    const s = fromMean ? score / 20 * bar : score, e = 1e-9;
    return s >= lo[0] - e ? 'A' : s >= lo[1] - e ? 'B' : lo[2] != null && s >= lo[2] - e ? 'C' : 'D';
  }
  const V = (ws, r, c) => {
    let v = ws.getCell(r, c).value;
    if (v && typeof v === 'object') {
      if ('result' in v) v = v.result; else if (v.richText) v = v.richText.map(t => t.text).join(''); else if ('text' in v) v = v.text;
    }
    return v;
  };
  const S = (ws, r, c) => String(V(ws, r, c) ?? '').trim();
  const nid = v => { if (v == null) return ''; if (typeof v === 'number' && Number.isInteger(v)) return String(v); const s = String(v).trim(); return /^\d+\.0$/.test(s) ? s.slice(0, -2) : s; };
  const code = h => { const m = String(h || '').trim().match(/^([A-Z][A-Z0-9_]{0,5})(?![A-Za-z0-9_\u00C0-\u017F])/); return m ? m[1] : null; };
  const note = v => { if (v == null) return null; const n = typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.')); return String(v).trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 20 ? n : null; };
  const sheet = (wb, name) => wb.getWorksheet(name) || wb.worksheets[0];

  function readNotes(wb) {
    const ws = sheet(wb, 'NotesCC'), cols = [];
    for (let c = 7; c <= ws.columnCount; c++) {
      const sub = S(ws, 17, c), top = S(ws, 16, c);
      if ((sub === 'النقطة' || (!sub && top && c % 2 === 1)) && top) cols.push([c, code(top)]);
    }
    if (!cols.length) for (let c = 7; c <= ws.columnCount; c += 2) { const top = S(ws, 16, c); if (top) cols.push([c, code(top)]); }
    const students = {};
    for (let r = 18; r <= ws.rowCount; r++) {
      const id = nid(V(ws, r, 2)); if (!id) continue;
      const by = {}, all = [];
      for (const [c, k] of cols) { const n = note(V(ws, r, c)); if (n != null) { all.push(n); if (k) by[k] = n; } }
      students[id] = { by, mean: all.length ? all.reduce((a, b) => a + b, 0) / all.length : null };
    }
    return { ensemble: S(ws, 5, 15), classe: S(ws, 9, 9), students, explicit: cols.some(x => x[1]) };
  }

  function fillLivret(wb, notes, t, strict) {
    const ws = sheet(wb, 'LivretsDeCompetences'), cols = {}, rows = {};
    for (let c = 5; c <= ws.columnCount; c++) { const id = nid(V(ws, 10, c)); if (id) cols[id] = c; }
    for (let r = 12; r <= ws.rowCount; r++) { const k = String(V(ws, r, 3) ?? '').trim().toUpperCase(); if (k) (rows[k] = rows[k] || []).push(r); }
    let matched = 0, withNotes = 0, cells = 0;
    for (const [id, c] of Object.entries(cols)) {
      const s = notes.students[id]; if (!s) continue; matched++;
      if (s.mean == null && !Object.keys(s.by).length) continue; withNotes++;
      for (const [k, rs] of Object.entries(rows)) {
        let sc, mean = false;
        if (k in s.by) sc = s.by[k]; else if (strict && notes.explicit) continue; else { sc = s.mean; mean = true; }
        if (sc == null) continue;
        const g = grade(t, k, sc, mean);
        rs.forEach(r => { ws.getCell(r, c).value = g; cells++; });
      }
    }
    return { matched, withNotes, total: Object.keys(cols).length, cells };
  }
  const api = { table, grade, readNotes, fillLivret };
  if (typeof module !== 'undefined') module.exports = api; else root.Massar = api;
})(this);
