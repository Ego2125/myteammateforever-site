"""Prix du jour des cartes japonaises de Reliure.
Source : TCGCSV (https://tcgcsv.com), relevé quotidien de TCGplayer. Un passage par jour, requêtes espacées.
Usage : prix-tcgcsv.py liens-jp.json reliure/prix-jp.json"""
import json, os, sys, time, urllib.request

liens, sortie = sys.argv[1:3]
BASE = os.environ.get('TCGCSV', 'https://tcgcsv.com')
VER = {'Normal': 'normal|||', 'Holofoil': 'holo|||', 'Reverse Holofoil': 'reverse|||', 'Unlimited': 'normal|||', 'Unlimited Holofoil': 'holo|||',
       '1st Edition': 'normal||1st-edition|', '1st Edition Holofoil': 'holo||1st-edition|'}


def lire(chemin, essais=3):
    for n in range(essais):
        try:
            r = urllib.request.Request(BASE + chemin, headers={'User-Agent': 'Bindex/2.6 (+https://myteammateforever.com)'})
            with urllib.request.urlopen(r, timeout=40) as f:
                return f.read().decode()
        except Exception as e:
            if n == essais - 1:
                raise
            time.sleep(5 * (n + 1))


vieux = json.load(open(sortie)) if os.path.exists(sortie) else {'v': '', 'p': {}}
date = lire('/last-updated.txt').strip()[:10]
if date <= vieux['v'] and os.environ.get('FORCE') != 'true':
    sys.exit(print('Déjà à jour :', vieux['v']))

groupes = json.loads(lire('/tcgplayer/85/groups'))['results']
prix, bas, rates = {}, {}, 0
for g in groupes:
    time.sleep(.2)
    try:
        for x in json.loads(lire(f"/tcgplayer/85/{g['groupId']}/prices"))['results']:
            if x.get('marketPrice'):
                prix.setdefault(x['productId'], {})[x['subTypeName']] = round(x['marketPrice'] * 100)
            elif x.get('lowPrice'):
                bas[x['productId']] = min(bas.get(x['productId'], 1e12), round(x['lowPrice'] * 100))
    except Exception as e:
        rates += 1
        print('Série ratée', g['groupId'], e)
if rates > len(groupes) * .05:
    sys.exit(f'Trop de séries ratées : {rates}/{len(groupes)}, anciens prix conservés')

# relevé brut, réutilisé par scelles.py pour ne pas redemander les mêmes pages
if len(sys.argv) > 3:
    json.dump({'m': {p: max(o.values()) for p, o in prix.items()}, 'b': bas}, open(sys.argv[3], 'w'))

# liens des séries ajoutées automatiquement
L0 = json.load(open(liens))
plus = os.path.join(os.path.dirname(sortie), 'nouveautes.json')
if os.path.exists(plus):
    L0 = {**json.load(open(plus)).get('l', {}), **L0}
S, R, B = [], {}, {}
for carte, produits in L0.items():
    o = {}
    for pid, version in produits:
        for t, c in prix.get(pid, {}).items():
            if t in VER and c > 0:
                o.setdefault(version or VER[t], c)
    if o:
        L = R[carte] = []
        for v, c in o.items():
            if v not in S:
                S.append(v)
            L += [S.index(v), c]
    else:  # jamais vendue récemment : prix demandé le plus bas, montré à part
        b = [bas[p] for p, v in produits if not v and p in bas]
        if b:
            B[carte] = min(b)
if len(R) < max(12000, .8 * len(vieux['p'])):
    sys.exit(f'Trop peu de prix : {len(R)}, anciens prix conservés')
json.dump({'v': date, 's': S, 'p': R, 'b': B}, open(sortie, 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(R), 'cartes cotées,', len(B), 'avec un prix demandé, prix du', date)
