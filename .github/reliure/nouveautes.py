"""Ajoute toutes seules les séries qui viennent de sortir -> reliure/nouveautes.json, lu par l'appli en plus du catalogue.
Occident : TCGdex (français et anglais). Japon : TCGplayer via TCGCSV.
Usage : nouveautes.py reliure/cartes.json reliure/nouveautes.json .github/reliure/connus.json"""
import json, os, re, sys, time, unicodedata, urllib.request, urllib.error, urllib.parse, datetime

CAT, SORTIE, CONNUS = sys.argv[1:4]
TD, TC = os.environ.get('TCGDEX', 'https://api.tcgdex.net/v2'), os.environ.get('TCGCSV', 'https://tcgcsv.com')
JOUR = os.environ.get('JOUR') or datetime.date.today().isoformat()
RECENT = (datetime.date.fromisoformat(JOUR) - datetime.timedelta(days=200)).isoformat()
RESTE = [int(os.environ.get('MAX', 700))]  # fiches lues au plus par passage


def lire(u, pause=.12):
    time.sleep(pause)
    for n in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Bindex/2.6 (+https://myteammateforever.com)'}), timeout=40) as f:
                return json.loads(f.read())
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if n == 2:
                raise
        except Exception:
            if n == 2:
                raise
        time.sleep(4 * (n + 1))


D = json.load(open(CAT))
N = json.load(open(SORTIE)) if os.path.exists(SORTIE) else {'sets': [], 'l': {}}
neuf = not os.path.exists(CONNUS)
K = {'w': [], 'j': []} if neuf else json.load(open(CONNUS))
kw, kj = set(K['w']), set(K['j'])
cat = {(s['r'], s['id']): s for s in D['sets']}
add = {(s['r'], s['id']): s for s in N['sets']}
SP, TY = D['sp'], D['types']
nz = lambda s: re.sub(r'[^a-z0-9♀♂]', '', unicodedata.normalize('NFD', s.lower()).replace('̀', ''))
SPN = sorted(((nz(x), i + 1) for i, x in enumerate(SP['en'])), key=lambda x: -len(x[0]))


def dex(en):
    """espèces nommées dans le nom anglais"""
    a, o = nz(en), []
    for n, i in SPN:
        if n and n in a:
            o.append(i); a = a.replace(n, '|')
    return sorted(o)[:4]


def nos(s):
    return {c[0] for q in (cat.get((s['r'], s['id'])), s) if q for c in q['c']}


def signatures(c):
    v, o = c.get('variants_detailed') or [], []
    for jumbo in (False, True):
        for x in v:
            if (str(x.get('size') or '').lower() == 'jumbo') != jumbo:
                continue
            st = '+'.join('1st-edition' if re.fullmatch('1st edition', t, re.I) else t for t in x.get('stamp') or [])
            g = '|'.join([str(x.get('type') or 'normal').lower(), x.get('subtype') or '', st, x.get('foil') or ''] + (['jumbo'] if jumbo else []))
            if g not in o:
                o.append(g)
    if not o:
        w = c.get('variants') or {}
        o = [t + '|||' for t in ('normal', 'reverse', 'holo') if w.get(t)] or ['normal|||']
    return o


def carte_w(sid, no, fr, en):
    u = urllib.parse.quote(f'{sid}-{no}'); c = (lire(f'{TD}/en/cards/{u}') if en else None) or lire(f'{TD}/fr/cards/{u}')
    if not c:
        return None
    tp = 0
    for x in c.get('variants_detailed') or []:
        t = (x.get('thirdParty') or {}).get('tcgplayer')
        if isinstance(t, int) and (not tp or not (x.get('stamp') or x.get('foil'))):
            tp = t
            if not (x.get('stamp') or x.get('foil')):
                break
    k = {'Pokemon': 0, 'Pokémon': 0, 'Trainer': 1, 'Dresseur': 1}.get(c.get('category'), 2)
    ty = (c.get('types') or [''])[0]
    return [no, fr or '', 0 if en == fr else en or 0, c.get('rarity') if en else '', k, (c.get('dexId') or dex(en or '')) if k == 0 else 0, c.get('hp') or 0, TY.index(ty) if ty in TY else -1, c.get('illustrator') or '', signatures(c), 0, tp]


def occident():
    L = {}
    for l in ('fr', 'en'):
        for s in lire(f'{TD}/{l}/sets') or []:
            L.setdefault(s['id'], {})[l] = s
    if len(L) < 150:
        raise SystemExit('liste TCGdex incomplète')
    for sid, x in L.items():
        k = ('w', sid); s = add.get(k); q = cat.get(k)
        if neuf:
            if not q:
                kw.add(sid)
            continue
        if sid in kw or q and q['d'] < RECENT or s and s['d'] < RECENT:
            continue
        have = nos(s or q) if s or q else set()
        if max(v['cardCount']['total'] for v in x.values()) <= len(have) and (s or q):
            continue
        f, e = [lire(f'{TD}/{l}/sets/{urllib.parse.quote(sid)}') if l in x else None for l in ('fr', 'en')]; r = f or e
        if not r:
            continue
        if (r.get('serie') or {}).get('id') == 'tcgp':
            kw.add(sid); continue
        nf, ne = [{c['localId']: c['name'] for c in (y or {}).get('cards') or []} for y in (f, e)]
        man = [n for n in dict.fromkeys([*nf, *ne]) if n not in have]
        if not man:
            continue
        if not s:
            s = {'r': 'w', 'id': sid, 'n': [(f or {}).get('name') or '', (e or {}).get('name') or ''], 's': r['serie']['id'], 'sn': [((y or {}).get('serie') or {}).get('name') or '' for y in (f, e)], 'o': r['cardCount'].get('official') or 0, 'd': r.get('releaseDate') or JOUR, 'a': (r.get('abbreviation') or {}).get('official') or '', 'c': []}
        for n in man:
            if RESTE[0] <= 0:
                break
            RESTE[0] -= 1
            c = carte_w(sid, n, nf.get(n), ne.get(n))
            if c:
                s['c'].append(c)
        if s['c']:
            add[k] = s; print('Occident', sid, s['n'], '+', len(man))


MOTIF = [(r'Master Ball', 'reverse|||masterball'), (r'Pok[eé] ?Ball', 'reverse|||pokeball'), (r'Energy Symbol', 'reverse|||energy'), (r'Love Ball', 'reverse|||loveball'), (r'Friend Ball', 'reverse|||friendball'), (r'Quick Ball', 'reverse|||quickball'), (r'Dusk Ball', 'reverse|||duskball'), (r'Team Rocket Pattern', 'reverse|||team-rocket'), (r'Mirror|Reverse', 'reverse|||')]
RAR = {'Art Rare': 'Illustration rare', 'Special Art Rare': 'Special illustration rare', 'Super Rare': 'Ultra Rare', 'Double Rare': 'Double rare', 'Illustration Rare': 'Illustration rare', 'Special Illustration Rare': 'Special illustration rare', 'Hyper Rare': 'Hyper rare', 'Shiny Rare': 'Shiny rare', 'Promo': 'Promo', 'ACE SPEC Rare': 'ACE SPEC Rare', 'Mega Ultra Rare': 'Mega Hyper Rare'}


def nom_j(en, dx, l):
    b = SP[l][dx[0] - 1]; z = re.search(r'^Mega .* ([XYZ])(?: ex)?$', en); b += (z[1] if l == 'ja' else ' ' + z[1]) if z else ''; m = re.search(r'\b(ex|EX|GX|VMAX|VSTAR|V|BREAK)$', en); mg = re.match(r'Mega ', en)
    if l == 'ja':
        return ('メガ' if mg else '') + b + (m[1] if m else '')
    return ('Méga-' if mg else '') + b + ((('-' if m[1] == 'ex' else ' ') + m[1]) if m else '')


def japon():
    G = (lire(f'{TC}/tcgplayer/85/groups') or {}).get('results') or []
    if len(G) < 300:
        raise SystemExit('liste TCGCSV incomplète')
    par = {s.get('g'): s for s in add.values() if s.get('g')}
    for g in G:
        gid = g['groupId']; s = par.get(gid)
        if neuf:
            kj.add(gid); continue
        if gid in kj or s and s['d'] < RECENT:
            continue
        a = (g.get('abbreviation') or '').strip()
        if not s and re.fullmatch(r'[A-Za-z0-9.-]{1,10}', a) and ('j', a) in cat:
            kj.add(gid); continue
        P = {}
        for p in (lire(f'{TC}/tcgplayer/85/{gid}/products', .25) or {}).get('results') or []:
            x = {e['name']: e['value'] for e in p.get('extendedData') or []}
            if x.get('Number'):
                P.setdefault(x['Number'].split('/')[0].strip(), []).append((p['productId'], p['name'], x))
        if len(P) < 10:
            continue
        sid = s['id'] if s else a if re.fullmatch(r'[A-Za-z0-9.-]{1,10}', a) and ('j', a) not in add else f'T{gid}'
        nm = re.sub(r'^[A-Z0-9a-z-]+: ', '', g['name'])
        if not s:
            m = re.match(r'(SV|SM|XY|BW|S|M)\d', sid); low = nm.lower()
            s = {'r': 'j', 'id': sid, 'x': 1, 'g': gid, 'n': ['', nm], 's': m[1] if m else 'M', 'sn': ['', ''], 'o': 0, 'd': (g.get('publishedOn') or JOUR)[:10], 'a': '', 'ct': 'promo' if 'promo' in low else 'kit' if re.search(r'deck|starter|box|beginning', low) else 'ext', 'c': []}
        have = {c[0] for c in s['c']}; n0 = len(have)
        for no, L in P.items():
            par0 = [q for q in L if not re.search(r'[(\[]', re.sub(r'\([^)]*\d+[^)]*\)', '', q[1]))] or L[:1]
            pid, en, x = par0[0]; en = re.sub(r'\s+-\s+[\w-]+/[\w-]+.*$', '', re.sub(r'\s*[(\[].*$', '', en)).strip()
            t = str(x.get('Number')).split('/'); o = int(t[1]) if len(t) > 1 and t[1].isdigit() else 0; s['o'] = max(s['o'], o)
            li = [[pid, '']]
            for q in L:
                if q[0] != pid:
                    v = next((v for r, v in MOTIF if re.search(r, ' '.join(re.findall(r'[(\[]([^)\]]*)', q[1])))), None)
                    if v:
                        li.append([q[0], v])
            N['l'][f'{sid}-{no}'] = li
            if no in have:
                continue
            ty = x.get('Card Type') or ''; hp = int(x['HP']) if str(x.get('HP') or '').isdigit() else 0; pk = hp > 0; dx = dex(en) if pk else []
            r = RAR.get(x.get('Rarity') or '', x.get('Rarity') or 'None'); holo = not re.fullmatch(r'Common|Uncommon|None|Rare|Promo', r)
            s['c'].append([no, nom_j(en, dx, 'ja') if len(dx) == 1 else en, 0, r, 0 if pk else 2 if 'Energy' in ty else 1, dx or 0, hp, TY.index(ty) if ty in TY else -1, '', ['holo|||' if holo else 'normal|||'] + sorted({v for _, v in li[1:]}), 0, pid, 0, nom_j(en, dx, 'fr') if len(dx) == 1 else ''])
        if len(s['c']) > n0:
            s['c'].sort(key=lambda c: (int(re.sub(r'\D', '', c[0]) or 0), c[0])); add[('j', sid)] = s; print('Japon', sid, nm, '+', len(s['c']) - n0)


occident(); japon()
avant = json.dumps(N, sort_keys=True) if N.get('v') else ''
N['sets'] = sorted(add.values(), key=lambda s: (s['r'] != 'w', s['d']))
if json.dumps(N, sort_keys=True) != avant or not N.get('v'):
    N['v'] = JOUR
    json.dump(N, open(SORTIE, 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump({'w': sorted(kw), 'j': sorted(kj)}, open(CONNUS, 'w'), separators=(',', ':'))
print('Première mise en route, rien à ajouter' if neuf else f"{len(N['sets'])} séries en plus du catalogue")
