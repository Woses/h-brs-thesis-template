# H-BRS Thesis Template & Configurator

For a screenshot walkthrough, see the [main README](../README.md).

An offline HTML configurator for this thesis template, with an English/German
button in the header. It runs without npm, an account, a cloud service, or a TeX server.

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
- Plain white, light-gray, or cyan backgrounds when circle artwork is disabled.
  Cover lettering can be automatic, black, or white. Independent logo choices:
  automatic, cyan/black, white/white, black/black, or cyan/white (symbol/lettering).
- English/German interface, cover labels, department names, date formatting,
  and supplied LaTeX example chapters/front matter. Template metadata translates
  when it still matches a supplied example; custom entries remain unchanged.
  Language is saved in the exported `.tex` and JSON preset. User-written thesis
  content and original publication titles are not automatically translated.
- Thesis title, author, type, degree, programme, university, submission date,
  examiners, and examination board chair. Blank date exports `\today`.
- Two-sided layout and all existing optional sections, logo, and artwork.
- Latin Modern serif/sans, TeX Gyre Termes, Arial, Times New Roman, or classic
  Calibri body text, 10/11/12 pt, indented/spaced paragraphs.
- Six ascending line-spacing multipliers: 1, 1.15, 1.25, 1.5, 1.75, 2.
  Every value now uses `\setstretch`; the former special cases for 1.5/2 were
  removed so intermediate choices have a consistent increasing effect.
- Independent 15–45 mm page margins and three starting layout presets.
- Numeric alphabetical, citation-order, abbreviated-author, or author–year
  bibliography; plus author–year with initials (`abbrvnat`) and `et al.` for
  three or more authors. `plainnat` also supports `et al.`; the additional preset
  differs in bibliography given-name formatting. BibTeX with natbib; these
  do not imply APA/IEEE compliance. Use `\citet*`/`\citep*` for a full author list
  in author–year styles.
- pdfLaTeX/LuaLaTeX/XeLaTeX and latexmk/direct helper selection.
- Setup profiles for Overleaf, TeXstudio, VS Code/LaTeX Workshop, Texmaker,
  or the command line, with separate TeX Live/MiKTeX/MacTeX preferences.
  The bilingual guide follows the selected compiler/runner and provides
  complete commands for Windows and Linux/macOS. On Overleaf, local runner
  and distribution controls are disabled; its project settings select the engine.
- A self-reported setup checklist saved in JSON presets. Configuration changes
  clear the relevant completion marks. These marks do not claim automatic
  detection or validation of a visitor's installed tools.

**Download .tex file** saves `thesis-config.tex`. Replace exactly this file:

```text
1.0.0.0_config/thesis-config.tex
```

It contains the complete settings: typography, page layout, citations, cover,
section switches, thesis details, department, and the Python helper's compiler
and runner. The template applies its sections at the correct preamble stages;
no other file needs replacing for subsequent configuration changes.
The setup profile and local distribution preference are also recorded as
informational macros/comments. They do not reconfigure an editor or install
software. Checklists are kept only in the JSON preset, not the LaTeX document.

The setup guide distinguishes local compiler tests from the user's confirmed
Overleaf pdfLaTeX/TeX Live 2026 build. MiKTeX, MacTeX, and editor GUI integration
are not marked as tested. See [compatibility results](../COMPATIBILITY.md).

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
and exact generated file contents. The text sample includes paragraphs, two
list types, one/two/many-author citations, multiple sources, page citations,
a table, an equation, and a matching sample bibliography. Invented sample
references are explicitly identified. Browser font metrics and page breaks are
approximate; the PDF remains the final reference. Text formatting affects the
body; the university mark retains its outlined Frutiger. Math fonts retain
existing settings. The degree and examiner cover fonts keep their explicit
sizes; normal-size cover text follows the selected document base size.

Arial, Times New Roman, and Calibri use the installed original with LuaLaTeX
or XeLaTeX. With pdfLaTeX, or when the original is unavailable, the template
uses TeX Gyre Heros, TeX Gyre Termes, or Carlito respectively and reports the
substitution in the LaTeX log. Install those portable font packages through
your TeX distribution. Exact originals require your own font installation;
no Microsoft font files are included or downloaded. This also applies on
Overleaf. The department uses its independent Latin Modern Sans font.
See the [fontspec documentation](https://latex3.github.io/fontspec/) and
[Carlito package documentation](https://ctan.org/pkg/carlito).

A TeX runtime is not included in the site, so there is no live PDF compilation.
Professor-specific requirements can be entered using the available controls;
there is no automatic institutional or style-guide certification.

## Static hosting / GitHub Pages

Online: **https://woses.github.io/h-brs-thesis-template/**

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
its root, all JS/CSS, default settings, and the four logo SVGs. Relative asset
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
15 plain-background/logo combinations, six spacing values, old JSON presets,
localized dates, TeX escaping, and seven single-configuration fixtures. Export checks compile isolated thesis copies
and check references and horizontal overflow. `--profiles review browser`
checks a review preset and applies only the actual downloaded `.tex` file
after browser QA.
Use `--profiles browserGerman` to compile the actual German browser download.
`--profiles authorYear --engines lualatex xelatex` checks Unicode engines.
`--profiles germanArial germanTimes germanCalibri --engines pdflatex lualatex xelatex`
checks the new fonts, German PDF text, and actual multi-author citations.
Add `--portable-fonts` to simulate missing system fonts in isolated copies.

Optional browser QA uses installed Chromium and Python's `websocket-client`:

```sh
python3 8.0.0.0_tools/test_configurator_browser.py
```

It uses an isolated browser profile, tests controls/download/import/file views
and mobile overflow, single-file downloads, large keyboard-accessible tabs,
and absence of the header logo, and saves screenshots in `9.0.0.0_output/`. A restricted
execution sandbox may need to allow Chromium and the LuaLaTeX font cache.

To refresh the three tracked documentation screenshots from the live site, run:

```sh
python3 8.0.0.0_tools/test_configurator_browser.py --url https://woses.github.io/h-brs-thesis-template/ --readme-screenshots
```

This mode captures images into `6.0.0.0_documentation/screenshots/` instead of
running QA. See the [screenshot guide](../6.0.0.0_documentation/README.md).
