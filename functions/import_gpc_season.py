"""Import GPC weigh-off results for one or more seasons into Firestore.

Scrapes bigpumpkins.com's GPC results table, cleans grower names the same way
preprocessor-v2.py does, matches them to existing Stats_Growers IDs so growers
aren't duplicated, and creates Stats_Pumpkins / Stats_Growers / Stats_Contests
documents. It never overwrites an existing document: pumpkin IDs that are
already taken ("{weight} {last name}") get the year appended.

Safe to re-run: entries already in Firestore (same contest, weight and place)
are skipped, even if the grower's name matched differently last time. Pass --rank to re-run the ranking functions afterwards so
ranks, grower stats and site records include the new season. Algolia search updates automatically via
the firestore-algolia-search extensions.

Usage (from the repo root):
    python3.13 -m venv .venv-gpc && .venv-gpc/bin/pip install -r functions/requirements-gpc.txt
    gcloud auth application-default login          # once
    .venv-gpc/bin/python functions/import_gpc_season.py 2027 --dry-run
    .venv-gpc/bin/python functions/import_gpc_season.py 2027 --rank
"""
import argparse
import importlib.util
import os
import subprocess
import sys
import time
import urllib.request

import pandas as pd
from bs4 import BeautifulSoup
from fuzzywuzzy import fuzz, process
from google.cloud import firestore

PROJECT = 'pumpkinpal-b60be'
RESULTS_URL = 'https://www.bigpumpkins.com/WeighoffResultsGPC.aspx?c=P&y={year}'
FUNCTIONS_URL = f'https://us-central1-{PROJECT}.cloudfunctions.net'
# Order matters: grower and site stats read the pumpkin ranks computed first.
RANKING_FUNCTIONS = [
    'calculateGlobalRankings', 'calculateCountryRankings', 'calculateStateRankings',
    'calculateLifetimeBestRank', 'calculateGrowerMetrics', 'calculateGrowerRankings',
    'calculateSiteRecords', 'calculateContestPopularityRanking', 'calculateSiteStats',
]
NAN = float('nan')

_here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(os.getcwd(), 'functions'), exist_ok=True)  # preprocessor logs to functions/
_spec = importlib.util.spec_from_file_location('pre', os.path.join(_here, 'preprocessor-v2.py'))
pre = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(pre)


def scrape(year):
    req = urllib.request.Request(RESULTS_URL.format(year=year), headers={'User-Agent': 'PumpkinPal data import'})
    soup = BeautifulSoup(urllib.request.urlopen(req, timeout=60).read(), 'html.parser')
    table = soup.find('table')
    headers = [th.text for th in table.find_all('th')]
    rows = [[td.text for td in tr.find_all('td')] for tr in table.find_all('tr')[1:]]
    df = pd.DataFrame([r for r in rows if len(r) == len(headers)], columns=headers)
    df['Year'] = year
    return df


def split_name(name):
    if 'Team' in name:
        return name.strip().title(), ''
    last, _, first = name.partition(',')
    return last.strip().title(), first.strip().title()


def text(v):
    v = (v or '').strip()
    return v if v else NAN


def number(v):
    v = (v or '').strip().replace(',', '')
    return float(v) if v else NAN


