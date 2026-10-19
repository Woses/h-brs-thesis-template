# English / German Thesis Template

An English/German A4 thesis template organised like the neighbouring Ersti-Heft project:
numbered directories, a short `main.tex`, separate configuration, and modular content.

**Online configurator:** [Thesis Setup Studio](https://woses.github.io/latex_Thesis_AnNa/).
It provides a cover preview and downloadable settings for this template.
The editor/setup section provides Overleaf, TeXstudio, VS Code, Texmaker and
command-line profiles with compiler-specific instructions and a saved checklist.

## Project structure

```text
main.tex                       Main document for every editor and platform
latexmkrc                      Shared build rules; compiler selected by the caller
0.0.0.0_resources/              Original template ZIP, PDF, and Word guidance
1.0.0.0_config/                 Metadata, document switches, packages, layout, build settings
1.0.0.1_front_matter/           Title, declaration, abstract, acknowledgements, glossary
2.0.0.0_content/                Main thesis chapter files
2.0.0.0_content/figures/        Images; use PDF, PNG, or JPEG in the document
3.0.0.0_back_matter/            Appendix
4.0.0.0_bibliography/           BibTeX references
7.0.0.0_configurator/          Offline HTML setup studio and static-site source
8.0.0.0_tools/                 Local configurator, build, and validation helpers
9.0.0.0_output/                Generated PDFs, logs, and local check reports (ignored by Git)
```

## Start here

For a visual setup with live cover preview, run:

```sh
python3 8.0.0.0_tools/configure.py
```

The local configurator downloads one `thesis-config.tex` file containing the
selected cover, department, thesis details, sections, typography, margins,
citations, and build defaults. Replace `1.0.0.0_config/thesis-config.tex` with
the downloaded file, then compile `main.tex`. Users of the older ZIP-based
version should update the template once before using this single-file format.
You can also open `7.0.0.0_configurator/dist/index.html` directly after running
`python3 8.0.0.0_tools/build_configurator.py`.
See the [configurator guide](7.0.0.0_configurator/README.md) for offline use,
JSON presets, validation, and later GitHub Pages hosting.

To configure the template manually:

1. Edit `1.0.0.0_config/thesis-config.tex` (author, title, degree, institution, examiners, date).
2. Edit the chapters and replace the example content.
3. In the same file, select cover/document options, fonts, margins, spacing,
   citations, and build defaults. The labelled sections apply automatically.
4. Build `main.tex` with one of the methods below.

The configurator's header button switches English/German interface and supplied
template content. The choice is included in the single-file export. Comments
and documentation remain English; user-written text is preserved. The original
PDF, Word guidance, legacy style files, and original sources are preserved without
translation in `0.0.0.0_resources`. Original publication titles and image artwork
are retained. The full original project is in `original-template.zip`.
The old dissertation cover is archived; the active cover is configurable through
metadata. No institutional layout compliance is claimed. The declaration is a
translation of the example; use your institution's required wording for submission.

## Select document features

The following checklist reflects the defaults. **Editing Markdown checkboxes does
not change the document.** Change `true` to `false` (or back) in `thesis-config.tex`:

- [x] Two-sided document: `\ThesisTwoSidedtrue`
- [x] Template notes: `\ShowTemplateNotestrue` (disable before submission)
- [x] Declaration: `\ShowDeclarationtrue`
- [x] Acknowledgements: `\ShowAcknowledgementstrue`
- [x] List of figures: `\ShowListOfFigurestrue`
- [x] List of tables: `\ShowListOfTablestrue`
- [x] Symbols and abbreviations: `\ShowGlossarytrue`
- [x] Appendix: `\ShowAppendixtrue`
- [x] Vector cover background: `\ShowTitleBackgroundtrue`
- [x] Official university logo: `\ShowUniversityLogotrue`
- [x] White cover preset: `\UseWhiteCover` (see the four presets below)

For example, `\ShowAppendixfalse` removes the appendix. All content remains
available in its source file. `\ThesisLanguage` selects `en` or `de` for the
supplied content, Babel headings, dates, and cover labels.

The configurator also offers independent plain-cover background/text/logo
colours, Arial/Times New Roman/Calibri (with documented portable substitutes),
six ordered line spacings, and an author–year/`et al.` preset. Details and font
requirements are in the [configurator guide](7.0.0.0_configurator/README.md).

## Cover variants

### Department selection

Choose exactly one `\UseDepartment{...}` line in the **DEPARTMENT SELECTION**
section of `1.0.0.0_config/thesis-config.tex`:

| Key | English department name |
| --- | --- |
| `management-sciences` | Department of Management Sciences |
| `computer-science` | Department of Computer Science |
| `engineering-communication` | Department of Engineering and Communication |
| `natural-sciences` | Department of Natural Sciences (current selection) |
| `social-policy` | Department of Social Policy and Social Security Studies |
| `none` | No department label |

For example: `\UseDepartment{computer-science}`. Names follow the
[current university overview](https://www.h-brs.de/en/hochschule), rather than
the historical German names in the 2014 guide. The label is left-aligned to
the right of the university wordmark, following PDF page 8 of the guide. Its
colour follows the selected logo lettering. German department labels are used
when `\ThesisLanguage` is `de`. The text-only alternative also places
the university name and department in the header, leaving the centre empty.

The label is editable LaTeX text, defined in `1.0.0.0_config/departments.tex`.
The guide specifies Frutiger 45 Light. The portable default here is Latin Modern
Sans, not an exact Frutiger match; `\ThesisDepartmentFont` can be overridden
when a licensed Frutiger installation is available. This does not affect the
original Frutiger outlines in the university logo.

Preview all 20 department/palette combinations without changing your selection:

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/departments 8.0.0.0_tools/preview-departments.tex
```

### Cover palette

The cover recreates the supplied reference using TikZ: a blue ring on the left
and a blue disc on the right, on a white page with black text. The alternative
uses a blue page, white shapes, and white text. Text crossing the white shapes
has a tight blue backing for readability. No PNG is used in the PDF cover. The reference
image is archived as `0.0.0.0_resources/cover-reference.png`.
Two grayscale variants are also available: light gray shapes on white, or white
shapes on light gray. Both use black text without text backings.

In the clearly marked **COVER SELECTION** section of
`1.0.0.0_config/thesis-config.tex`, choose one command:

```tex
\UseWhiteCover            % White background, blue circles, black text.
% \UseBlueCover           % Blue background, white circles, white text.
% \UseGrayCirclesCover    % White background, light gray circles, black text.
% \UseGrayBackgroundCover % Light gray background, white circles, black text.
```

Leave exactly one preset uncommented. Each command sets all cover colours
together. Your selection in `thesis-config.tex` controls `main.tex`. Alternatively, use the
preview entry points without changing the selected preset:

| Entry point | Cover |
| --- | --- |
| `main.tex` | Preset selected in `thesis-config.tex` |
| `main-white.tex` | White background, blue shapes, black text |
| `main-swapped.tex` | Blue background, white shapes and text |
| `main-gray-circles.tex` | Light gray circles on white, black text |
| `main-gray-background.tex` | White circles on light gray, black text |

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-white main-white.tex
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-swapped main-swapped.tex
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-gray-circles main-gray-circles.tex
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-gray-background main-gray-background.tex
```

In Overleaf or TeXstudio, select the desired entry point as the main/root document.
The Python helper continues to build `main.tex`.
Edit the colour, shapes, and text positions in `1.0.0.0_config/cover.tex`.
`ThesisCoverGray` controls the shared light gray (RGB 230, 230, 230).
`ThesisCoverBlue` uses the supplied university cyan value, RGB 11, 161, 226.
The thesis type appears immediately above the raised title. The title uses
`\Large` (17.28 pt in the 12 pt report class), and the author uses 14 pt.
The author block follows the actual title height, including wrapped titles.
The “In partial fulfilment…” line is lowered by 6 pt. The degree is 16 pt and
sits 3 mm lower than its previous position. The full submission date appears
under the author. First and second examiner details replace the standalone
year at the foot, in 14 pt, with their top anchors 37 mm above the page bottom.
Names and date come from `thesis-config.tex`.
These layout settings are in `1.0.0.0_config/cover.tex`.
The fixed A4 layout follows the reference; check the cover after entering a long
title or institution name. Cover text comes from `thesis-config.tex`, including
`\ThesisSubmissionDate`. Setting `\ShowTitleBackgroundfalse` gives a plain white cover
when compiling `main.tex`.

### Circle size

Select one command in the **COVER CIRCLE SIZE** section of
`1.0.0.0_config/thesis-config.tex`, independently of the cover palette:

```tex
% \UseLargeCoverCircles % Original: 93 mm outer radius.
\UseSmallCoverCircles   % 69 mm outer radius, vertically centred.
```

The small version is currently selected. It has an inner ring radius of
41.4 mm and both circle centres halfway up the page (148.5 mm on A4).
The ring thickness follows the design guide's one-to-five ratio between
stroke thickness and outer diameter. The original screenshot remains in
`0.0.0.0_resources/cover-small-circles-reference.png`; the small version's
position was subsequently adjusted to the page midpoint. With small circles,
the thesis type, title, author, and submission date sit 15 mm lower than on
the large-circle cover. The lower block (introductory line, degree, and
programme) sits 5 mm higher. Logo, department, and examiner positions are
shared by both versions. Each size works with all four colour presets.

For comparison, build either entry point without changing the selected size:

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-large-circles main-large-circles.tex
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-small-circles main-small-circles.tex
```

These entry points use the palette and department selected in the configuration.
The eight-page preview shows the white, blue, gray-circles, and gray-background
palettes with large circles first, then the same palettes with small circles:

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=9.0.0.0_output/cover-circle-preview 8.0.0.0_tools/preview-cover-circles.tex
```

### University logo

The logo is a separate, transparent vector asset in
`2.0.0.0_content/figures/h-brs-logo/`. Each variant is provided as **SVG** for
editing/reuse and **PDF** for direct LaTeX inclusion. The lettering is outlined
from the design guide's original **Frutiger 65 Bold** and **Frutiger 45 Light**;
there are no live fonts or raster images in these files.

| Cover preset | Automatically selected logo |
| --- | --- |
| `\UseWhiteCover` | `color.pdf`: cyan (RGB 11/161/226) circles, black lettering |
| `\UseBlueCover` | `white.pdf`: white circles and lettering |
| `\UseGrayCirclesCover` | `black.pdf`: black circles and lettering |
| `\UseGrayBackgroundCover` | `black.pdf`: black circles and lettering |

The logo remains at the upper left and has no background rectangle. Its artwork
and lettering scale together. No Frutiger installation, SVG converter, shell
escape, or network access is needed to compile the thesis. The original JPG
remains available as a reference but is no longer used by the cover.
Set `\ShowUniversityLogofalse` in `thesis-config.tex` to restore the university name
from `thesis-config.tex`.

To regenerate the six vector assets from the archived guide:

```sh
python3 8.0.0.0_tools/generate_logo.py
```

Only regeneration requires Poppler (`pdftocairo`) and librsvg (`rsvg-convert`).
The script extracts the approved logo example on PDF page 7, retaining symbol
geometry, glyph outlines, and their relative positions. It exports the colour,
black, and white variants without a background. See `figures/LOGO-SOURCE.md`
inside `2.0.0.0_content/` for provenance.

The university explicitly permits student use on thesis covers provided that
the document remains identifiable as student work. The cover retains the thesis
type and author. See the [official download page](https://www.h-brs.de/de/seminararbeiten-praxisberichte-abschlussarbeiten).
The [2023 logo guideline](https://www.h-brs.de/sites/default/files/2023-07/H-BRS-Logo_Verwendungsrichtlinie_2023-07-26_barrierefrei.pdf)
and [2014 design manual](https://www.designtagebuch.de/cd-manuals/HBRS_CD_Leitfaden_2014.pdf)
are archived in `0.0.0.0_resources/`. Geometry and lettering come from the
original vector example; palette variants follow the guide, with the requested
RGB cyan value used in the colour version.
Its official bilingual wording remains unchanged in either document language.

The previously requested oversized decorative circles, including the gray
presets, are retained. This is not a claim of full corporate-design approval:
the guidelines restrict isolated university circles and do not permit gray
versions of the university mark. The logo itself uses the colour, solid-black, or white
variant; it is never converted to gray. Asset provenance is recorded in
`2.0.0.0_content/figures/LOGO-SOURCE.md`.

## Select the build workflow

TeX Live and MiKTeX are TeX distributions. TeXstudio is an editor. pdfLaTeX,
LuaLaTeX, and XeLaTeX are compilers. latexmk automates compiler and BibTeX runs.
These choices can be combined. This project interprets “lunamk” provisionally as
latexmk and LuaLaTeX; no separate tool named lunamk has been tested.

The optional helper needs Python 3.9+ and a TeX installation on `PATH`:

```sh
python3 8.0.0.0_tools/build.py
python3 8.0.0.0_tools/build.py --check
python3 8.0.0.0_tools/build.py --engine lualatex
python3 8.0.0.0_tools/build.py --engine xelatex --runner direct
python3 8.0.0.0_tools/build.py --all --rebuild
```

On Windows, use `py -3` instead of `python3` if appropriate. The `direct` runner
uses the compiler, BibTeX, then two more compiler passes; it does not need latexmk
or Perl. Checks return a nonzero exit status on failure. `--check` checks executable
availability and version commands only; a full build also checks packages, fonts,
images, citations, and cross-references. `--all` tries every supported compiler.
`--rebuild` forces another latexmk run after an earlier failure has been fixed.

Persistent build defaults are part of `1.0.0.0_config/thesis-config.tex`:

```tex
\newcommand{\ThesisBuildEngine}{pdflatex}
\newcommand{\ThesisBuildRunner}{latexmk}
```

Allowed engines: `pdflatex`, `lualatex`, `xelatex`. Allowed runners: `latexmk`,
`direct`. Command-line options take precedence. The helper reads these two
values from the single configuration file; `build.json` is retained only as
its legacy fallback. Editors and Overleaf use their own build settings. The
TeX distribution is selected through `PATH` or the editor's executable paths;
a document switch cannot install or select a system distribution.

Output is written to `9.0.0.0_output/<engine>-<runner>/main.pdf`. Each helper run
updates `tool-check.md` or `build-check.md` in the output directory.

Without Python, run from the project root:

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error -synctex=1 -outdir=9.0.0.0_output/pdflatex-latexmk main.tex
latexmk -lualatex -interaction=nonstopmode -halt-on-error -synctex=1 -outdir=9.0.0.0_output/lualatex-latexmk main.tex
latexmk -xelatex -interaction=nonstopmode -halt-on-error -synctex=1 -outdir=9.0.0.0_output/xelatex-latexmk main.tex
```

## Editor and hosted builds

**TeXstudio:** Open `main.tex` and make it the root document. Under Options →
Configure TeXstudio → Build, select Latexmk as Default Compiler. Under Commands,
set Latexmk to the following (pdfLaTeX example):

```text
latexmk -pdf -interaction=nonstopmode -halt-on-error -synctex=1 -outdir=9.0.0.0_output/pdflatex-latexmk %.tex
```

Set the additional PDF and log search paths under Build to
`9.0.0.0_output/pdflatex-latexmk`. For LuaLaTeX or XeLaTeX, change both the engine
flag and the output/search directory. BibTeX is the bibliography tool, not Biber.
See the [TeXstudio configuration manual](https://texstudio-org.github.io/configuration.html).
No user-wide editor settings are changed by this repository.

**Overleaf:** If you later choose to upload, include `main.tex`, `latexmkrc`,
configuration, front matter, content, back matter, and bibliography directories
at the ZIP root. Exclude `.git`, archived originals, tools, and generated output.
Select `main.tex` as Main document and choose pdfLaTeX, LuaLaTeX, or XeLaTeX in
the project settings. Use a recent TeX Live version with siunitx v3. No Python,
shell escape or EPS conversion is required. Portable fonts need no custom system
installation; exact Arial, Times New Roman, or Calibri requires an available
original font and LuaLaTeX/XeLaTeX. Otherwise the documented substitute is used.
The project `latexmkrc` deliberately leaves compiler/output selection to Overleaf.
See [compiler selection](https://www.overleaf.com/learn/latex/Choosing_a_LaTeX_Compiler)
and [Overleaf's latexmkrc support](https://www.overleaf.com/learn/latex/Articles/How_to_use_latexmkrc_with_Overleaf).
The user has confirmed a successful ZIP import and pdfLaTeX build on Overleaf
with TeX Live 2026; see the recorded result in [COMPATIBILITY.md](COMPATIBILITY.md).

**MiKTeX:** Install the packages listed in `packages.tex`, including Latin Modern
fonts and siunitx v3. Use MiKTeX Console for package installation/updates. If latexmk
reports that `perl.exe` is missing, install Perl or select `"runner": "direct"`.
See the [MiKTeX latexmk package](https://miktex.org/packages/latexmk) and the
[MiKTeX project's Perl error report](https://github.com/MiKTeX/miktex/issues/871).

See [COMPATIBILITY.md](COMPATIBILITY.md) for actual test results and a checklist
for your own installation.

## Refactoring notes

The legacy `dissde`, `fancyunits`, and custom German BibTeX style are archived.
The active template uses standard packages, `siunitx`, and the English `plain`
BibTeX style. Unused PSTricks/psfrag dependencies were removed, image names now
match case-sensitive filesystems, and repeated placeholder paragraphs were
replaced with concise bilingual guidance. Layout uses `geometry` and `fancyhdr`;
chapter-opening pages have page numbers. Front matter uses Roman page numbers,
and the main text and appendix share continuous Arabic numbering.

Input PDF images remain versionable; generated PDFs and auxiliary files are
ignored. The configurator is published through the GitHub Pages workflow.
