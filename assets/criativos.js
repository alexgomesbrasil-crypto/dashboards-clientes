/* Criativos (anúncios) ativos do Meta Ads (cr_criativos_dia do data.json), no período escolhido. */
(() => {
const C = window.IV;
const nf = (o) => new Intl.NumberFormat(C.loc, o);
const F = { brl: (v) => nf({ style: 'currency', currency: C.cur }).format(v), int: (v) => nf({ maximumFractionDigits: 0 }).format(v), dec: (v) => nf({ maximumFractionDigits: 1 }).format(v), pct: (v) => nf({ style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) };
const pad = (n) => String(n).padStart(2, '0');
const yesterday = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const addDays = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const range = () => { const p = dash.params(); return [p.start || addDays(yesterday(), -29), p.end || yesterday()]; };
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const rows = () => {
  const d = dash.data('cr_criativos_dia'); if (d.status !== 'ok') return null;
  const [a, b] = range(), m = new Map();
  d.data.filter((r) => r.data >= a && r.data <= b).forEach((r) => {
    const o = m.get(r.criativo + '|' + r.campanha) || { n: r.criativo, camp: r.campanha, inv: 0, imp: 0, cli: 0, conv: 0 };
    o.inv += r.investimento; o.imp += r.impressoes; o.cli += r.cliques; o.conv += r.conversoes; m.set(r.criativo + '|' + r.campanha, o);
  });
  return [...m.values()].sort((x, y) => y.inv - x.inv);
};
dash.draw('cr-tabela', (tb) => {
  tb.replaceChildren();
  const rs = rows(); if (!rs) return;
  rs.forEach((r) => {
    const tr = el('tr'), td0 = el('td'); td0.appendChild(el('span', 'iv-cname', r.n)); td0.title = r.camp; tr.appendChild(td0);
    [[F.brl(r.inv)], [F.int(r.imp), 'iv-hide-sm'], [F.int(r.cli)], [r.imp ? F.pct(r.cli / r.imp) : '—', 'iv-hide-sm'], [F.dec(r.conv), r.conv ? 'ga-pos' : null], [r.conv ? F.brl(r.inv / r.conv) : '—']]
      .forEach(([v, c]) => tr.appendChild(el('td', c || null, v)));
    tb.appendChild(tr);
  });
  if (!rs.length) { const tr = el('tr'), td = el('td', 'iv-none', C.t.none); td.colSpan = 7; tr.appendChild(td); tb.appendChild(tr); }
});
dash.draw('cr-tot', (e) => {
  const rs = rows(); if (!rs) return;
  const t = rs.reduce((s, r) => ({ inv: s.inv + r.inv, imp: s.imp + r.imp, cli: s.cli + r.cli, conv: s.conv + r.conv }), { inv: 0, imp: 0, cli: 0, conv: 0 });
  e.textContent = { inv: F.brl(t.inv), imp: F.int(t.imp), cli: F.int(t.cli), ctr: t.imp ? F.pct(t.cli / t.imp) : '—', conv: F.dec(t.conv), cpa: t.conv ? F.brl(t.inv / t.conv) : '—' }[e.dataset.k];
});
})();