def build(db, years):
    growers = {d.id for d in db.collection('Stats_Growers').select([]).stream()}
    pumpkin_ids, by_state, already = set(), {}, set()
    for d in db.collection('Stats_Pumpkins').select(['grower', 'state', 'contest', 'weight', 'place']).stream():
        x = d.to_dict()
        pumpkin_ids.add(d.id)
        already.add((x.get('contest'), x.get('weight'), str(x.get('place')).strip()))
        if x.get('grower'):
            by_state.setdefault(x.get('state'), set()).add(x['grower'])

    df = pd.concat([scrape(y) for y in years], ignore_index=True)
    df['Processed Name'] = df['Grower Name'].apply(pre.preprocess_name).apply(pre.handle_team_names).str.title()

    # Same thresholds as preprocessor-v2: same-state > 80, any state > 90.
    cache = {}

    def canonical(name, state):
        if name in growers:
            return name
        candidates = by_state.get(state)
        if candidates:
            m = process.extractOne(name, list(candidates), scorer=fuzz.token_sort_ratio)
            if m and m[1] > 80:
                return m[0]
        m = process.extractOne(name, list(growers), scorer=fuzz.token_sort_ratio)
        return m[0] if m and m[1] > 90 else name

    df['Final Name'] = [cache.setdefault((n, s), canonical(n, s)) for n, s in zip(df['Processed Name'], df['State/Prov'])]
    new_names = sorted({n for n in df['Final Name'] if n not in growers})
    alias = {}
    for i, a in enumerate(new_names):
        if a not in alias:
            for b in new_names[i + 1:]:
                if b not in alias and fuzz.token_sort_ratio(a, b) > 90:
                    alias[b] = a
    df['Final Name'] = df['Final Name'].map(lambda n: alias.get(n, n))
    df[['Last Name', 'First Name']] = df['Final Name'].apply(lambda n: pd.Series(split_name(n)))
    df['entryType'] = df['Place'].apply(lambda x: 'dmg' if x == 'DMG' else ('exh' if x == 'EXH' else 'official'))
    df['weight'] = df['Weight (lbs)'].str.replace(',', '').astype(float)

    # GPC sometimes lists the same entry twice; keep the most complete row.
    df['_filled'] = df.apply(lambda r: sum(bool(str(v).strip()) for v in r.values), axis=1)
    df = df.sort_values('_filled', ascending=False).drop_duplicates(
        ['Year', 'GPC Site', 'Final Name', 'weight', 'Place']).sort_index()

    taken, pumpkins, new_growers, contests = set(pumpkin_ids), [], {}, {}
    for _, r in df.iterrows():
        site = r['GPC Site']
        contest = f"{str(site).replace('/', '')}_{r['Year']}"
        if (contest, float(r['weight']), r['Place'].strip()) in already:
            continue  # imported on an earlier run
        base = f"{r['weight']} {r['Last Name'] or r['Final Name']}".strip()
        pid = base if base not in taken else f"{base} {r['Year']}"
        if pid in taken:
            pid = f"{r['weight']} {r['Final Name']} {r['Year']}"
        n = 2
        while pid in taken:
            pid, n = f"{base} {r['Year']} ({n})", n + 1
        taken.add(pid)
        pumpkins.append((pid, {
            'id': pid, 'weight': float(r['weight']), 'place': r['Place'].strip(),
            'seed': text(r['Seed (Mother)']), 'pollinator': text(r['Pollinator (Father)']),
            'ott': number(r['OTT']), 'estimatedWeight': text(r['Est. Weight']),
            'grower': r['Final Name'], 'contest': contest, 'contestName': site, 'year': int(r['Year']),
            'city': text(r['City']), 'state': text(r['State/Prov']), 'country': text(r['Country']),
            'entryType': r['entryType'],
        }))
        contests[contest] = {'id': contest, 'name': site, 'year': int(r['Year'])}
        if r['Final Name'] not in growers:
            new_growers[r['Final Name']] = {'id': r['Final Name'], 'firstName': r['First Name'] or NAN,
                                            'lastName': r['Last Name']}
    return pumpkins, new_growers, contests


def create_all(db, collection, items):
    ref = db.collection(collection)
    existing = {s.id for s in db.get_all([ref.document(i) for i, _ in items]) if s.exists}
    todo = [(i, x) for i, x in items if i not in existing]
    for k in range(0, len(todo), 400):
        batch = db.batch()
        for i, x in todo[k:k + 400]:
            batch.create(ref.document(i), {**x, 'timestamp': firestore.SERVER_TIMESTAMP})
        batch.commit()
    print(f'{collection}: created {len(todo)}, skipped {len(existing)} that already existed')


def run_rankings():
    token = subprocess.check_output(['gcloud', 'auth', 'print-identity-token'], text=True).strip()
    for name in RANKING_FUNCTIONS:
        start = time.time()
        req = urllib.request.Request(f'{FUNCTIONS_URL}/{name}', headers={'Authorization': f'Bearer {token}'})
        body = urllib.request.urlopen(req, timeout=600).read().decode()[:100]
        print(f'{name} ({time.time() - start:.0f}s): {body}')


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('years', type=int, nargs='+')
    ap.add_argument('--dry-run', action='store_true', help='scrape and match, write nothing')
    ap.add_argument('--rank', action='store_true', help='run the ranking functions after importing')
    args = ap.parse_args()

    db = firestore.Client(project=PROJECT)
    pumpkins, growers, contests = build(db, args.years)
    print(f'{len(pumpkins)} pumpkins, {len(growers)} new growers, {len(contests)} contests')
    if args.dry_run:
        return
    create_all(db, 'Stats_Contests', list(contests.items()))
    create_all(db, 'Stats_Growers', list(growers.items()))
    create_all(db, 'Stats_Pumpkins', pumpkins)
    if args.rank:
        run_rankings()


if __name__ == '__main__':
    sys.exit(main())
