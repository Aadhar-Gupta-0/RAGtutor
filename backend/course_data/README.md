# Course data: the Athenix trigonometry dataset

These 25 Markdown files are the dataset the tutor answers from. Each file is one section of chapters 5–8 of **OpenStax _Precalculus 2e_**:

| Chapter | Topic area | Sections |
|---|---|---|
| 5 | Trigonometric functions | 5.0–5.4 |
| 6 | Periodic functions | 6.0–6.3 |
| 7 | Trigonometric identities and equations | 7.0–7.6 |
| 8 | Further applications of trigonometry | 8.0–8.8 |

**Source and licence.** Jay Abramson et al., *Precalculus 2e*, OpenStax, Rice University. The book is available free at openstax.org and is licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). These files are an adapted version: maths was converted from MathML to plain text, and exercise sets were removed. They are shared under the same licence for non-commercial educational use.

**How they were built.** `backend/data_prep/build_dataset.py` reads the publisher's CNXML source files rather than the PDF. The PDF draws equations as graphics, so text extracted from it loses all the maths. Per-section statistics are in `backend/data_prep/dataset_manifest.json`.

When the backend starts with `RAG_SEED_DIR=course_data`, it indexes every file in this folder except this README. The Streamlit app ships a ready-made index of these files in `backend/index/`.
