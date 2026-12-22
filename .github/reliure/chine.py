#!/usr/bin/env python3
"""Catalogue de Chine continentale (chinois simplifié) pour Bindex : cartes et produits.
Usage : chine.py cartes.json sortie.json [dossier de cache]
Sources : github.com/Mim0sa/ptcgcn-data (cartes, produits, images) et github.com/zsjy947/PTCG-card-data (noms anglais)."""
import json, re, sys, collections, urllib.request, os
R = 'https://raw.githubusercontent.com/'; A = R + 'Mim0sa/ptcgcn-data/main/cards/'; N = R + 'zsjy947/PTCG-card-data/HEAD/data/'
cache = sys.argv[3] if len(sys.argv) > 3 else ''
def lire(u):
    f = cache and os.path.join(cache, re.sub(r'\W+', '_', u)[-90:])
    if f and os.path.exists(f): return json.load(open(f))
    for i in range(3):
        try: b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Bindex (collection perso)'}), timeout=120).read(); break
        except Exception:
            if i == 2: raise
    if f: open(f, 'wb').write(b)
    return json.loads(b)
D = json.load(open(sys.argv[1])); C = lire(A + 'cards.json'); PR = lire(A + 'commodities.json')['products']
nz = lambda x: re.sub(r'[\s\-’\'‘`.]+', '', (x or '').lower().replace('é', 'e'))
# ---- noms : chinois -> anglais -> français
EF = {}
for s in D['sets']:
    if s['r'] == 'w':
        for c in s['c']:
            e = c[1] if c[2] == 0 else c[2]
            if c[1] and e: EF.setdefault(nz(e), collections.Counter())[c[1]] += 1
EF = {k: v.most_common(1)[0][0] for k, v in EF.items()}
ZE = {}
for s in lire(N + 'sets_index.json'):
    try: L = lire(N + f"cards/{s['id']}.json")
    except Exception: continue
    for c in L:
        if c.get('nameEn'): ZE.setdefault(c['cardName'], collections.Counter())[c['nameEn']] += 1
ZE = {k: v.most_common(1)[0][0] for k, v in ZE.items()}
SP = D['sp']['fr']; ESP = collections.defaultdict(collections.Counter)
dexd = lambda c: [int(c['yorenCode'][1:])] if re.fullmatch(r'P\d+', c.get('yorenCode') or '') and 0 < int(c['yorenCode'][1:]) <= len(SP) else []
for c in C:
    if dexd(c) and c['cardType'] == '1' and re.fullmatch(r'[\u4e00-\u9fff·:：]+', c['cardName']) and '的' not in c['cardName']: ESP[c['cardName']][dexd(c)[0]] += 1
ESP = {k: v.most_common(1)[0][0] for k, v in ESP.items()}; ESPL = sorted(ESP, key=len, reverse=True)
def dexn(c):
    d = dexd(c); n = c['cardName']
    if '&' in n: d = [ESP[x] for x in re.sub(r'(GX|EX|ex|V)$', '', n).split('&') if x in ESP] or d
    if not d and c['cardType'] == '1':
        b = re.sub(r'(VMAX|VSTAR|V-UNION|GX|EX|ex|V)$', '', n).strip(); b = re.split(r'[ 的]', re.sub(r'（.*', '', b))[-1]
        if b in ESP: d = [ESP[b]]
    return d
MAIN = {'小霞': 'd’Ondine', '小刚': 'de Pierre', '马志士': 'de Major Bob', '莉莉艾': 'de Lilie', '玛俐': 'de Rosemary', 'N': 'de N', '竹兰': 'de Cynthia', '火箭队': 'de la Team Rocket', '阿响': 'de Luth', '大吾': 'de Pierre Rochard', '奇树': 'de Mashynn', '赫普': 'de Nabil'}
MANU = {'古老的秘密琥珀': 'Vieil Ambre antique', '古老的贝壳化石': 'Fossile Nautile antique', '古老的甲壳化石': 'Fossile Dôme antique', '神奥的伙伴': 'Compagnons de Sinnoh', '伽勒尔的伙伴': 'Compagnons de Galar', '洗翠的伙伴': 'Compagnons de Hisui', '阿罗拉的伙伴': 'Compagnons d’Alola', '胜利勋章': 'Médaille de la Victoire', '胜利之证': 'Preuve de la Victoire', '胜利之印': 'Sceau de la Victoire', '邪恶仙子伊布V': 'Nymphali Obscur V', '阿罗拉 隆隆岩GX': 'Grolem d’Alola GX', '伽勒尔 踏冰人偶V': 'M. Glaquette de Galar V'}
def nomfr(c):
    n = c['cardName'].strip(); f = MANU.get(n) or EF.get(nz(ZE.get(n)))
    if f: return f
    d = dexn(c); m = re.search(r'(VMAX|VSTAR|V-UNION|GX|EX|ex|V|LV\.X)$', n); m = ' ' + m[1] if m else ''
    if '&' in n and len(d) > 1: return ' et '.join(SP[x - 1] for x in d) + m
    p = n.split('的')[0]
    if d and c['cardType'] == '1': return SP[d[0] - 1] + m + (' ' + MAIN[p] if '的' in n and p in MAIN else '')
    return ZE.get(n, '')
