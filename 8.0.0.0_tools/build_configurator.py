#!/usr/bin/env python3
"""Build the offline configurator and a ready-to-host static ZIP. No dependencies."""
import json
from pathlib import Path
import re
import shutil
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / '7.0.0.0_configurator'
DESTINATION = SOURCE / 'dist'
CONFIG = ROOT / '1.0.0.0_config'


def command(text, name, fallback=''):
    match = re.search(r'\\newcommand\{\\' + re.escape(name) + r'\}\{([^\n]*)\}', text)
    return match.group(1) if match else fallback


def main():
    options = (CONFIG / 'options.tex').read_text()
    metadata = (CONFIG / 'metadata.tex').read_text()
    style = (CONFIG / 'style.tex').read_text()
    fields = {'title': 'ThesisTitle', 'author': 'ThesisAuthor', 'type': 'ThesisType', 'degree': 'ThesisDegree', 'programme': 'ThesisProgramme', 'university': 'ThesisUniversity', 'firstExaminer': 'ThesisFirstExaminer', 'secondExaminer': 'ThesisSecondExaminer', 'boardChair': 'ThesisBoardChair'}
    defaults = {key: command(metadata, name) for key, name in fields.items()}
    defaults['date'] = ''  # Blank means LaTeX's compilation date (\today).
    flags = {'twoSided': 'ThesisTwoSided', 'showNotes': 'ShowTemplateNotes', 'declaration': 'ShowDeclaration', 'acknowledgements': 'ShowAcknowledgements', 'listFigures': 'ShowListOfFigures', 'listTables': 'ShowListOfTables', 'glossary': 'ShowGlossary', 'appendix': 'ShowAppendix', 'logo': 'ShowUniversityLogo', 'background': 'ShowTitleBackground'}
    defaults.update({key: bool(re.search(r'^\\' + name + r'true\b', options, re.M)) for key, name in flags.items()})
    selected = re.findall(r'^\\Use(White|Blue|GrayCircles|GrayBackground)Cover\b', options, re.M)
    defaults['palette'] = {'White': 'white', 'Blue': 'blue', 'GrayCircles': 'grayCircles', 'GrayBackground': 'grayBackground'}[selected[-1]]
    defaults['circles'] = 'small' if re.search(r'^\\UseSmallCoverCircles\b', options, re.M) else 'large'
    defaults['department'] = re.findall(r'^\\UseDepartment\{([^}]+)\}', metadata, re.M)[-1]
    defaults.update(json.loads((CONFIG / 'build.json').read_text()))
    for key, name, fallback in [('font','ThesisFontPreset','latin-modern'),('fontSize','ThesisBaseFontSize','12pt'),('spacing','ThesisLineSpacing','1.5'),('paragraphs','ThesisParagraphStyle','indent')]:
        defaults[key] = command(style, name, fallback).removesuffix('pt') if key == 'fontSize' else command(style, name, fallback)
    for key in ['left', 'right', 'top', 'bottom']:
        defaults[key] = float(command(style, 'ThesisMargin' + key.title(), '25mm').removesuffix('mm'))
    defaults['citations'] = {'plain': 'numeric-sorted', 'unsrt': 'numeric-order', 'abbrv': 'numeric-abbreviated', 'plainnat': 'author-year'}[command(style,'ThesisBibliographyStyle','plain')]
    data = {'version': 1, 'defaults': defaults, 'options': options}
    DESTINATION.mkdir(parents=True, exist_ok=True)
    for name in ['index.html','styles.css','app.js','core.js']:
        shutil.copy2(SOURCE / name, DESTINATION / name)
    (DESTINATION / 'data.js').write_text('window.THESIS_SETUP_DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n')
    (DESTINATION / '.nojekyll').touch()
    assets = DESTINATION / 'assets'
    assets.mkdir(exist_ok=True)
    for name in ['color','black','white']:
        shutil.copy2(ROOT / '2.0.0.0_content/figures/h-brs-logo' / (name + '.svg'), assets / (name + '.svg'))
    output = ROOT / '9.0.0.0_output/thesis-configurator-site.zip'
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(DESTINATION.rglob('*')):
            if path.is_file(): archive.write(path, path.relative_to(DESTINATION))
    print('Open: ' + str(DESTINATION / 'index.html'))
    print('Static site archive: ' + str(output))


if __name__ == '__main__':
    main()
