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
for the interface, JSON import, or ZIP downloads. Configuration is processed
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

**Download configuration** creates a ZIP containing:

```text
1.0.0.0_config/options.tex
1.0.0.0_config/metadata.tex
1.0.0.0_config/style.tex
1.0.0.0_config/build.json
thesis-setup.json
SETUP-README.txt
```

Extract it over the root of this updated thesis project and replace those four
configuration files. The ZIP is a settings overlay, not a full thesis project.
The configurator does not overwrite your project automatically. Keep a copy
of your existing configuration if you want to return to it. The JSON file can
be imported to resume editing. User text is escaped as literal LaTeX text.

Compile with `python3 8.0.0.0_tools/build.py`. For Overleaf or TeXstudio, use
`main.tex` and select the engine in the editor; `build.json` controls only the
Python helper. Full-document cover alternative entry points explicitly override
the palette or circle size, so use `main.tex` to apply all downloaded settings.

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
including the metadata in `metadata.tex`. Review those defaults before hosting.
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
TeX escaping, and ZIP fixtures. Export checks compile isolated thesis copies
and check references and horizontal overflow. `--profiles review browser`
checks a review preset and the actual browser download after browser QA.
`--profiles authorYear --engines lualatex xelatex` checks Unicode engines.

Optional browser QA uses installed Chromium and Python's `websocket-client`:

```sh
python3 8.0.0.0_tools/test_configurator_browser.py
```

It uses an isolated browser profile, tests controls/download/import/file views
and mobile overflow, and saves screenshots in `9.0.0.0_output/`. A restricted
execution sandbox may need to allow Chromium and the LuaLaTeX font cache.
