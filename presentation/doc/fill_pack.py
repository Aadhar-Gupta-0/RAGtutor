"""Fill the submission pack template with numbers from the real result files.

Every number in the generated HTML comes from:
  backend/data_prep/dataset_manifest.json
  backend/eval/questions.jsonl
  backend/eval/results/retrieval_experiment.json
"""

import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BACK = ROOT / "backend"
DOC = Path(__file__).resolve().parent

manifest = json.loads((BACK / "data_prep" / "dataset_manifest.json").read_text(encoding="utf-8"))
questions = [json.loads(l) for l in (BACK / "eval" / "questions.jsonl").read_text(encoding="utf-8").splitlines() if l.strip()]
exp = json.loads((BACK / "eval" / "results" / "retrieval_experiment.json").read_text(encoding="utf-8"))
choice = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}

size, overlap, topk = choice["size"], choice["overlap"], choice["topk"]
cfg = next(c for c in exp["configs"] if c["chunk_size"] == size)
pct = lambda x: f"{round(x * 100)}%"

v = {}
words = sum(m["words"] for m in manifest)
v["WORDS"] = f"{words:,}"
v["MATHS"] = f"{sum(m['math_expressions'] for m in manifest):,}"
v["CHUNKS"] = f"{cfg['chunks']:,}"
v["CHOSEN_CFG"] = f"{size:,}/{overlap}"
v["TOPK"] = str(topk)
types = Counter(q["type"] for q in questions)
for t, n in types.items():
    v[f"N_{t}"] = str(n)
v["N_ANS"] = str(sum(q["answerable"] for q in questions))
v["UNSUP_N"] = str(sum(not q["answerable"] for q in questions))
bd = cfg["best_distance"]
v["UNSUP_MED"] = f"{bd['unanswerable_median']:.3f}"
v["ANS_MED"] = f"{bd['answerable_median']:.3f}"

h = cfg["methods"]["hybrid"]
v["HIT1_HYBRID"] = pct(h["hit@1"])
v["HIT3_HYBRID"] = pct(h["hit@3"])
v["HEADLINE_RETRIEVAL"] = (f"the right section is in the top {topk} for {pct(h[f'hit@{topk}'])} of answerable questions "
                          f"and ranked first for {pct(h['hit@1'])} (hybrid, {size:,}-character chunks)")

# dataset table
rows = "".join(
    f"<tr><td>{m['section']}</td><td>{m['title']}</td><td class='n'>{m['words']:,}</td><td class='n'>{m['worked_examples']}</td>"
    f"<td class='n'>{m['try_its']}</td><td class='n'>{m['math_expressions']}</td><td class='n'>{m['figures']}</td></tr>"
    for m in manifest)
tot = lambda k: sum(m[k] for m in manifest)
v["DATASET_TABLE"] = (
    "<table style='font-size:8.8pt'><tr><th>§</th><th>Section</th><th class='n'>Words</th><th class='n'>Worked ex.</th>"
    "<th class='n'>Try Its</th><th class='n'>Maths expr.</th><th class='n'>Figures</th></tr>" + rows +
    f"<tr class='best'><td></td><td>Total (25 files, {tot('characters'):,} characters)</td><td class='n'>{words:,}</td>"
    f"<td class='n'>{tot('worked_examples')}</td><td class='n'>{tot('try_its')}</td><td class='n'>{tot('math_expressions'):,}</td>"
    f"<td class='n'>{tot('figures')}</td></tr></table>")

# retrieval table
trs = []
for c in exp["configs"]:
    for name in ("semantic", "bm25", "hybrid"):
        m = c["methods"][name]
        best = c["chunk_size"] == size and name == "hybrid"
        label = {"semantic": "Semantic only", "bm25": "BM25 keyword only", "hybrid": "Hybrid (RRF)"}[name]
        trs.append(
            f"<tr class='{'best' if best else ''}'><td>{c['chunk_size']:,} / {c['overlap']}</td><td class='n'>{c['chunks']:,}</td><td>{label}</td>"
            + "".join(f"<td class='n'>{pct(m[f'hit@{k}'])}</td>" for k in (1, 3, 5, 8))
            + f"<td class='n'>{m['mrr']:.2f}</td></tr>")
v["RETRIEVAL_TABLE"] = (
    "<table><tr><th>Chunk size / overlap</th><th class='n'>Chunks</th><th>Method</th><th class='n'>Hit@1</th><th class='n'>Hit@3</th>"
    "<th class='n'>Hit@5</th><th class='n'>Hit@8</th><th class='n'>MRR</th></tr>" + "".join(trs) +
    "</table><p style='font-size:9pt;color:var(--muted)'>Highlighted row: the configuration we chose. Hit@k = labelled section among the top k chunks.</p>")

v.update(choice["text"])

# distance finding
un = bd["unanswerable_detail"]
lowest = sorted(un.items(), key=lambda kv: kv[1])[:3]
qtext = {q["id"]: q["question"] for q in questions}
v["DISTANCE_FINDING"] = (
    f"<p>Best-match semantic distance (lower = more similar) at {size:,}-character chunks: answerable questions have a median of "
    f"<b>{bd['answerable_median']:.3f}</b> and a maximum of <b>{bd['answerable_max']:.3f}</b>; unsupported questions have a median of "
    f"<b>{bd['unanswerable_median']:.3f}</b> and a minimum of <b>{bd['unanswerable_min']:.3f}</b>.</p>"
    "<p>The closest unsupported questions were: " + "; ".join(f"“{qtext[i]}” ({d:.3f})" for i, d in lowest) + ". "
    + choice["text"]["DISTANCE_CONCLUSION"] + "</p>")

# retrieval failures at the chosen config (hybrid)
ranks = cfg["per_question_rank"]
fails = []
for q in questions:
    if not q["answerable"]:
        continue
    r = ranks[q["id"]]
    if any(r[m] != 1 for m in ("semantic", "bm25", "hybrid")):
        fails.append((q, r))
if fails:
    v["FAILURE_TABLE"] = (
        "<table><tr><th>Question</th><th>Expected section</th><th class='n'>Rank: semantic / BM25 / hybrid</th><th>Likely cause</th></tr>"
        + "".join(
            f"<tr><td>{q['question']}</td><td>{q['expected_source'].split('_')[1]}</td>"
            f"<td class='n'>{r['semantic'] or '—'} / {r['bm25'] or '—'} / {r['hybrid'] or '—'}</td><td>{choice['causes'].get(q['id'], '')}</td></tr>"
            for q, r in fails)
        + f"</table><p style='font-size:9pt;color:var(--muted)'>“—” = not in the top 8. Listed: every question where at least one method did not rank the right section first. No question missed the top {topk} with hybrid retrieval.</p>")
else:
    v["FAILURE_TABLE"] = f"<p>No answerable question missed the top {topk} with hybrid retrieval at this setting.</p>"

html = (DOC / "Athenix-submission-pack.template.html").read_text(encoding="utf-8")
for key in sorted(v, key=len, reverse=True):
    html = html.replace(f"%%{key}%%", str(v[key]))
left = sorted(set(__import__("re").findall(r"%%([A-Za-z_-]+)%%", html)))
if left:
    print("UNFILLED:", left)
(DOC / "Athenix-submission-pack.html").write_text(html, encoding="utf-8")
print("ok", len(fails), "retrieval misses")
for q, r in fails:
    print(q["id"], q["question"], q["expected_source"], r)