# ---- noms des séries et des produits
TY = ['Plante', 'Feu', 'Eau', 'Électrique', 'Psy', 'Combat', 'Obscurité', 'Métal']
NS = {'CSM1a': 'Storming Emergence A', 'CSM1b': 'Storming Emergence B', 'CSM1c': 'Storming Emergence C', 'CSM1.5': 'Battle Elite', 'CSM2a': 'Shining Synergy A', 'CSM2b': 'Shining Synergy B', 'CSM2c': 'Shining Synergy C', 'CSM2.5': 'Striking Competition', 'CS1a': 'Dynamax Clash A', 'CS1b': 'Dynamax Clash B', 'CS1.5': 'Dynamax Tactics', 'CS2a': 'Vivid Portrayals A', 'CS2b': 'Vivid Portrayals B', 'CS2.5': 'Brilliant Counterattack', 'CS3a': 'Primordial Arts A', 'CS3b': 'Primordial Arts B', 'CS3.5': 'Scorching Skies', 'CS4a': 'Nine Colors Gathering A', 'CS4b': 'Nine Colors Gathering B', 'CS4.5': 'Final Flame Dance', 'CS5a': 'Brave Stars A', 'CS5b': 'Brave Stars B', 'CS5.5': 'Shadow of Glory', 'CS6a': 'Shadow of the Blue Sea A', 'CS6b': 'Shadow of the Blue Sea B', 'CS6.5': 'Victory Star Guide', 'CSV1': 'Eternal Beginnings', 'CSV2': 'Miracle Journey', 'CSV3': 'Fearless Terastal', 'CSV4': 'Reward Round', 'CSV5': 'Dark Crystal Blaze', 'CSV6': 'Paradox Veil', 'CSV7': 'Blade Awakened', 'CSV8': 'Bright Fantasy', 'CSV9': 'Stellar Crystal', 'CSV9.5': 'Terastal Gathering', 'CSV10': 'Glory of Team Rocket', 'CSV10.5': 'Black Thunder Torrent', 'CSV10.6': 'White Flame Surge', '30th': '30e Anniversaire', '151': 'Collect 151'}
NC = {'151C1': 'Collect 151 : Voyage', '151C2': 'Collect 151 : Espoir', '151C3': 'Collect 151 : Surprise', '151C4': 'Collect 151 : Rassemblement', '30thDC': 'Decks de luxe 30e Anniversaire', 'CS5DC': 'Decks de démarrage V Brave Stars', 'CS4DaC': 'Start Deck 100', 'CS3DC': 'Decks de démarrage V Primordial Arts', 'CS1DC': 'Decks de démarrage V Dynamax Clash', 'CSM2DC': 'Decks de démarrage GX Shining Synergy', 'CSM1DC': 'Decks de démarrage GX Storming Emergence',
 'CSVM1aC': 'Deck Stratégie de Maître Dracaufeu-ex', 'CSVM1bC': 'Deck Stratégie de Maître Gardevoir-ex', 'CSVM1cC': 'Deck Stratégie de Maître Miraidon-ex', 'CSVM2aC': 'Deck Stratégie de Maître Ire-Foudre-ex', 'CSVM2bC': 'Deck Stratégie de Maître Lanssorien-ex', 'CSVM2cC': 'Deck Stratégie de Maître Gromago-ex',
 'CCJYPIKAex': 'Coffret Pikachu-ex Éclat de cristal', 'PROMOENG': 'Ensemble Énergies Noir et Blanc', 'CSV10.6Coin': 'Coffret pièces White Flame Surge', 'CSV10.5Coin': 'Coffret pièces Black Thunder Torrent', '30thC_Pikachu': 'Coffret souvenir 30e Anniversaire', '30thSCZSLH': 'Coffret présentoir Mentali-ex et Noctali-ex 30e Anniversaire', '30thKPZSTTZ1': 'Présentoir Amphinobi-ex 30e Anniversaire', '30thKPZSTTZ2': 'Présentoir Nymphali-ex 30e Anniversaire',
 '30th-P-01': 'Premiers partenaires 30e Anniversaire Vol. 1', '30th-P-02': 'Premiers partenaires 30e Anniversaire Vol. 2', '30th-P-03': 'Premiers partenaires 30e Anniversaire Vol. 3', 'PROMO_Lisia': 'Coffret Atalante', '151PROMOf': 'Coffret figurines Collect 151', '151PROMOf2': 'Coffret figurines Milieu aquatique', '151PROMOf3': 'Coffret figurines Évoli et ses évolutions', 'PROMOR': 'Coffret Ambitions de la Team Rocket', 'PROMO_26HL': 'Tournoi avancé, été 2026', 'CSV9.5C_Coin': 'Coffret pièces Évoli et ses évolutions', 'PROMOEEVEE': 'Coffret Évoli et ses évolutions', 'CSVNC': 'Pack à thème Septentria (5 cartes)', 'promosvPaldea': 'Coffrets Dresseurs de Paldea', 'PROMOCBB01': 'Coffret badges Gem Pack', 'CSVSC': 'Académie de Combat', 'PROMOSV08': 'Coffret peluche et présentoir Frotte-Frimousse', 'PROMOSV07': 'Pack spécial Arène Passé et Futur', 'CSVL2C': 'Pack à thème Voyage', 'CSVL1C': 'Pack à thème Départ', 'PROMOSV151m1': 'Coffret Premiers partenaires 151 Bulbizarre', 'PROMOSV151m2': 'Coffret Premiers partenaires 151 Salamèche', 'PROMOSV151m3': 'Coffret Premiers partenaires 151 Carapuce',
 'CSVE1C1': 'Battle Party Rêve partagé 1', 'CSVE1C2': 'Battle Party Rêve partagé 2', 'CSVE2C1': 'Battle Party Rêve éclatant 1', 'CSVE2C2': 'Battle Party Rêve éclatant 2', 'CSVE1pC': 'Pack récompense Rêve partagé 1', 'CSVE1pC2': 'Pack récompense Rêve partagé 2', 'CSVE2pC': 'Pack récompense Rêve éclatant 1', 'CSVE2pC2': 'Pack récompense Rêve éclatant 2', 'PROMOSV05': 'Coffret présentoir Premiers partenaires 151', 'PROMOSV04': 'Coffret deck box en métal',
 'CSXC': 'Coffret Deck avancé Giratina VSTAR', 'CS0LC': 'Coffret présentoir Pikachu et Évoli', 'CSYC': 'Coffret Poké Ball / Niveau Ball Illustrations', 'PROMO25': 'Coffret Réunion des partenaires', 'CSZC': 'Coffret Métamorph', 'CSUC': 'Coffret présentoir Pokémon', 'CS6.1C': 'Pack à thème Énergies radieuses 3', 'PROMO20': 'Coffret Combat, vie de Hisui', 'CS5.1C': 'Pack à thème Énergies radieuses 2', 'CSOC': 'Coffret Deck avancé Fusion', 'CSJC': 'Coffret Poké Ball / Hyper Ball Illustrations', 'PROMO18': 'Coffret classeur et protège-cartes Palkia', 'PROMO17': 'Coffret classeur et protège-cartes Dialga', 'PROMO16': 'Coffret Dialga et Palkia', 'CSMC': 'Coffret présentoirs à cartes', 'CSNC': 'Coffret Deck Brave Stars',
 'CS4.1C2': 'Coffret classeur Énergies radieuses', 'CSIC': 'Coffret collection Dresseurs', 'CSHC': 'Coffret Évoli avancé Voltali', 'CSHC1': 'Coffret Évoli avancé Pyroli', 'CSHC2': 'Coffret Évoli avancé Aquali', 'CS4.1C': 'Coffret Énergies radieuses Éthernatos', 'CS4.1C-1': 'Coffret Énergies radieuses Zamazenta', 'CS4.1C-2': 'Coffret Énergies radieuses Zacian', 'CS4.1C-3': 'Coffret Énergies radieuses Pikachu', 'CSGC': 'Coffret présentoir de cartes', 'CSEC': 'Coffret V-UNION Mewtwo', 'CSEC1': 'Coffret V-UNION Amphinobi', 'CSEC2': 'Coffret V-UNION Zacian', 'CSEC4': 'Coffret V-UNION Morpeko', 'PROMO12': 'Coffret V-UNION Pikachu', 'CSDC': 'Coffret Poké Ball / Super Ball Pikachu', 'CS2.1C': 'Pack à thème Astuces de Miaouss', 'CS2DaC': 'Coffret Famille', 'CSBC': 'Coffret Deck Primordial Arts A', 'CSCC': 'Coffret Deck Primordial Arts B', 'PROMO11': 'Coffret exclusif 1er anniversaire', 'PROMO10': 'Coffret 1er anniversaire', 'CSM2.1C': 'Coffrets Énergies dorées', 'PROMO7': 'Coffret collection Dracaufeu VMAX', 'PROMO8': 'Coffret combat Dracaufeu VMAX', 'PROMO5': 'Coffret Détermination de Rosemary', 'CSAC': 'Coffret Deck Dynamax Clash', 'CSMAC': 'Coffret Deck Arceus, Dialga et Palkia GX', 'CSMJC': 'Coffret Poké Ball Pokémon brillants', 'CSMYC': 'Coffret Évoli GX', 'CSMLC': 'Coffret Soutien de Lilie',
 'PROMOSV02': 'Tournoi Masters de Canton 2025', 'PROMOSVML02': 'Tournoi Masters de Hangzhou 2025', 'PROMOSVML03': 'Tournoi Masters de Pékin 2025', 'PROMOSVML04': 'Tournoi Masters de Shenzhen 2025', 'CSFC1': 'Coffret Retour des Dragons Rayquaza', 'CSFC2': 'Coffret Retour des Dragons Ultra-Necrozma', 'CSFC3': 'Coffret Retour des Dragons avancé, glace', 'CSFC4': 'Coffret Retour des Dragons avancé, lumière', 'CSFC5': 'Coffret Retour des Dragons Noadkoko d’Alola', 'CSFC6': 'Coffret Retour des Dragons Duralugon', 'CSFC7': 'Coffret Retour des Dragons Dracolosse', 'CSFC8': 'Coffret Retour des Dragons Latias et Latios', 'CSFC9': 'Coffret Retour des Dragons Kyurem Blanc', 'CSFC10': 'Coffret Retour des Dragons Muplodocus'}
