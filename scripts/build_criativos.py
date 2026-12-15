#!/usr/bin/env python3
"""Criativos (anúncios) ATIVOS do Meta Ads por dia -> cr_criativos_dia no data.json do cliente.
Uso: build_criativos.py --ads arquivo.json --start AAAA-MM-DD --end AAAA-MM-DD --only slug
O arquivo é a resposta de ads_get_ad_entities (level=ad, time_increment=1, filtro effective_status=ACTIVE)."""
import json, os, argparse, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def num(x):
    if isinstance(x, dict): x = x.get('value', 0)
    try: return float(x or 0)
    except (TypeError, ValueError): return 0.0

def load(path):
    j = json.load(open(path, encoding='utf-8'))
    if isinstance(j, list) and j and isinstance(j[0], dict) and 'text' in j[0]: j = json.loads(j[0]['text'])
    j = j.get('ad_entities', j)
    return json.loads(j) if isinstance(j, str) else j

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--ads', required=True); ap.add_argument('--start', required=True); ap.add_argument('--end', required=True); ap.add_argument('--only', required=True)
    a = ap.parse_args()
    agg = collections.OrderedDict()
    for r in load(a.ads):
        d = r['date_start'][:10]
        if not (a.start <= d <= a.end) or not r.get('name'): continue
        k = (d, r['id'])
        o = agg.setdefault(k, {'data': d, 'criativo': r['name'], 'campanha': r.get('campaign_name') or '', 'conjunto': r.get('adset_name') or '', 'investimento': 0.0, 'impressoes': 0, 'cliques': 0, 'conversoes': 0.0})
        o['investimento'] += num(r.get('amount_spent')); o['impressoes'] += int(num(r.get('impressions'))); o['cliques'] += int(num(r.get('link_click'))); o['conversoes'] += num(r.get('lead'))
    rows = sorted(({**o, 'investimento': round(o['investimento'], 2), 'conversoes': round(o['conversoes'], 2)} for o in agg.values() if o['investimento'] > 0 or o['impressoes'] > 0), key=lambda o: (o['data'], o['criativo']))
    path = os.path.join(ROOT, a.only, 'data.json')
    out = json.load(open(path, encoding='utf-8')); out['cr_criativos_dia'] = rows
    json.dump(out, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f"{a.only} [criativos ativos]: {len({r['criativo'] for r in rows})} criativos | investimento {round(sum(r['investimento'] for r in rows), 2)} | leads {sum(r['conversoes'] for r in rows)} | até {max((r['data'] for r in rows), default='—')}")

if __name__ == '__main__': main()
