# Compatibility and validation

Checked locally on 2026-10-18 and 2026-10-19, Linux, TeX Live 2025, latexmk 4.87.
A checked box records a completed test, not a general platform guarantee.

## Automated build results

| Environment | pdfLaTeX | LuaLaTeX | XeLaTeX |
| --- | --- | --- | --- |
| TeX Live 2025 + latexmk 4.87 | Passed | Passed | Passed |
| TeX Live 2025 + direct compiler/BibTeX passes | Passed | Passed | Passed |
| MiKTeX | Not run | Not run | Not run |
| Overleaf / TeX Live 2026 (user report, 2026-10-19) | Passed; logo version warning in supplied log | Not run | Not run |
| TeXstudio GUI integration | Not run | Not run | Not run |

- [x] Initial default document built to a 19-page PDF with all three engines
  (2026-10-18). Updated default with consistent spacing multipliers builds to
  20 pages under pdfLaTeX (2026-10-19).
- [x] Bibliography and figure cross-reference resolve.
- [x] Final latexmk logs have no LaTeX warnings, missing glyphs, or overfull boxes.
- [x] Title page and example figure inspected in the pdfLaTeX PDF.
- [x] New vector cover and swapped-colour alternative built with pdfLaTeX and
  visually inspected against the supplied reference.
- [x] Both grayscale presets built with pdfLaTeX and visually inspected:
  gray circles on white, and white circles on gray, both with black text.
  The selected blue preset was rebuilt after adding the grayscale options.
- [x] Official JPG logo added: all four cover presets built with pdfLaTeX and
  visually inspected; the selected blue cover also rebuilt with LuaLaTeX and
  XeLaTeX through latexmk. Final logs contain no warnings or overfull boxes.
- [x] Updated upper-left logo placement and RGB 11/161/226 cover cyan:
  all four presets and the root `main.pdf` rebuilt with pdfLaTeX; white and
  blue covers visually inspected, with no warnings or overfull boxes.
- [x] Transparent vector logos: all four presets rebuilt with pdfLaTeX;
  selected white preset also built with LuaLaTeX and XeLaTeX. SVGs contain
  55 paths each; corresponding PDFs contain no raster images or live fonts.
  White, blue, and gray-background covers visually inspected.
- [x] Department selector: all five English labels in all four palettes built
  in a 20-page preview with pdfLaTeX. Natural Sciences also built with LuaLaTeX
  and XeLaTeX. Hidden-department and text-only-logo fallbacks compiled. No
  overfull boxes or LaTeX warnings in the final preview or selected-engine logs.
- [x] Optional sections disabled, one-sided layout, title background enabled:
  alternate configuration built with pdfLaTeX in a separate temporary copy
  during the initial refactor (before the vector cover was added).
- [x] All 30 original tracked files preserved byte-for-byte in the archive.
- [x] Offline configurator: 48 palette/size/department export combinations,
  literal TeX escaping, invalid imports, real browser configuration download and JSON
  import, desktop/mobile screenshots, and mobile horizontal-overflow check.
- [x] Four exported formatting/citation fixtures built with pdfLaTeX. The
  actual browser download and review preset were built after adapting glossary
  columns to configurable margins. Termes + author-year export also built
  with LuaLaTeX and XeLaTeX; no unresolved references or overfull boxes.
- [x] Single-file export: replacing only `1.0.0.0_config/thesis-config.tex`
  applies the actual browser download and all four fixture profiles. pdfLaTeX
  builds passed; the author-year/Termes profile also passed LuaLaTeX and XeLaTeX.
  The helper reads compiler/runner choices from this file without build.json.
- [x] Larger preview tabs tested with keyboard navigation and on mobile;
  the website header contains no university symbol. The cover logo remains.
- [x] German template content/headings/cover/date compiled with Arial, Times
  New Roman, and Calibri choices under pdfLaTeX, LuaLaTeX, and XeLaTeX. Original
  Microsoft fonts confirmed embedded in Unicode PDFs; pdfLaTeX uses the documented
  substitutes. Simulated missing originals passed with all three substitutes
  under LuaLaTeX. No unresolved references or overfull horizontal boxes.
- [x] `abbrvnat` preset: actual three-author citation renders `et al.` in PDF;
  starred citation commands preserve the full list.
- [x] Browser: DE/EN labels/example metadata, custom-text preservation, both
  language downloads, all four logo colours, plain-gray background, six sorted
  spacing choices, expanded lists/table/citation samples, desktop/mobile overflow.
