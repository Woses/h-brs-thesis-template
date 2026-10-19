# H-BRS vector logo provenance

## Active vector assets

`h-brs-logo/color.svg`, `black.svg`, `white.svg`, and `cyan-white.svg` are standalone transparent
vector files. Matching PDFs are used by LaTeX. These are locally derived assets,
not separately downloaded official logo exports.
All four PDFs target PDF 1.5 to avoid the inclusion-version warning reported
with Overleaf's pdfLaTeX output. Their transparent vector artwork is retained.

Source: `0.0.0.0_resources/h-brs-corporate-design-2014.pdf`, PDF page 7
(printed page 05), approved black logo at the upper left.
Original URL: https://www.designtagebuch.de/cd-manuals/HBRS_CD_Leitfaden_2014.pdf

The original ring/disc paths and 52 non-space glyph placements are extracted
with Poppler. Frutiger 65 Bold is used for “Hochschule Bonn-Rhein-Sieg” and
Frutiger 45 Light for “University of Applied Sciences”, as specified in the
guide. Letter shapes are vector paths, not substitute fonts or traced pixels.
The source example's geometry, spacing, and relative text sizes are retained.
No font software is extracted or installed.

Palette variants:

- `color`: RGB 11/161/226 symbols and solid black lettering.
- `black`: all solid black, used for both gray cover presets.
- `white`: all white, used for the blue cover.
- `cyan-white`: RGB 11/161/226 symbols with white lettering, an additional
  user-requested colour combination; this is a custom variant, not a separately
  approved logo supplied by the manual.

Each asset has the same transparent canvas (85 × 21.675 mm), with no background
rectangle. The canvas includes padding around the artwork. Its upper-left
corner is placed 20 mm from the left page edge and 6 mm from the top, leaving
the visible mark about 10 mm below the top. The selected English or German department
is separate editable text to the right, following PDF page 8 of the guide.
Its portable sans-serif font is a substitute for Frutiger 45 Light; the outlined
Frutiger lettering in the university logo remains unchanged.
This is a layout choice based on
the supplied screenshot, not a prescribed numeric clear-space rule.

Reproduce with `python3 8.0.0.0_tools/generate_logo.py` (requires `pdftocairo` and
`rsvg-convert`). Normal thesis builds use the generated PDFs directly.

## Original JPEG reference

`0.0.0.0_resources/h-brs-logo-reference.jpg` remains unchanged as a reference
(1000 × 400 pixels), downloaded
on 2026-10-18 from the official page's “Original (L)” link:

- https://www.h-brs.de/de/seminararbeiten-praxisberichte-abschlussarbeiten
- https://www.h-brs.de/sites/default/files/teaser/h-brs_logo_fuers_web_erweitert.jpg

The JPEG is no longer included in the thesis.

## Usage and ownership

Rights holder: Hochschule Bonn-Rhein-Sieg. The official page permits student use
for studies, including thesis covers, when recognisable as student work. This
is not a general logo licence. The full bilingual name is retained.

The 2014 manual permits colour, solid-black, and white-on-blue variants. The
2023 guideline supplies RGB 11/161/226 for cyan and prohibits gray versions of
the mark. The earlier oversized decorative circles are separate from these
assets; their continued use does not establish overall design approval.

Local guideline: `0.0.0.0_resources/h-brs-logo-guidelines-2023.pdf`.
