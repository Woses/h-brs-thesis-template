#!/usr/bin/env python3
"""Extract the guide's vector logo; export transparent SVG/PDF colour variants.

Requires Poppler (pdftocairo) and librsvg (rsvg-convert) only for regeneration.
Normal thesis builds use the committed PDFs and need neither tool nor fonts.
"""
from copy import deepcopy
from pathlib import Path
import subprocess
import tempfile
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / '0.0.0.0_resources/h-brs-corporate-design-2014.pdf'
OUTPUT = ROOT / '2.0.0.0_content/figures/h-brs-logo'
SVG = 'http://www.w3.org/2000/svg'
XLINK = 'http://www.w3.org/1999/xlink'
ET.register_namespace('', SVG)


def tag(name):
    return f'{{{SVG}}}{name}'


def main():
    with tempfile.TemporaryDirectory(prefix='hbrs-logo-') as temporary:
        page = Path(temporary) / 'page.svg'
        # PDF page 7 (printed page 05): approved black logo at the upper left.
        subprocess.run(['pdftocairo', '-f', '7', '-l', '7', '-svg',
                        str(SOURCE), str(page)], check=True)
        document = ET.parse(page).getroot()
    definitions = {node.get('id'): node for node in document.iter() if node.get('id')}
    lettering = ET.Element(tag('g'), id='logo-wordmark')
    glyph_count = 0
    for use in document.iter(tag('use')):
        x, y = float(use.get('x', '0')), float(use.get('y', '0'))
        if 140 < x < 262 and 100 < y < 132:
            glyph = definitions[use.get(f'{{{XLINK}}}href')[1:]]
            group = ET.SubElement(lettering, tag('g'), transform=f'translate({x} {y})')
            for outline in glyph:
                assert outline.tag == tag('path'), 'Expected outlined lettering'
                group.append(deepcopy(outline))
            glyph_count += 1
    assert glyph_count == 52, f'Unexpected source lettering: {glyph_count} glyphs'

    symbol = ET.Element(tag('g'), id='logo-symbol')
    for path in document.iter(tag('path')):
        transform, data = path.get('transform', ''), path.get('d', '')
        if ('83.479549, 109.401601' in transform
                or '109.355701, 109.401601' in transform
                or data.startswith('M 109.355469 109.402344')):
            symbol.append(deepcopy(path))
    assert len(symbol) == 3, 'Expected ring plus filled/stroked disc from the source'

    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, symbol_colour, text_colour in [
        ('color', '#0ba1e2', '#000000'),
        ('black', '#000000', '#000000'),
        ('white', '#ffffff', '#ffffff'),
        ('cyan-white', '#0ba1e2', '#ffffff'),
    ]:
        root = ET.Element(tag('svg'), {
            'width': '85mm', 'height': '21.675mm', 'viewBox': '72 90 200 51',
            'role': 'img', 'aria-label': 'Hochschule Bonn-Rhein-Sieg, University of Applied Sciences',
        })
        ET.SubElement(root, tag('title')).text = 'Hochschule Bonn-Rhein-Sieg'
        ET.SubElement(root, tag('desc')).text = (
            'Vector outlines from the 2014 H-BRS Corporate Design guide, PDF page 7. '
            'Frutiger Bold / Frutiger Light. No raster images, live fonts, or background. '
            'Hochschule Bonn-Rhein-Sieg retains rights to the mark.')
        shapes = deepcopy(symbol)
        for path in shapes:
            for attribute in ('fill', 'stroke'):
                if path.get(attribute) not in (None, 'none'):
                    path.set(attribute, symbol_colour)
        words = deepcopy(lettering)
        words.set('fill', text_colour)
        root.extend([shapes, words])
        ET.indent(root)
        target = OUTPUT / f'{name}.svg'
        ET.ElementTree(root).write(target, encoding='utf-8', xml_declaration=True)
        # pdfTeX/Overleaf may target PDF 1.5; keep included artwork at that level.
        subprocess.run(['rsvg-convert', '--format=pdf1.5', '--output',
                        str(OUTPUT / f'{name}.pdf'), str(target)], check=True)
        print(f'Generated {target.name} and {name}.pdf ({glyph_count} outlined glyphs)')


if __name__ == '__main__':
    main()
