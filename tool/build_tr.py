"""Merges tool/<lang>/<chapter index>.json (drafts) into assets/content/<lang>.json after checking
that every file has exactly the English block structure. Run: python tool/build_tr.py ml|hi|ur"""
import glob, json, os, re, sys

LANG = sys.argv[1]
SCRIPT = {'ml': r'[\u0D00-\u0D7F]', 'hi': r'[\u0900-\u097F]', 'ur': r'[\u0600-\u06FF]'}[LANG]

en = json.load(open('assets/content/en.json', encoding='utf-8'))
out, bad = [], 0
for f in sorted(glob.glob(f'tool/{LANG}/*.json'), key=lambda p: int(re.findall(r'\d+', os.path.basename(p))[0])):
    i = int(re.findall(r'\d+', os.path.basename(f))[0])
    m = json.load(open(f, encoding='utf-8'))
    e = en[i]['blocks']
    problems = []
    if len(m['blocks']) != len(e): problems.append(f"block count {len(m['blocks'])} != {len(e)}")
    else:
        for k, (a, b) in enumerate(zip(m['blocks'], e)):
            if a['t'] != b['t']: problems.append(f'block {k}: type {a["t"]} != {b["t"]}')
            if a.get('r', '') != b.get('r', ''): problems.append(f'block {k}: ref changed')
            if not a['x'].strip(): problems.append(f'block {k}: empty')
            if b['t'] != 'credit' and not re.search(SCRIPT, a['x']) and a['x'].strip() != b['x'].strip() and not re.search(r'https?://|^\W*$', b['x']):
                problems.append(f'block {k}: no target-language script')
    if problems:
        bad += 1; print(f, 'BAD', problems[:4])
    else:
        out.append({'i': i, 'title': m['title'], 'blocks': [{k: v for k, v in b.items() if v != ''} for b in m['blocks']]})
        print(f, 'OK', en[i]['title'], '->', m['title'])
json.dump(out, open(f'assets/content/{LANG}.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out), 'chapters written;', bad, 'rejected')
sys.exit(1 if bad else 0)
