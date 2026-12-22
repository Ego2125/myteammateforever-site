"""Produits scellés de Bindex : catalogue et cote du jour (boosters, displays, coffrets…).
Source : TCGCSV (https://tcgcsv.com), relevé quotidien de TCGplayer, catégories 3 (anglais) et 85 (japonais).
Les listes de produits sont relues une fois par semaine, les prix une fois par jour, requêtes espacées.
Usage : scelles.py reliure/scelles.json [prix85.json]"""
import datetime, json, os, re, sys, time, urllib.request

sortie = sys.argv[1]
deja = sys.argv[2] if len(sys.argv) > 2 else ''
BASE = os.environ.get('TCGCSV', 'https://tcgcsv.com')
OUI = re.compile(r'booster|pack|box|deck|\btins?\b|blister|collection|bundle|display|\bset\b|\bkit\b|chest|calendar|stadium|toolkit|premium|binder|portfolio', re.I)
NON = re.compile(r'code card|\bcase\b|art bundle|\blot\b|empty|playmat|sleeves|deck box', re.I)
CARTE = {'Number', 'Rarity', 'HP', 'Stage', 'Card Type', 'Attack 1'}


def lire(chemin, essais=3):
    for n in range(essais):
        try:
            r = urllib.request.Request(BASE + chemin, headers={'User-Agent': 'Bindex/2.8 (+https://myteammateforever.com)'})
            with urllib.request.urlopen(r, timeout=40) as f:
                return f.read().decode()
        except Exception:
            if n == essais - 1:
                raise
            time.sleep(5 * (n + 1))


vieux = json.load(open(sortie)) if os.path.exists(sortie) else {'v': '', 'j': '', 'g': [], 'p': []}
date = lire('/last-updated.txt').strip()[:10]
if date <= vieux['v'] and os.environ.get('FORCE') != 'true':
    sys.exit(print('Déjà à jour :', vieux['v']))
tout = not vieux['j'] or (datetime.date.fromisoformat(date) - datetime.date.fromisoformat(vieux['j'])).days >= 7
connus = {g[0] for g in vieux['g']} | set(vieux.get('x', []))
G, vides, P, rates, total = {}, [], {}, 0, 0
anciens = {}
for p in vieux['p']:
    anciens.setdefault(vieux['g'][p[1]][0], []).append(p)

for cat in (3, 85):
    for g in json.loads(lire(f'/tcgplayer/{cat}/groups'))['results']:
        gid = g['groupId']
        total += 1
        try:
            if tout or gid not in connus:
                time.sleep(.2)
                L = [[p['productId'], p['name']] for p in json.loads(lire(f'/tcgplayer/{cat}/{gid}/products'))['results']
                     if OUI.search(p['name']) and not NON.search(p['name']) and p.get('imageCount', 1) and not CARTE & {x['name'] for x in p.get('extendedData', [])}]
            else:
                L = [[p[0], p[2]] for p in anciens.get(gid, [])]
        except Exception as e:
            rates += 1
            print('Série ratée', gid, e)
            L = [[p[0], p[2]] for p in anciens.get(gid, [])]
        if L:
            G[gid] = [gid, g['name'], (g.get('publishedOn') or '')[:10], cat]
            P[gid] = L
        else:
            vides.append(gid)
if rates > total * .05:
    sys.exit(f'Trop de séries ratées : {rates}/{total}, ancien fichier conservé')

prix, bas = {}, {}
ja = json.load(open(deja)) if deja and os.path.exists(deja) else None
if ja:
    prix.update({int(k): v for k, v in ja['m'].items()})
    bas.update({int(k): v for k, v in ja['b'].items()})
for gid, g in G.items():
    if g[3] == 85 and ja:
        continue
    time.sleep(.2)
    try:
        for x in json.loads(lire(f'/tcgplayer/{g[3]}/{gid}/prices'))['results']:
            if x.get('marketPrice'):
                prix[x['productId']] = round(x['marketPrice'] * 100)
            elif x.get('lowPrice'):
                bas[x['productId']] = round(x['lowPrice'] * 100)
    except Exception as e:
        print('Prix ratés', gid, e)
Gl = sorted(G.values(), key=lambda g: g[2], reverse=True)
R = [[p, i, n, prix.get(p, 0), 0 if p in prix else bas.get(p, 0)] for i, g in enumerate(Gl) for p, n in P[g[0]]]
if len(R) < .8 * len(vieux['p']):
    sys.exit(f'Trop peu de produits : {len(R)}, ancien fichier conservé')
json.dump({'v': date, 'j': date if tout else vieux['j'], 'g': Gl, 'x': vides, 'p': R}, open(sortie, 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(R), 'produits scellés dans', len(Gl), 'séries,', sum(1 for p in R if p[3]), 'cotés, prix du', date)
