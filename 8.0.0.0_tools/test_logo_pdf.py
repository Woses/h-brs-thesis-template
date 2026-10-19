#!/usr/bin/env python3
"""Check vector logos against the PDF 1.5 output setting in the Overleaf report."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '9.0.0.0_output/logo-pdf-compatibility'


def main():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    images = []
    for name in ['color', 'black', 'white', 'cyan-white']:
        asset = Path('2.0.0.0_content/figures/h-brs-logo') / (name + '.pdf')
        assert (ROOT / asset).read_bytes().startswith(b'%PDF-1.5'), asset
        for command in [['pdffonts', str(asset)], ['pdfimages', '-list', str(asset)]]:
            result = subprocess.check_output(command, cwd=ROOT, text=True)
            assert len(result.strip().splitlines()) == 2, (asset, result)
        images.append(r'\includegraphics[width=85mm]{' + asset.as_posix() + r'}\clearpage')
    source = OUTPUT / 'logos.tex'
    source.write_text(r'\pdfminorversion=5' + '\n' +
                      r'\documentclass{article}\usepackage{graphicx}\begin{document}' +
                      '\n'.join(images) + r'\end{document}' + '\n')
    result = subprocess.run(['pdflatex', '-interaction=nonstopmode', '-halt-on-error',
                             '-output-directory=' + str(OUTPUT), str(source)],
                            cwd=ROOT, capture_output=True, text=True)
    (OUTPUT / 'validation.log').write_text(result.stdout + result.stderr)
    assert result.returncode == 0, OUTPUT / 'validation.log'
    assert 'PDF inclusion: found PDF version' not in result.stdout, result.stdout
    assert 'pdfTeX warning' not in result.stdout, result.stdout
    print('All four vector logos are PDF 1.5, contain no raster images or fonts, and import without the reported pdfTeX version warning.')


if __name__ == '__main__':
    main()
