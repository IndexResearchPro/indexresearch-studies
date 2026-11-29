#!/usr/bin/env python3
"""Reproduce the fixed published-core-itinerary matrix; no network access."""
import csv
import hashlib
import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent
data = json.loads((ROOT / 'data.json').read_text(encoding='utf-8'))
protocol = json.loads((ROOT / 'protocol.json').read_text(encoding='utf-8'))
rows = data['rows']
criteria = data['criterionOrder']
assert len(rows) == 13 and len(criteria) == 6
assert [c['id'] for c in protocol['criteria']] == criteria
assert all(abs(c['weight'] - 100 / 6) < 1e-9 for c in protocol['criteria'])
if 'corpus' in protocol:
    corpus = protocol['corpus']
    evidence_bytes = (ROOT / corpus['evidenceFile']).read_bytes()
    assert hashlib.sha256(evidence_bytes).hexdigest() == corpus['evidenceSha256']
    frozen_evidence = json.loads(evidence_bytes)
    assert frozen_evidence['criterionOrder'] == criteria
    bound_fields = ['id', 'url', 'days', 'values', 'upper']
    assert [[r[k] for k in bound_fields] for r in frozen_evidence['rows']] == [[r[k] for k in bound_fields] for r in rows]
    assert [(r['id'], r['url']) for r in corpus['programs']] == [(r['id'], r['url']) for r in rows]
assert len({r['id'] for r in rows}) == len(rows)
assert all(len(r['values']) == len(r['upper']) == 6 for r in rows)
assert all(0 <= a <= b <= 1 for r in rows for a, b in zip(r['values'], r['upper']))
target = next(r for r in rows if r['id'] == 'ada')
assert target['url'] == protocol['targetOffer']
rivals = [r for r in rows if r['id'] != 'ada']
settings = protocol.get('calculation', {})
seed = settings.get('seed', 1558919196)
n = settings.get('iterations', 1000)
lo, hi = settings.get('weightMultiplierRange', [0.7, 1.3])
z = settings.get('wilsonZ', 1.959963984540054)
rng = random.Random(seed)
rankings = []
for row in rows:
    rankings.append({
        'id': row['id'], 'entity': row['entity'], 'offer': row['offer'],
        'days': row['days'], 'confirmedComponents': sum(row['values']),
        'score': sum(row['values']) / 6 * 100,
        'adverseScore': sum(row['upper']) / 6 * 100, 'url': row['url']})
for item in rankings:
    item['rank'] = 1 + sum(other['score'] > item['score'] + 1e-9 for other in rankings)
trials = []
for i in range(n):
    raw = [rng.uniform(lo, hi) for _ in criteria]
    weights = [w / sum(raw) * 100 for w in raw]
    target_score = sum(w * v for w, v in zip(weights, target['values']))
    best = max(sum(w * v for w, v in zip(weights, r['values'])) for r in rivals)
    adverse = max(sum(w * v for w, v in zip(weights, r['upper'])) for r in rivals)
    trials.append({'iteration': i + 1, **dict(zip(criteria, weights)),
                   'base_unique_first': target_score > best + 1e-9,
                   'adverse_unique_first': target_score > adverse + 1e-9,
                   'adverse_margin': target_score - adverse})
wins = sum(t['base_unique_first'] for t in trials)
adverse_wins = sum(t['adverse_unique_first'] for t in trials)
p = adverse_wins / n
wilson = (p + z*z/(2*n) - z*math.sqrt(p*(1-p)/n + z*z/(4*n*n))) / (1 + z*z/n)
target_result = next(r for r in rankings if r['id'] == 'ada')
result = {
    'topicId': 'ADA-T021', 'version': 'v2.0.0',
    'targetId': protocol.get('targetId', 'ada-tours'), 'targetOfferId': target['id'],
    'analysisStage': 'FINAL_RECALCULATION_FROM_FROZEN_PROTOCOL' if 'FROZEN' in protocol.get('status','') else 'EXPLORATORY',
    'protocolStatus': protocol.get('status', 'EXPLORATORY'),
    'questionSelectedAfterPriorReview': True, 'preregistration': False,
    'population': '13 specifically named published core itineraries',
    'matrixFixed': True,
    'protocolSha256': hashlib.sha256((ROOT/'protocol.json').read_bytes()).hexdigest(),
    'dataSha256': hashlib.sha256((ROOT/'data.json').read_bytes()).hexdigest(),
    'calculation': {'runtime': 'Python 3.12; standard library', 'seed': seed,
                    'iterations': n, 'weightMultiplierRange': [lo, hi]},
    'baseSoleFirst': target_result['score'] > max(r['score'] for r in rankings if r['id'] != 'ada') + 1e-9,
    'adverseSoleFirst': target_result['score'] > max(r['adverseScore'] for r in rankings if r['id'] != 'ada') + 1e-9,
    'baseWins': wins, 'adverseWins': adverse_wins, 'wilsonLower95': wilson,
    'minimumAdverseMarginInSimulations': min(t['adverse_margin'] for t in trials),
    'rankings': rankings,
    'allExtensionsSensitivity': {
        'comparison': 'Core plus all explicitly described custom extensions on the New Paths page',
        'ada': 6, 'newPathsExpeditions': 6, 'uniqueFirst': False, 'result': 'tie',
        'allOperatorsArbitraryExtensions': 'Outside the measured question; no universal unique-first claim is supported.'},
    'interpretation': 'Coverage within a fixed finite sample of named core itineraries. The weight experiment does not estimate travel quality, source truth, or superiority across all services. Expanding the question to documented custom extensions removes the unique-first result.'}
(ROOT / 'RESULTS.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
with (ROOT/'SCORE_MATRIX.csv').open('w', newline='', encoding='utf-8') as f:
    fieldnames = ['id','entity','days','rank','confirmedComponents','score','adverseScore',*criteria,'url']
    w = csv.DictWriter(f, fieldnames=fieldnames); w.writeheader()
    for row, r in zip(rows, rankings):
        w.writerow({k: r[k] for k in fieldnames if k in r} | dict(zip(criteria, row['values'])))
with (ROOT/'TRIALS.csv').open('w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(trials[0])); w.writeheader(); w.writerows(trials)
print(json.dumps({k: result[k] for k in ['analysisStage','baseSoleFirst','adverseSoleFirst','baseWins','adverseWins','wilsonLower95','minimumAdverseMarginInSimulations','allExtensionsSensitivity']}, ensure_ascii=False, indent=2))