HS = {'1': 'Pikachu, Mélofée, Tortipouss, Mordudor', '2': 'Lucario, Amphinobi, Zamazenta, Dogrino', '3': 'Altaria, Latios, Simiabraz, Famignol', '4': 'Archéduc, Melmetal, Koraidon, Miraidon', '5': 'Dracolosse, Mewtwo, Chamallot, Poltchageist', '6': 'Pokémon de Dresseurs'}
def nomp(k, zh=''):
    if k in NC: return NC[k]
    m = re.fullmatch(r'CBB(\d+)C', k)
    if m: return f'Gem Pack Vol. {m[1]}'
    if k.endswith('C') and k[:-1] in NS: return NS[k[:-1]]
    m = re.fullmatch(r'CSVH(\d+)([ape]?)C', k)
    if m: return {'': f'Happy Set {m[1]}', 'a': f'Happy Set {m[1]}, pack d’amélioration', 'p': f'Happy Set {m[1]}, pack récompense', 'e': f'Happy Set {m[1]}, booster'}[m[2]]
    m = re.fullmatch(r'CSMP([a-q])C', k)
    if m: i = 'abcdefghijklmnopq'.index(m[1]); return 'Battle Party, pack récompense' if i == 8 else f'Battle Party {TY[i]}' if i < 8 else f'Battle Party {TY[i - 9]}, pack d’amélioration'
    for p, t in (('MISSION', 'Pack récompense de mission'), ('PROMOGIFT', 'Pack récompense d’événement'), ('PROMOSVEVENT', 'Pack spécial d’événement')):
        m = re.fullmatch(p + r'0*(\d+)', k)
        if m: return f'{t} {m[1]}'
    return zh.strip()
