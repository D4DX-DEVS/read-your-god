"""Builds assets/content/en.json from tool/book.txt (pdftotext -layout of the 176-page booklet).
Run: python tool/build_content.py   (re-run after fixing book.txt or the CHAPTERS table)."""
import json, re, sys

# (part, title as shown in app, first page, heading as printed in the book or None)
CHAPTERS = [
 ('pFront', 'Title page', 1, None),
 ('pFront', 'Dedication', 3, 'Dedication'),
 ('pFront', 'Foreword', 9, 'Foreword:'),
 ('pMain', 'Who is God?', 13, 'Who is God?'),
 ('pMain', 'Pure Monotheism', 16, 'Pure Monotheism'),
 ('pMain', 'Allah: A Different God?', 18, 'Allah: A Different God?'),
 ('pMain', 'The Believers Surrender', 20, 'The Believers Surrender'),
 ('pMain', 'Why Living?', 23, 'Why Living?'),
 ('pMain', 'Life Continues After We Die', 27, 'Life Continues After We Die'),
 ('pMain', 'Do You Know this Man?', 35, 'Do You Know this Man?'),
 ('pMain', 'Quran in a Nutshell', 45, 'The Quran in a Nutshell'),
 ('pMain', 'Quran: Major Themes', 47, 'Quran: Major Themes'),
 ('pMain', 'The Five Pillars', 53, 'The Five Pillars'),
 ('pMain', 'Why Alcohol is Prohibited?', 59, 'Why Alcohol is Prohibited?'),
 ('pMain', 'Islamic Civilization', 64, 'Islamic Civilization'),
 ('pMain', 'Farewell Sermon', 69, 'The Farewell Sermon of Prophet Muhammad'),
 ('pMain', 'Why Islam?', 73, 'Why Islam?'),
 ('pQS', 'The First Chapter (Al-Fatiha)', 76, None),
 ('pQS', 'A Few Gems from the Quran', 77, 'A Few Other Gems from the Holy Quran'),
 ('pQS', 'Selected Sayings of the Prophet', 80, 'Selected Sayings of Prophet Muhammad (S)'),
 ('pQS', 'The Purpose of Life', 85, 'The Purpose of Life'),
 ('pQS', 'What Non-Muslim Scholars Say About Islam', 89, 'What Do Non-Muslim Scholars Say About Islam?'),
 ('pQA', 'Education, Science and Technology', 99, None),
 ('pQA', 'Women in Islam', 105, None),
 ('pQA', 'Who is a Muslim?', 122, 'Who is a Muslim?'),
 ('pQA', 'Tolerance of other beliefs', 123, 'Does Islam Tolerate other Beliefs?'),
 ('pQA', 'Islam and Christianity', 125, 'Do Islam and Christianity have different origins?'),
 ('pQA', 'Jesus', 126, 'What do Muslims think of Jesus?'),
 ('pQA', 'Jihad', 127, 'What is Jihad?'),
 ('pQA', 'The Islamic year', 128, 'What is the Islamic Year?'),
 ('pQA', 'Major Islamic festivals', 129, None),
 ('pQA', 'Sharia', 130, None),
 ('pQA', 'Was Islam spread by the sword?', 131, None),
 ('pQA', 'Violence and terrorism', 132, None),
 ('pQA', '"Fundamentalism"', 134, None),
 ('pQA', 'Marriage', 135, None),
 ('pQA', 'Polygamy', 136, None),
 ('pQA', 'Minorities', 138, None),
 ('pQA', 'Dating, abortion, homosexuality, euthanasia and organ transplants', 139, 'What is the Islamic View on'),
 ('pQA', 'Jews and Christians', 141, None),
 ('pQA', 'Hindus, Buddhists and other religions', 142, None),
 ('pQA', 'Human rights', 142, 'How does Islam Guarantee Human Rights?'),
 ('pQA', 'Family', 143, None),
 ('pQA', 'The elderly', 144, None),
 ('pQA', 'Food', 146, None),
 ('pHist', 'Treaty of Caliph Umar', 147, None),
 ('pHist', 'Moral System of Islam', 150, None),
 ('pHist', 'The Islamic Concept of Life and Morality', 156, None),
 ('pHist', 'Zakat in Detail', 164, None),
 ('pBack', 'Bibliography', 170, 'Bibliography'),
 ('pBack', 'Notes', 173, None),
 ('pBack', 'Righteousness Defined (Quran 2:177)', 176, 'Righteousness Defined'),
]

