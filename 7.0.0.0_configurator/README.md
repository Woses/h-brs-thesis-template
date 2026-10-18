# Thesis Setup Studio

An offline HTML configurator for this thesis template. The entire interface is
in English. It runs without npm, an account, a cloud service, or a TeX server.

## Start locally

From the repository root (Python 3.9+):

```sh
python3 8.0.0.0_tools/configure.py
```

On Windows use `py -3` instead of `python3`. The launcher rebuilds the static
site, opens your browser, and serves it at `http://127.0.0.1:8000/`. Press Ctrl+C
to stop. Use `--port 0` for a free port or `--no-open` to print the URL only.
The server binds to the local computer and only serves the generated site.

Alternatively:

```sh
python3 8.0.0.0_tools/build_configurator.py
```

Then open `7.0.0.0_configurator/dist/index.html` directly. No server is required
for the interface, JSON import, or configuration downloads. Configuration is processed
in browser memory; the page makes no network requests to external services
and does not store settings in localStorage. Use **Save preset** to retain them.

## Configure and export

- Four colour palettes and both circle sizes; all six department choices.
- Thesis title, author, type, degree, programme, university, submission date,
  examiners, and examination board chair. Blank date exports `\today`.
- Two-sided layout and all existing optional sections, logo, and artwork.
- Latin Modern serif/sans or TeX Gyre Termes body text, 10/11/12 pt,
  single/1.15/one-and-a-half/double spacing, indented/spaced paragraphs.
- Independent 15–45 mm page margins and three starting layout presets.
- Numeric alphabetical, citation-order, abbreviated-author, or author–year
  bibliography; BibTeX with natbib. These do not imply APA/IEEE compliance.
- pdfLaTeX/LuaLaTeX/XeLaTeX and latexmk/direct helper selection.

**Download .tex file** saves `thesis-config.tex`. Replace exactly this file:

```text
1.0.0.0_config/thesis-config.tex
```

It contains the complete settings: typography, page layout, citations, cover,
section switches, thesis details, department, and the Python helper's compiler
and runner. The template applies its sections at the correct preamble stages;
no other file needs replacing for subsequent configuration changes.

**One-time migration:** if you use the earlier four-file ZIP export, update the
thesis template first. The new template includes the loader changes in
`options.tex`, `style.tex`, and `metadata.tex`, plus an updated Python helper.
Once updated, replacing `thesis-config.tex` is sufficient. `Save preset` and
`Import settings` still use JSON to resume editing in the configurator.
User text in the downloaded LaTeX file is escaped literally.

Compile with `python3 8.0.0.0_tools/build.py`. For Overleaf or TeXstudio, use
`main.tex` and select the engine in the editor. The helper reads its build
choices from `thesis-config.tex`; command-line flags override them.
Full-document cover alternative entry points explicitly override the palette
or circle size, so use `main.tex` to apply all downloaded settings.

## Preview limits

The right panel provides a live cover, an illustrative body/citation sample,
and exact generated file contents. Browser font metrics and page breaks are
approximate; the PDF remains the final reference. Text formatting affects the
body; the university mark retains its outlined Frutiger. Math fonts retain
existing settings. The degree and examiner cover fonts keep their explicit
sizes; normal-size cover text follows the selected document base size.

A TeX runtime is not included in the site, so there is no live PDF compilation.
Professor-specific requirements can be entered using the available controls;
there is no automatic institutional or style-guide certification.

## Static hosting / GitHub Pages

Online: **https://woses.github.io/latex_Thesis_AnNa/**

The repository's `.github/workflows/pages.yml` builds and checks the site on
relevant pushes to `main`, then deploys the generated `dist/` directory through
GitHub Pages. Pull requests run the build/export checks without deploying.
The workflow can also be started manually from the Actions tab. Dependencies
are Python 3.12 and Node.js 24; the website itself remains buildless HTML/JS.
Action versions are pinned to commit IDs. No separate `gh-pages` branch or
committed generated site is needed. In repository Settings → Pages, the source
must be **GitHub Actions**.

`build_configurator.py` creates a self-contained `dist/` directory and
`9.0.0.0_output/thesis-configurator-site.zip`. The ZIP contains `index.html` at
its root, all JS/CSS, default settings, and the three logo SVGs. Relative asset
paths support a GitHub Pages project subpath. No external CDN is used.

For manual hosting elsewhere, upload the **contents** of `dist/` to the site's
document root. See GitHub's
[official Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site).

The site's default settings are a snapshot of the local project at build time,
including the metadata in `thesis-config.tex`. Review those defaults before hosting.
Edits made by a visitor stay in that visitor's browser until downloaded.
After changing project defaults, rerun the site builder to refresh the snapshot.
This site also displays the H-BRS logo; academic-cover permission alone does
not establish permission to publish it on an external website.

## Verification

```sh
python3 8.0.0.0_tools/build_configurator.py
node 8.0.0.0_tools/test_configurator.cjs
python3 8.0.0.0_tools/verify_configurator_exports.py
```

Core checks cover 48 palette/size/department combinations, invalid settings,
TeX escaping, and single-configuration fixtures. Export checks compile isolated thesis copies
and check references and horizontal overflow. `--profiles review browser`
checks a review preset and applies only the actual downloaded `.tex` file
after browser QA.
`--profiles authorYear --engines lualatex xelatex` checks Unicode engines.

Optional browser QA uses installed Chromium and Python's `websocket-client`:

```sh
python3 8.0.0.0_tools/test_configurator_browser.py
```

It uses an isolated browser profile, tests controls/download/import/file views
and mobile overflow, single-file downloads, large keyboard-accessible tabs,
and absence of the header logo, and saves screenshots in `9.0.0.0_output/`. A restricted
execution sandbox may need to allow Chromium and the LuaLaTeX font cache.