- [ ] MiKTeX: compile on an actual installation.
- [ ] TeXstudio: verify Build & View and SyncTeX in the GUI.
- [x] Overleaf: user uploaded the ZIP and supplied a successful pdfLaTeX /
  TeX Live 2026 log (19 pages, 396751 bytes, 2026-10-19). This confirms that
  configuration, not every preset/compiler. The log contains a PDF 1.7 logo
  inclusion warning against PDF 1.5 output. All four logo PDFs have now been
  regenerated at PDF 1.5 and imported locally at that output level without
  the warning. A repeat hosted build of the corrected assets remains unverified.
- [x] Setup UI: Overleaf, TeXstudio, VS Code/LaTeX Workshop, Texmaker and CLI
  profiles, separate TeX Live/MiKTeX/MacTeX preference, compiler-specific commands,
  bilingual guidance, and self-reported checklist persisted in JSON. Editor
  selection does not install tools or change external application settings.

LuaLaTeX required permission to access its font cache outside the restricted
execution sandbox. Builds passed with that access. A normal local installation
also needs a writable TeX font cache; a tool/version check alone cannot establish
that the cache is usable. LuaLaTeX builds inside this session's restricted sandbox
fail for that environmental reason.

## Compatibility design

- [x] Both circle sizes built with pdfLaTeX in all four palettes (eight-page
  preview), with no warnings or overfull boxes. Small blue and gray-circle
  covers visually inspected; large and small full-document entry points built.

The active build uses relative, case-correct paths, UTF-8 sources, standard TeX
packages, and TeX-distributed Latin Modern font files. It does not load the legacy
German styles, PSTricks, psfrag, or EPS files. The EPS original is retained as a
resource; use its existing PDF version if needed. Bibliography processing uses
BibTeX and natbib, with `plain.bst` as the default. The configurator also offers
`unsrt`, `abbrv`, and author-year `plainnat`/`abbrvnat`; these are generic styles, not
certified APA/IEEE implementations. The required `siunitx` interface is version 3 (`\qty`,
`\qtyrange`, `\unit`).
The cover additionally uses TikZ (the PGF package); the supplied reference PNG
is not a build dependency. The optional `main-swapped.tex` entry point shares
the thesis content and changes only the cover colour settings.
The four PDFs in `2.0.0.0_content/figures/h-brs-logo/` are build dependencies
when `ShowUniversityLogo` is enabled (the default). They contain vector paths
with outlined lettering, no raster images, and no live fonts. The SVG files
and generator are for editing/regeneration only; normal builds need no SVG
conversion tool, Frutiger installation, or shell escape.

German uses Babel's `ngerman` module. The optional Arial, Times New Roman,
and Calibri presets require the installed original for exact output with
LuaLaTeX/XeLaTeX; otherwise they use TeX Gyre Heros, TeX Gyre Termes, and Carlito.
The same substitutes are always used with pdfLaTeX, with an explicit log warning.
These font packages must be installed in the chosen distribution. Neither
MiKTeX nor the Microsoft-font choices on hosted Overleaf were tested; font
availability there must be checked in that environment. The supplied Overleaf
log uses Latin Modern, not those optional fonts.

The Overleaf pdfLaTeX result above is based on the user's supplied build log.
Other Overleaf configurations, MiKTeX, MacTeX, and editor GUI integration remain
assessments of source requirements/workflows, **not executed platform tests**.
Setup instructions and primary-source links are in [README.md](README.md).
The [TeX Live guide](https://tug.org/texlive/doc/texlive-en/texlive-en.html)
describes distribution and font-cache configuration.

## Repeat the local checks

From the repository root:

```sh
python3 8.0.0.0_tools/build.py --all --check
python3 8.0.0.0_tools/build.py --all --rebuild
python3 8.0.0.0_tools/build.py --all --runner direct
python3 8.0.0.0_tools/test_logo_pdf.py
```

Reports in `9.0.0.0_output/` describe the last helper invocation. They are generated
locally and ignored by Git. Record the distribution/version when copying results
into this checklist. A pass does not validate academic content or university rules.

## Installation checklist

Use these boxes to record your own setup. They do not change configuration.

- [ ] Select and install one TeX distribution: TeX Live or MiKTeX.
- [ ] Ensure the selected distribution's executables are first on `PATH`.
- [ ] Install the packages in `1.0.0.0_config/packages.tex` and Latin Modern fonts.
- [ ] Select one engine in `thesis-config.tex` or in the editor/Overleaf settings.
- [ ] Select latexmk (with Perl available) or the direct runner.
- [ ] Run a complete build and inspect the PDF and log.
- [ ] Verify the bibliography and all cross-references after editing content.
- [ ] Disable template notes and replace placeholders before submission.