raw = open('tool/book.txt', encoding='utf-8', errors='replace').read().split('\f')
PAGES = {i + 1: p for i, p in enumerate(raw)}
BUL = '\ufffd'

def norm(s): return re.sub(r'[^a-z0-9]', '', s.lower())
def indent(l): return len(l) - len(l.lstrip(' '))

def clean_page(n, is_start):
    lines = PAGES[n].split('\n')
    lines = [l.rstrip() for l in lines]
    while lines and not lines[-1].strip(): lines.pop()
    if lines and re.fullmatch(r'\s*\d{1,3}', lines[-1]): lines.pop()          # page number
    nz = [i for i, l in enumerate(lines) if l.strip()]
    had_brand = bool(nz) and lines[nz[0]].strip() == 'READ your GOD'
    lines = [l for l in lines if l.strip() != 'READ your GOD']
    nz = [i for i, l in enumerate(lines) if l.strip()]
    if nz and not had_brand and not is_start and indent(lines[nz[0]]) >= 8 and len(lines[nz[0]].strip()) < 50 \
            and (nz[0] + 1 >= len(lines) or not lines[nz[0] + 1].strip()):
        lines.pop(nz[0])                                                      # running header
    return lines

# start positions
starts = {}  # chapter index -> (page, line index in cleaned lines or 0)
start_pages = {c[2] for c in CHAPTERS}
cleaned = {n: clean_page(n, n in start_pages) for n in PAGES}

def find_heading(page, heading):
    ls = cleaned[page]; target = norm(heading)
    for i in range(len(ls)):
        acc = ''
        for j in range(i, min(i + 4, len(ls))):
            if not ls[j].strip(): break
            acc += norm(ls[j])
            if acc == target: return i, j + 1
            if not target.startswith(acc): break
    return None

def title_end(ls):
    """end of a leading title block (centered lines before first blank)"""
    i = 0
    while i < len(ls) and not ls[i].strip(): i += 1
    j = i
    while j < len(ls) and ls[j].strip(): j += 1
    return j

segments = []   # per chapter: list of (page, lines)
for k, (part, title, pg, head) in enumerate(CHAPTERS):
    nxt = CHAPTERS[k + 1] if k + 1 < len(CHAPTERS) else None
    end_pg = (nxt[2] if nxt[2] != pg else pg) if nxt else 176
    last_page = end_pg if (nxt and nxt[3] and nxt[2] == end_pg) else (end_pg - 1 if nxt and nxt[2] != pg else end_pg)
    if nxt and nxt[2] == pg: last_page = pg
    segs = []
    if title == 'Dedication': last_page = 3
    for n in range(pg, max(last_page, pg) + 1):
        ls = list(cleaned[n])
        lo, hi = 0, len(ls)
        if n == pg:
            if head and (r := find_heading(n, head)): lo = r[1]
            elif not head: lo = 0
            elif head: print('HEADING NOT FOUND', title, file=sys.stderr)
            else: lo = title_end(ls)
            if head is None and k > 0 and k not in (0,): lo = title_end(ls)
        if nxt and n == last_page and nxt[2] == n and nxt[3]:
            if r := find_heading(n, nxt[3]): hi = r[0]
        segs.append((n, ls[lo:hi]))
    segments.append(segs)

def fix(t):
    t = t.replace('`', '‘')
    t = re.sub(r"‘([^‘’']*?)'(?![a-z])", r'‘\1’', t)   # closing straight quote -> curly
    t = re.sub(r'\s+', ' ', t).strip()
    t = t.replace(' ' + BUL + ' ', ' — ').replace(BUL, '—')
    t = (t.replace('Muhamamd', 'Muhammad').replace('syings', 'sayings').replace('whoever dose', 'whoever does')
          .replace('Whoever dose', 'Whoever does').replace('Calyle', 'Carlyle').replace('Walverhamton', 'Wolverhampton')
          .replace('6:15 1', '6:151').replace('thelikeness', 'the likeness').replace('(untoHim)', '(unto Him)'))
    return t