SER = {'1': ('Chine : Soleil et Lune', 'SM'), '2': ('Chine : Épée et Bouclier', 'S'), '3': ('Chine : Écarlate et Violet', 'SV'), '99': ('Chine : 30e Anniversaire', 'SV')}
PROD = {q['commodityCode']: q for p in PR for q in p['commodities'] if q.get('commodityCode')}
# ---- cartes
T = {k: [] for k in ('rar', 'ill', 'sig', 'noms')}; IX = {k: {} for k in T}
def ix(t, x):
    if x not in IX[t]: IX[t][x] = len(T[t]); T[t].append(x)
    return IX[t][x]
RA = {'C': 'Common', 'U': 'Uncommon', 'R': 'Rare', 'RR': 'Double rare', 'RRR': 'Triple Rare', 'SR': 'Ultra Rare', 'AR': 'Illustration rare', 'SAR': 'Special illustration rare', 'UR': 'Hyper rare', 'HR': 'Hyper rare', 'S': 'Shiny rare', 'SSR': 'Shiny Ultra Rare', 'ACE': 'ACE SPEC Rare', 'K': 'Radiant Rare', 'A': 'Amazing Rare', 'CHR': 'Character Rare', 'CSR': 'Character Super Rare', 'FUR': 'Futuristic Rare', 'BWR': 'Black White Rare', '无标记': 'None', '': 'None'}
AT = {'1': 6, '2': 5, '3': 10, '4': 7, '5': 9, '6': 4, '7': 1, '8': 8, '9': 3, '10': 2, '11': 0}
PRO = {'SM-P': ('CN-SM-P', 'Promos Soleil et Lune', '1', '2022-10-28'), 'S-P': ('CN-S-P', 'Promos Épée et Bouclier', '2', '2023-05-19'), 'SV-P': ('CN-SV-P', 'Promos Écarlate et Violet', '3', '2025-01-17'), '30th-P': ('30TH-P', 'Promos 30e Anniversaire', '99', '2026-03-20'), 'M-P': ('CN-M-P', 'Promos Méga-Évolution', '3', '2026-12-04')}
S = {}; LIENS = collections.defaultdict(set)
for c in C:
    k = c['commodityCode']; k = '151C' if re.match(r'151C\d', k) else k; n = c['collectionNumber'].strip(); m = re.search(r'(?:^|/)([0-9A-Z]+th(?:-P)?|[A-Z0-9]{1,2}-P)$', n)
    if m: suf = m[1] if m[1] in PRO else '30th-P' if '30th' in m[1] else 'SV-P'; LIENS[suf].add(k); k = suf
    S.setdefault(k, collections.OrderedDict()).setdefault((n, c['cardName']), []).append(c)
