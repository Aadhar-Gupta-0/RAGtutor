# Course data

Put the course files you want the deployed tutor to know about here (PDF, DOCX, TXT, MD).

When the backend starts with `RAG_SEED_DIR=course_data`, it indexes every file in this folder. Files that are already indexed are skipped. On a host without a persistent disk, this rebuilds the index after each restart, so the tutor always knows these files.

Commit only material you are allowed to redistribute, such as OpenStax textbooks (CC BY 4.0) or your own notes. This `README.md` file itself is skipped; every other file here is indexed.