# More slips in the printed text and gaps left by the PDF extraction: (text as extracted, corrected text).
# Applied to the finished blocks, so no block changes its type or its reference.
TYPOS = [
    ('(2:214)', '(2:256)'),   # "There is no compulsion in religion" is verse 2:256
    ('easy to use and', 'easy to us and'), ('for from being', 'far from being'), ('No. 81936', 'No. 8, 1936'),
    ('(Quran 3.59)', '(Quran 3:59)'), ('(4: 48)', '(4:48)'),
    ('u n d e r s t a n d i n g ." [ 3 : 1 9 0 ]', 'understanding." [3:190]'),
    ('muhammad. html', 'muhammad.html'), ('jeffrey-lang- purpose', 'jeffrey-lang-purpose'),
    # words run together
    ('andPalestine', 'and Palestine'), ('Muhammadpreached', 'Muhammad preached'), ('Muhammadtaught', 'Muhammad taught'),
    ('wherethere', 'where there'), ('TheMuslims', 'The Muslims'), ('limitlesscompassion', 'limitless compassion'),
    ('ground?Unquestionably', 'ground? Unquestionably'), ('to Us?Exalted', 'to Us? Exalted'), ('gains,or', 'gains, or'),
    ('The Prophet,said', 'The Prophet said'), ('Gibb,was', 'Gibb, was'),
    # a hyphen left at a line end, and dashes printed without spaces
    ('well- rounded', 'well-rounded'), ('well- known', 'well-known'), ('late- afternoon', 'late-afternoon'),
    ('self- aggrandizement', 'self-aggrandizement'), ('self- restraint', 'self-restraint'), ('self- effacement', 'self-effacement'),
    ('All- Powerful', 'All-Powerful'), ('All- Knowing, All- Aware', 'All-Knowing, All-Aware'),
    ('(Al- Albani)', '(Al-Albani)'), ('(Al- Bukhari)', '(Al-Bukhari)'),
    ('non- Muslim', 'non-Muslim'), ('non- muslim', 'non-Muslim'), ('Ten- percent', 'Ten percent'),
    ('woman of all their doings and misdoings- will', 'woman - of all their doings and misdoings - will'),
    ('in the world- from', 'in the world - from'),
]

def blocks_for(segs, first_page_title):
    paras = []   # [text, kind]
    for pi, (n, ls) in enumerate(segs):
        nz = [l for l in ls if l.strip()]
        if not nz: continue
        margin = min(indent(l) for l in nz)
        runs, run = [], []
        for l in ls:
            if l.strip(): run.append(l)
            elif run: runs.append(run); run = []
        if run: runs.append(run)
        sparse = sum(1 for r in runs if len(r) == 1) > 0.6 * len(runs) and len(runs) > 4
        for ri, r in enumerate(runs):
            texts = [l.strip() for l in r]
            inds = [indent(l) - margin for l in r]
            total = ' '.join(texts)
            # heading: short centred run with no closing punctuation
            if (len(r) <= 3 and len(total) < 100 and not re.search(r'[.,;"”’)\]]$', total) and inds[0] >= 2
                    and not re.match(r'^(["“‘`\']|\d{1,2}[.)]\s)', total) and not texts[0].startswith(BUL)
                    and not (sparse and len(r) == 1 and total[:1].islower())
                    and texts[0][:1].isupper() and ',' not in total and len(total.split()) <= 12
                    and not any(re.match(r'^(\d{1,2}[.)]|[a-e]\.)\s', t) for t in texts)):
                paras.append([total, 'h']); continue
            # leading question line followed by body text
            if len(r) > 1 and texts[0].endswith('?') and len(texts[0]) < 80 and inds[0] < 2 and inds[1] >= 2:
                paras.append([texts[0], 'h']); r = r[1:]; texts = texts[1:]; inds = inds[1:]
            cur = None
            for i, (t, ind) in enumerate(zip(texts, inds)):
                bullet = t.startswith(BUL) or re.match(r'^(\d{1,2}[.)]|[a-e]\.)\s', t) is not None
                if bullet:
                    paras.append([t.lstrip(BUL).strip(), 'li']); cur = paras[-1]; continue
                if cur is not None and cur[1] == 'li' and ind >= 2 and ind < 6 and i > 0:
                    cur[0] += ' ' + t; continue
                if (i > 0 and ind < 2 and len(t) < 45 and not re.search(r'[.,;:!?"”’)\]]$', t) and t[:1].isupper()
                        and ',' not in t and re.search(r'[.!?"”’)]$', texts[i - 1]) and (i + 1 >= len(texts) or inds[i + 1] >= 2)):
                    paras.append([t, 'h']); cur = None; continue
                if cur is None and i > 0:
                    paras.append([t, 'p']); cur = paras[-1]; continue
                if i == 0:
                    last = paras[-1] if paras else None
                    cont = last is not None and last[1] == 'p' and ind < 2 and (ri == 0 and pi > 0 or sparse) \
                           and not re.search(r'[.!?:"”’)\]]$|\d:\d+(-\d+)?$', last[0].strip())
                    if cont: last[0] += ' ' + t; cur = last
                    else: paras.append([t, 'p']); cur = paras[-1]
                elif ind >= 2 and ind < 8 and cur is not None and cur[1] == 'p' and re.search(r'[.!?"”’)\]]$', cur[0].strip()):
                    paras.append([t, 'p']); cur = paras[-1]
                else:
                    cur[0] += ' ' + t
    return [(t, k, False) for t, k in paras]