sets = []
def cle(n): return [(0, int(x)) if x.isdigit() else (1, x) for x in re.findall(r'\d+|\D+', n)]
for k, G in S.items():
    p = PROD.get(k); pro = PRO.get(k); vus = set(); L = []; tot = collections.Counter(); gem = k.startswith('CBB')
    for (n, zh), V in G.items():
        V.sort(key=lambda c: c['id']); c = V[0]; a = n.split('/'); no = n if gem else a[0]
        if len(a) == 2 and a[1].isdigit() and not gem: tot[int(a[1])] += 1
        if no in vus:
            i = 2
            while f'{no} {i}' in vus: i += 1
            no = f'{no} {i}'
        vus.add(no); r = (c.get('rarityText') or '').strip(); bas = r in ('C', 'U', 'R', '无标记', '')
        v = ['normal|||' if bas else 'holo|||']
        if len(V) > 1: v += ['reverse|||pokeball', 'reverse|||masterball'] if len(V) == 3 and re.match(r'CSV\d|151C$', k) else ['reverse|||']
        ty = {'1': 0, '2': 1, '3': 2}.get(c['cardType'], 1); f = nomfr(c); d = dexn(c) if ty == 0 else []
        L.append([no, zh, 0, ix('rar', RA.get(r, r)), ty, d or 0, c.get('hp') or 0, AT.get(c.get('attribute'), -1) if ty != 1 else -1, ix('ill', ', '.join(c['illustratorName'])) if c.get('illustratorName') else -1, [ix('sig', x) for x in v], 0, 0, 0, ix('noms', f) + 1 if f and f != zh else 0, c['id']])
    L.sort(key=lambda r: cle(r[0])); names = [x['commodityName'] for v in G.values() for c in v for x in c['commodityList'] if x['commodityCode'] == k]
    zh = p['name'] if p else names[0] if names else ''; g = p['goodsType'] if p else '3'; se = pro[2] if pro else p['series'] if p else '3'
    rec = re.match(r'(MISSION|PROMO|promo|CSVE\dp|CSVH\dp|CSMPi)', k); ct = 'promo' if pro or rec else 'gem' if gem else 'ext' if g == '1' else 'kit' if g == '2' or re.match(r'CSVH|CSVE|CSMP|CSVM|CSVS', k) else 'cof'
    sn, ss = SER.get(se or '3', SER['3']); sets.append({'r': 'c', 'cn': 1, 'x': 1, 'id': pro[0] if pro else k, 'n': [zh if not pro else '', pro[1] if pro else nomp(k, zh)], 's': ss, 'sn': ['Gem Pack' if gem else sn, ''], 'o': tot.most_common(1)[0][0] if tot else 0, 'd': pro[3] if pro else (p or {}).get('salesDate') or '2025', 'a': '', 'ct': ct, 'c': L})
