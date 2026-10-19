# Cover configuration

Use the [online configurator](https://woses.github.io/h-brs-thesis-template/) for a
live preview, or edit `1.0.0.0_config/thesis-config.tex`. All examples below are
run from the repository root. Compile `main.tex` to apply your configuration.

## Palette and circle size

Inside `\ConfigureThesisOptions`, keep exactly one palette command and one
circle-size command:

```tex
\UseWhiteCover
\UseSmallCoverCircles
```

| Palette command | Background | Circles | Default text |
| --- | --- | --- | --- |
| `\UseWhiteCover` | White | Cyan | Black |
| `\UseBlueCover` | Cyan | White | White |
| `\UseGrayCirclesCover` | White | Light gray | Black |
| `\UseGrayBackgroundCover` | Light gray | White | Black |

`\UseLargeCoverCircles` selects the original 93 mm outer radius.
`\UseSmallCoverCircles` selects a 69 mm outer radius, a 41.4 mm inner radius,
and circle centres halfway up A4. With small circles, the title/author/date
block moves down 15 mm and the degree block moves up 5 mm. Logo, department
and examiners keep their positions.

Cyan is RGB 11/161/226; light gray is RGB 230/230/230. Shape geometry and text
positions are defined in `1.0.0.0_config/cover.tex`.

## Plain background, text and logo colours

Set `\ShowTitleBackgroundfalse` inside `\ConfigureThesisOptions` to hide the
decorative circles. The style section contains the independent choices:

```tex
\newcommand{\ThesisPlainPaper}{gray}
\newcommand{\ThesisCoverInk}{black}
\newcommand{\ThesisLogoVariant}{color}
```

| Setting | Allowed values |
| --- | --- |
| `ThesisPlainPaper` | `white`, `gray`, `cyan` (used without circle artwork) |
| `ThesisCoverInk` | `auto`, `black`, `white` |
| `ThesisLogoVariant` | `auto`, `color`, `white`, `black`, `cyan-white` |

Logo variants describe symbol/lettering colours: `color` is cyan/black,
`white` is white/white, `black` is black/black, and `cyan-white` is cyan/white.
The department label follows the logo lettering colour. Choose combinations
that remain readable on your background. `\ShowUniversityLogofalse` uses the
configured university name instead of the vector logo.

## Department and language

Choose one department inside `\ConfigureThesisMetadata`:

```tex
\UseDepartment{natural-sciences}
```

| Key | English department label |
| --- | --- |
| `management-sciences` | Management Sciences |
| `computer-science` | Computer Science |
| `engineering-communication` | Engineering and Communication |
| `natural-sciences` | Natural Sciences |
| `social-policy` | Social Policy and Social Security Studies |
| `none` | No department label |

`\ThesisLanguage` (`en` or `de`) also selects the department language.
Labels are defined in `1.0.0.0_config/departments.tex`. They use an independent
Latin Modern Sans font as a portable substitute for the guide's Frutiger 45
Light; changing the body font does not change them.

## Vector assets and layout

The logo uses outlined Frutiger glyphs extracted from the corporate-design
guide. Four transparent SVGs and matching PDF 1.5 files are supplied in
`2.0.0.0_content/figures/h-brs-logo/`. Normal builds need no Frutiger
installation, SVG conversion tool, raster logo or shell escape.

The logo sits at the upper left, with the department to its right. The title
uses `\Large` (17.28 pt with the default 12 pt document), the author 14 pt,
the degree 16 pt and the examiners 14 pt. Author and date follow the title's
actual height. Check the PDF after entering long text.

Sources, usage notes and the custom cyan/white variant are documented in
[LOGO-SOURCE.md](../2.0.0.0_content/figures/LOGO-SOURCE.md). The original guide
and screenshots remain in [the resources directory](../0.0.0.0_resources/README.md).
Decorative circles and configurable palettes do not establish corporate-design
approval of a finished document.

To regenerate the vectors, install Poppler and a version of librsvg supporting
PDF 1.5 output, then run:

```sh
python3 8.0.0.0_tools/generate_logo.py
python3 8.0.0.0_tools/test_logo_pdf.py
```

## Optional preview entry points

These convenience files override one cover choice while sharing all content:

| Entry point | Override |
| --- | --- |
| `main-white.tex` | White/cyan palette |
| `main-swapped.tex` | Cyan/white palette |
| `main-gray-circles.tex` | Gray circles on white |
| `main-gray-background.tex` | White circles on gray |
| `main-large-circles.tex` | Large circles |
| `main-small-circles.tex` | Small circles |

For example:

```sh
latexmk -pdf -outdir=9.0.0.0_output/cover-white main-white.tex
latexmk -pdf -outdir=9.0.0.0_output/cover-circle-preview 8.0.0.0_tools/preview-cover-circles.tex
latexmk -pdf -outdir=9.0.0.0_output/departments 8.0.0.0_tools/preview-departments.tex
```

The preview tools build eight size/palette combinations and twenty English
department/palette combinations respectively with the default English setup.
Use `main.tex` when checking the exact configurator download.
