# H-BRS Thesis Template & Configurator

An A4 LaTeX thesis template with configurable covers, typography, citations and
optional document sections. Set it up visually in **[H-BRS Thesis Template & Configurator](https://woses.github.io/h-brs-thesis-template/)**,
then compile the thesis in Overleaf or your local editor.

![H-BRS Thesis Template & Configurator on GitHub Pages, with cover controls on the left and the live cover preview on the right](6.0.0.0_documentation/screenshots/configurator-cover.png)

## From the configurator to your PDF

1. **Download or clone this repository.** It contains the complete LaTeX template.
   The configurator download contains your settings, so you need the template too.
2. **Open [the configurator](https://woses.github.io/h-brs-thesis-template/).** Choose
   English or German with the header button. Select a cover, circle size,
   department and logo variant, then enter your title, name and examiners.
3. **Set the document style.** Select optional sections, font, margins, line
   spacing and citations. Use the tabs above the preview to inspect the cover,
   text/citations or exact configuration file.
4. **Choose your environment in “06 · Editor & setup”.** Overleaf, TeXstudio,
   VS Code, Texmaker and command-line profiles show the matching instructions.
   Choose the compiler in section 05 and also select it in your editor or
   Overleaf project settings. Local users can select a TeX distribution.
5. **Click “Download .tex file”.** Replace exactly this file in your project,
   keeping its name unchanged:

   ```text
   1.0.0.0_config/thesis-config.tex
   ```

6. **Compile `main.tex` and review the PDF.** In Overleaf, import the template ZIP
   first and replace the configuration there. Locally, use your editor or run:

   ```sh
   python3 8.0.0.0_tools/build.py
   ```

   On Windows, use `py -3` instead of `python3`. The helper prints the PDF path
   under `9.0.0.0_output/` after a successful build.

The preview runs in the browser; the final PDF is produced by LaTeX. Browser
fonts and line breaks can differ. The language switch translates the supplied
examples and interface; your own thesis text needs its own translation.

## Explore the previews

| Text and citations | Overleaf setup and checklist |
| --- | --- |
| [![Body preview showing paragraphs, lists, multi-author citations, a table, equation and references](6.0.0.0_documentation/screenshots/configurator-text.png)](6.0.0.0_documentation/screenshots/configurator-text.png) | [![Overleaf environment selection, compiler instructions and personal setup checklist](6.0.0.0_documentation/screenshots/configurator-overleaf.png)](6.0.0.0_documentation/screenshots/configurator-overleaf.png) |

*Screenshots captured from the published GitHub Pages site. Click either image
for its full resolution.*

The cover supports four palettes, large/small circles, or a plain white, gray
or cyan background. Logo and cover text colours are selectable independently.
Body fonts include Latin Modern, TeX Gyre Termes, Arial, Times New Roman and
Calibri. Exact Microsoft fonts require an installed original and LuaLaTeX or
XeLaTeX; otherwise documented substitutes are used.

Six increasing line spacings are available: **1, 1.15, 1.25, 1.5, 1.75, 2**.
Citation presets include numeric styles and author–year, including an `et al.`
option. The sample shows lists, multiple sources, page citations and full author
lists. See the [complete settings guide](7.0.0.0_configurator/README.md).

## Save your settings

| Download/action | Purpose |
| --- | --- |
| **Download .tex file** | Replace `thesis-config.tex` to apply your settings to the thesis. |
| **Save preset** | Save a JSON preset with your settings and checklist progress. |
| **Import settings** | Load that JSON preset to continue editing. |
| **Reset** | Restore the template defaults. |

Settings stay in your browser until downloaded. The setup checklist is filled
in by you; it does not automatically detect installed software. Relevant changes
clear completion marks so an earlier build is not shown as a current check.

## Run the configurator locally

Python 3.9+ is sufficient to start the browser interface; no TeX server or npm
installation is needed:

```sh
python3 8.0.0.0_tools/configure.py
```

The launcher builds the site, opens `http://127.0.0.1:8000/`, and serves it only
on your computer. Stop it with Ctrl+C. Alternatively, run
`python3 8.0.0.0_tools/build_configurator.py` and open
`7.0.0.0_configurator/dist/index.html` directly.

## Where to edit your thesis

| Path | Contents |
| --- | --- |
| `main.tex` | Single thesis entry point; document order and comments explaining each included part |
| `1.0.0.0_config/thesis-config.tex` | All editable settings; replaced by the configurator download |
| `1.0.0.1_front_matter/` | Cover, declaration, acknowledgements, summary and glossary |
| `2.0.0.0_content/` | Chapter files, directly in this directory |
| `2.0.0.0_content/figures/` | Images used by the thesis and vector logos |
| `3.0.0.0_back_matter/` | Appendix |
| `4.0.0.0_bibliography/references.bib` | BibTeX sources |
| `6.0.0.0_documentation/` | Detailed guides and README screenshots |
| `7.0.0.0_configurator/` | Website source |
| `8.0.0.0_tools/` | Build, preview and validation helpers |
| `9.0.0.0_output/` | Generated PDFs and check reports, ignored by Git |
| `0.0.0.0_resources/` | Original archive and reference material |

Replace the sample chapters and metadata before submission. Turn off template
notes in the configurator and use your institution's required declaration.
The original material remains preserved in
`0.0.0.0_resources/original-template.zip`.

## Further instructions

- [Cover guide](6.0.0.0_documentation/COVER.md): palettes, department labels,
  vector assets, manual settings and optional comparison previews.
- [Build guide](6.0.0.0_documentation/BUILD.md): Overleaf ZIP contents,
  TeXstudio, VS Code, Texmaker, MiKTeX and compiler commands.
- [Configurator guide](7.0.0.0_configurator/README.md): settings, fonts,
  single-file export, JSON presets, offline use and GitHub Pages hosting.
- [Compatibility results](COMPATIBILITY.md): local TeX Live tests and the user's
  successful Overleaf / pdfLaTeX / TeX Live 2026 build. Other environments are
  marked separately rather than assumed to have passed.
- [Logo provenance](2.0.0.0_content/figures/LOGO-SOURCE.md) and
  [original references](0.0.0.0_resources/README.md).