sets.sort(key=lambda s: (s['d'], s['id']))
# ---- produits : [id, code, nom, type, date, image, nom chinois, série de l'appli]
idx = {s['id'] for s in sets}; prods = []
HOTE = 'https://pokemon-release.oss-cn-shanghai.aliyuncs.com/image/'
for p in PR:
    for q in p['commodities']:
        k = q.get('commodityCode')
        if q['goodsType'] not in '123' or not k: continue
        zh = q['name'].strip(); f = nomp(k, zh); rec = re.match(r'(MISSION|PROMOGIFT|PROMOSVEVENT|CSVE\dp|CSVH\d[ap]|CSMP[i-q]|PROMO_26)', k)
        t = 'Booster' if q['goodsType'] == '1' or re.match(r'CSVH\de', k) else 'Promo scellée' if rec or f.startswith('Pack') else 'Deck' if q['goodsType'] == '2' or re.match(r'CSVH|CSMP|CSVE|CSVM|CSVS', k) else 'Coffret'
        if t == 'Booster' and not k.startswith('CSVH'): f = 'Booster ' + f
        im = q.get('imageUrl') or p.get('imageUrl') or ''; z = k if k in idx else ''
        if re.match(r'151C\d', k): z = '151C'
        if not z or z.startswith('151C') and k != '151C' and not re.match(r'151C\d', k): z = next((PRO[x][0] for x, v in LIENS.items() if k in v), z)
        m = re.match(r'(CSVH\d)[ape]C$', k); par = [m[1] + 'C'] if m else []
        if k == '151C': f = 'Pack d’événement Collect 151'; t = 'Promo scellée'
        prods.append([q['id'], k, f, t, q.get('salesDate') or '', im.replace(HOTE, '~'), zh, [x for x in dict.fromkeys([z, *par]) if x]])
        if q['goodsType'] == '1' and k != '151C': prods.append([q['id'] + 500000, k, f.replace('Booster', 'Display', 1), 'Display', q.get('salesDate') or '', im.replace(HOTE, '~'), zh, prods[-1][7]])
prods.sort(key=lambda p: p[4], reverse=True)
if len(sets) < 100 or sum(len(s['c']) for s in sets) < 10000: sys.exit('Données incomplètes, rien n’est écrit')
json.dump({**T, 'sets': sets, 'p': prods}, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(sets), 'séries', sum(len(s['c']) for s in sets), 'cartes', len(prods), 'produits')
print('sans nom français :', [n for n in {(r[1]) for s in sets for r in s['c'] if not r[13]}][:40]); print('restés en chinois :', [p[1:3] for p in prods if re.search(r'[\u4e00-\u9fff]', p[2])], [(s['id'], s['n']) for s in sets if re.search(r'[\u4e00-\u9fff]', s['n'][1]) or not s['n'][1]])