REF = r'(?:Qur\'?an|Quran|Holy Quran)?[,.\s]*(?:Chapter\s+)?\d{1,3}\s*[:.]\s*\d{1,3}(?:\s*[-–]\s*\d{1,3})?'
def classify(text, kind):
    if kind == 'h': return {'t': 'h', 'x': fix(text)}
    if kind == 'li': return {'t': 'li', 'x': fix(text)}
    x = fix(text)
    m = re.fullmatch(r'(["“‘].+?["”’])\s*[\[(]\s*(' + REF + r')\s*[\])]\.?', x)
    if m: return {'t': 'verse', 'x': m.group(1), 'r': re.sub(r'\s+', '', m.group(2)).replace('.', ':', 1) if False else m.group(2).strip()}
    m = re.fullmatch(r'(.+?[.!?"”’]?)\s+(\d{1,3}:\d{1,3}(?:[-–]\d{1,3})?)', x)
    if m and len(m.group(1)) > 20 and re.search(r'[.!?"”’]$', m.group(1)): return {'t': 'verse', 'x': m.group(1), 'r': m.group(2)}
    m = re.fullmatch(r'(.+?)\s*\((Al-Bukhari|Bukhari|Muslim|Sahih Muslim|Tirmidhi|Ibn Majah|Abu Dawud|Nasa.i|Ahmad|Al-Albani)[^)]*\)\.?', x)
    if m and len(x) < 600: return {'t': 'hadith', 'x': m.group(1).strip(), 'r': x[len(m.group(1)):].strip(' ().').strip()}
    if re.match(r'^(From|Courtesy|Source|Adapted from)\s*:', x): return {'t': 'credit', 'x': x}
    return {'t': 'p', 'x': x}

