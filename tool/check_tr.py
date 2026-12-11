"""python tool/check_tr.py <ml|hi|ur> <index>...  -> OK/BAD per chapter draft (same blocks as English)."""
import json, sys
lang, idx = sys.argv[1], [int(a) for a in sys.argv[2:]]
e = json.load(open('assets/content/en.json', encoding='utf-8'))
for i in idx:
    try:
        m = json.load(open(f'tool/{lang}/{i}.json', encoding='utf-8'))
        b = e[i]['blocks']
        ok = len(m['blocks']) == len(b) and m['title'].strip() and all(
            x['t'] == y['t'] and x.get('r', '') == y.get('r', '') and x['x'].strip() for x, y in zip(m['blocks'], b))
        print(i, 'OK' if ok else f"BAD (blocks {len(m['blocks'])} vs {len(b)})")
    except Exception as ex:
        print(i, 'BAD', ex)
