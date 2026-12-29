# 科技 360 · Tech 360

24 everyday technologies for children (EN / 中文 / both): 3D model with x-ray, take-apart and flow,
a guided tour, a "to you" journey, facts and quizzes. Built 29 Dec 2026.

- The files at the root are the installable phone app; `index.html` holds everything. GitHub Pages: branch main, folder root.
- `data/`: one file per group of topics (parts, flows, tour, journey, facts, quiz).
- `src/`: engine (`stage.js`), shapes and journey models (`kit.js`), pages (`app.js`), more-topic ideas (`ideas.js`).

Build: `npm i three@0.169.0 esbuild@0.24.0`, set `NODE_MODULES`, then `python3 -I tools/build.py` (needs Pillow).
Test: `node test/run.js` (needs playwright, @sparticuz/chromium).

Not checked: text written from general knowledge, not fact-checked line by line; models are simplified
illustrations; tried only in a headless browser, not on a real phone; read-aloud (speech) untested.
