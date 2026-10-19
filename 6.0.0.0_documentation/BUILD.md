# Build and editor setup

The configurator's **06 · Editor & setup** section provides instructions for
the selected environment. TeXstudio, Texmaker and VS Code are editors; they
use a separate TeX installation such as TeX Live, MiKTeX or MacTeX. Overleaf
provides its own TeX Live installation.

## Local build

Install a TeX distribution with the packages listed in
`1.0.0.0_config/packages.tex`. Keep its executables on `PATH`.
The optional helper requires Python 3.9+:

```sh
python3 8.0.0.0_tools/build.py --check
python3 8.0.0.0_tools/build.py
python3 8.0.0.0_tools/build.py --engine lualatex
python3 8.0.0.0_tools/build.py --engine xelatex --runner direct
```

On Windows, replace `python3` with `py -3`. The helper writes
`9.0.0.0_output/<engine>-<runner>/main.pdf` and a build/tool report.
`--check` checks executables and versions; compile to check actual packages,
fonts and references. `--rebuild` forces another latexmk run after a failure.
`--all` checks or builds all three engines.

Build defaults are read only from `1.0.0.0_config/thesis-config.tex`:

```tex
\newcommand{\ThesisBuildEngine}{pdflatex}
\newcommand{\ThesisBuildRunner}{latexmk}
```

Allowed engines are `pdflatex`, `lualatex` and `xelatex`; runners are `latexmk`
and `direct`. Command-line flags override these defaults. The direct runner
performs compiler → BibTeX → compiler → compiler, without requiring Perl.
MiKTeX users need Perl for latexmk; use the direct runner if it is unavailable.

Without Python, run one command from the repository root:

```sh
latexmk -pdf -synctex=1 -interaction=nonstopmode -halt-on-error main.tex
latexmk -lualatex -synctex=1 -interaction=nonstopmode -halt-on-error main.tex
latexmk -xelatex -synctex=1 -interaction=nonstopmode -halt-on-error main.tex
```

These commands place `main.pdf` beside `main.tex`. The optional helper instead
keeps build outputs in the numbered output directory. Bibliography processing
uses **BibTeX**, not Biber.

## Overleaf

Upload a ZIP with the following at its root:

```text
main.tex
latexmkrc
1.0.0.0_config/
1.0.0.1_front_matter/
2.0.0.0_content/
3.0.0.0_back_matter/
4.0.0.0_bibliography/
```

The archives, documentation, configurator, development tools and generated
outputs are not needed to compile the thesis. Replace
`1.0.0.0_config/thesis-config.tex` with the configurator download. Select
**main.tex** as the main document and choose the matching compiler in the
project settings. The configuration file cannot change that external setting.

The user confirmed a successful pdfLaTeX / TeX Live 2026 build. Other hosted
compiler/font combinations remain unverified; see
[COMPATIBILITY.md](../COMPATIBILITY.md). The four logo PDFs now target PDF 1.5
to avoid the inclusion-version warning in that log. In an existing project,
replace those assets too when updating from the earlier PDF 1.7 versions.

See the official [compiler settings](https://www.overleaf.com/learn/latex/Choosing_a_LaTeX_Compiler)
and [latexmkrc support](https://www.overleaf.com/learn/latex/Articles/How_to_use_latexmkrc_with_Overleaf).

## TeXstudio

Open `main.tex` as the root document. In **Options → Configure TeXstudio →
Build**, choose the compiler and BibTeX, or use latexmk for automatic passes.
For latexmk, this command selects pdfLaTeX and a separate output directory:

```text
latexmk -pdf -interaction=nonstopmode -halt-on-error -synctex=1 -outdir=9.0.0.0_output/pdflatex-latexmk %.tex
```

Add `9.0.0.0_output/pdflatex-latexmk` to the PDF/log search paths. For another
engine, change the flag and output/search directories together.
See the [TeXstudio configuration manual](https://texstudio-org.github.io/configuration.html).

## VS Code and Texmaker

For VS Code, install LaTeX Workshop and open the project folder. Select a recipe
that uses the desired compiler and BibTeX, or run the helper in the integrated
terminal. See [LaTeX Workshop recipes](https://github.com/James-Yu/LaTeX-Workshop/wiki/Compile).

For Texmaker, configure the compiler commands and a Quick Build sequence with
BibTeX, then open `main.tex`. See the [Texmaker manual](https://www.xm1math.net/texmaker/doc.html).

## Fonts and compatibility

Portable fonts compile with all supported engines. Exact Arial, Times New Roman
and Calibri require an installed original and LuaLaTeX/XeLaTeX. Otherwise the
template uses TeX Gyre Heros, TeX Gyre Termes and Carlito respectively, with an
explicit log message. Selecting a compiler does not install Microsoft fonts.
The outlined logo, independent department font and math fonts keep their settings.

TeXstudio GUI integration, MiKTeX and MacTeX have not been tested here.
Use the configurator's checklist to record your own setup. Its marks are saved
in the JSON preset and do not certify automatic detection of installed tools.