out = []
for k, ((part, title, pg, head), segs) in enumerate(zip(CHAPTERS, segments)):
    if k == 0:
        bl = [{'t': 'p', 'x': 'Your guide to happiness, peace and success; meticulously curated motivating messages.'},
              {'t': 'p', 'x': 'The contents are essentially works of eminent scholars; they are reliable, sweet and to the point. Your search for peace and happiness ends here.'},
              {'t': 'p', 'x': 'Compiled and edited by A. A. Manham, 2023. Not for Sale.'}]
    elif title.startswith('The First Chapter'):
        bl = [{'t': 'verse', 'x': 'In the name of Allah, the Most Merciful, the Most Compassionate.\nPraise be to Allah, Lord of the worlds, the Most Merciful, the Most Compassionate, Master of the Day of Judgement.\nYou alone we worship, and You alone we ask for help.\nGuide us to the straight path,\nthe path of those whom You have favored; not the path of those who earn Your anger, nor of those who go astray.', 'r': '1:1–7'}]
    elif title == 'Notes':
        bl = []
    else:
        bl = [classify(t, kd) for t, kd, _ in blocks_for(segs, None)]
        bl = [b for b in bl if b['x'].strip('. ')]
        for b in bl:
            if b['t'] == 'p' and (m := re.match(r'^(Euthanasia and Suicide:)\s+(.+)$', b['x'])):
                b['x'] = m.group(2); bl.insert(bl.index(b), {'t': 'h', 'x': m.group(1)})
                break
        for b in bl:
            if b['t'] == 'p' and re.fullmatch(r'(Dating and Premarital sex|Abortion|Homosexuality and AIDS|Euthanasia and Suicide|Organ Transplantation):?', b['x']): b['t'] = 'h'
    merged = []
    for b in bl:
        if merged and b['t'] == 'p' and merged[-1]['t'] == 'li' and b['x'][:1].islower() and not merged[-1]['x'].rstrip().endswith('.'):
            merged[-1]['x'] += ' ' + b['x']
        elif merged and b['t'] == 'p' and merged[-1]['t'] == 'li' and b['x'][:1].islower() and merged[-1]['x'][:2] in ('4.', '5.'):
            merged[-1]['x'] += ' ' + b['x']
        else:
            merged.append(b)
    bl = merged
    for b in list(bl):
        if b['t'] == 'p' and re.fullmatch(r'[A-Z][A-Za-z ]+ \([A-Z][a-z]+\)', b['x']): b['t'] = 'h'
        if b['t'] in ('p', 'li') and (m := re.match(r'^(.*[.!?"”]) (Faith \(Iman\))$', b['x'])):
            b['x'] = m.group(1); bl.insert(bl.index(b) + 1, {'t': 'h', 'x': m.group(2)})
    for b in bl:
        for old, new in TYPOS: b['x'] = b['x'].replace(old, new)
    words = sum(len(b['x'].split()) for b in bl)
    out.append({'part': part, 'title': title, 'page': pg, 'words': words, 'blocks': bl})


# Bibliography websites: (text as printed in the PDF, corrected text, link). Checked live 2026-12; usc.edu/dept/MSA is dead and has no known replacement, so it stays plain text.
BIB = [
    ('www. islamtomorrow.com', 'www.islamtomorrow.com', 'https://islamtomorrow.com'),
    ('www.islam-qa.com', 'islamqa.info', 'https://islamqa.info/en'),
    ('www.islamtoday.com', 'www.islamtoday.net', 'https://islamtoday.net'),
    ('www.islambasics.com', 'www.islambasics.com', 'https://islambasics.com'),
    ('www. bookofsigns.org', 'theclearquran.org', 'https://theclearquran.org'),
    ('www.islamland.org', 'www.islamland.com', 'https://www.islamland.com'),
    ('www.iicoman.com', 'www.iicoman.com', 'https://www.iicoman.com'),
    ('www.iicoman.om', 'www.iicoman.om', 'https://www.iicoman.om'),
    ('www.darul-arqam.org.sg', 'www.darul-arqam.org.sg', 'https://www.darul-arqam.org.sg'),
    ('www.fanar.gov.qa', 'www.fanar.qa', 'https://www.fanar.qa'),
    ('www.icsfp.com', 'www.icsfp.com', 'https://www.icsfp.com'),
    ('www.good word books.com', 'www.goodwordbooks.com', 'https://www.goodwordbooks.com'),
    ('www.mmipublishers.net', 'www.mmipublishers.net', 'https://www.mmipublishers.net'),
    ('www.road2islam.in', 'www.road2islam.in', 'https://www.road2islam.in'),
]
for c in out:
    if c['title'] == 'Bibliography':
        for b in c['blocks']:
            for old, new, url in BIB:
                if old in b['x']:
                    b['x'] = b['x'].replace(old, new); b['u'] = url

# Verse references are shown as "<Quran> <ref>", so keep only the numbers: "Quran, 2:255" -> "2:255", "23: 115-116" -> "23:115-116", "29:07" -> "29:7".
for c in out:
    for b in c['blocks']:
        if b['t'] == 'verse' and b.get('r'):
            r = re.sub(r"^(?:Holy )?Qur'?an,?\s*", '', b['r'])
            r = re.sub(r'(\d+):\s*0*(\d)', r'\1:\2', r)
            b['r'] = r

# The booklet's blank Notes page stays in CHAPTERS (it bounds the Bibliography's text) but is not part of the book.
out = [c for c in out if c['title'] != 'Notes']
json.dump(out, open('assets/content/en.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for k, c in enumerate(out):
    kinds = {}
    for b in c['blocks']: kinds[b['t']] = kinds.get(b['t'], 0) + 1
    print(k, c['title'][:38].ljust(38), c['words'], kinds)
