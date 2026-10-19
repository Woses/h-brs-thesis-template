#!/usr/bin/env python3
"""Build the offline configurator and a ready-to-host static ZIP. No dependencies."""
import json
import hashlib
from datetime import datetime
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


def literal_text(value):
    """Decode only the literal escapes emitted by the configurator, without TeX execution."""
    escapes = {r'\textbackslash{}': '\\', r'\textasciitilde{}': '~', r'\textasciicircum{}': '^'}
    escapes.update({'\\' + char: char for char in '{}#$%&_'})
    return re.sub(r'\\(?:textbackslash\{\}|textasciitilde\{\}|textasciicircum\{\}|[{}#$%&_])',
                  lambda match: escapes[match.group(0)], value)


def main():
    options = metadata = style = (CONFIG / 'thesis-config.tex').read_text()
    fields = {'title': 'ThesisTitle', 'author': 'ThesisAuthor', 'type': 'ThesisType', 'degree': 'ThesisDegree', 'programme': 'ThesisProgramme', 'university': 'ThesisUniversity', 'firstExaminer': 'ThesisFirstExaminer', 'secondExaminer': 'ThesisSecondExaminer', 'boardChair': 'ThesisBoardChair'}
    defaults = {key: literal_text(command(metadata, name)) for key, name in fields.items()}
    defaults['date'] = ''  # Blank means LaTeX's compilation date (\today).
    date = command(metadata, 'ThesisSubmissionDate', r'\today')
    if date != r'\today':
        # German dates use locale-independent numeric fields for round trips.
        german_months = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember']
        german = re.fullmatch(r'(\d{1,2})\. (' + '|'.join(german_months) + r') (\d{4})', date)
        if german:
            defaults['date'] = datetime(int(german[3]), german_months.index(german[2]) + 1, int(german[1])).date().isoformat()
        for pattern in ['%B %d, %Y', '%Y-%m-%d']:
            try:
                defaults['date'] = datetime.strptime(date, pattern).date().isoformat()
                break
            except ValueError:
                continue
    flags = {'twoSided': 'ThesisTwoSided', 'showNotes': 'ShowTemplateNotes', 'declaration': 'ShowDeclaration', 'acknowledgements': 'ShowAcknowledgements', 'listFigures': 'ShowListOfFigures', 'listTables': 'ShowListOfTables', 'glossary': 'ShowGlossary', 'appendix': 'ShowAppendix', 'logo': 'ShowUniversityLogo', 'background': 'ShowTitleBackground'}
    defaults.update({key: bool(re.search(r'^\\' + name + r'true\b', options, re.M)) for key, name in flags.items()})
    selected = re.findall(r'^\\Use(White|Blue|GrayCircles|GrayBackground)Cover\b', options, re.M)
    defaults['palette'] = {'White': 'white', 'Blue': 'blue', 'GrayCircles': 'grayCircles', 'GrayBackground': 'grayBackground'}[selected[-1]]
    defaults['circles'] = 'small' if re.search(r'^\\UseSmallCoverCircles\b', options, re.M) else 'large'
    defaults['department'] = re.findall(r'^\\UseDepartment\{([^}]+)\}', metadata, re.M)[-1]
    defaults['engine'] = command(options, 'ThesisBuildEngine', 'pdflatex')
    defaults['runner'] = command(options, 'ThesisBuildRunner', 'latexmk')
    defaults['environment'] = command(options, 'ThesisBuildEnvironment', 'cli')
    defaults['distribution'] = command(options, 'ThesisTeXDistribution', 'tex-live')
    for key, name, fallback in [('language','ThesisLanguage','en'),('plainPaper','ThesisPlainPaper','white'),('coverInk','ThesisCoverInk','auto'),('logoVariant','ThesisLogoVariant','auto')]:
        defaults[key] = command(style, name, fallback)
    for key, name, fallback in [('font','ThesisFontPreset','latin-modern'),('fontSize','ThesisBaseFontSize','12pt'),('spacing','ThesisLineSpacing','1.5'),('paragraphs','ThesisParagraphStyle','indent')]:
        defaults[key] = command(style, name, fallback).removesuffix('pt') if key == 'fontSize' else command(style, name, fallback)
    for key in ['left', 'right', 'top', 'bottom']:
        defaults[key] = float(command(style, 'ThesisMargin' + key.title(), '25mm').removesuffix('mm'))
    defaults['citations'] = {'plain': 'numeric-sorted', 'unsrt': 'numeric-order', 'abbrv': 'numeric-abbreviated', 'plainnat': 'author-year', 'abbrvnat': 'author-year-etal'}[command(style,'ThesisBibliographyStyle','plain')]
    data = {'version': 1, 'defaults': defaults}
    DESTINATION.mkdir(parents=True, exist_ok=True)
    for name in ['index.html','styles.css','app.js','core.js','i18n.js']:
        shutil.copy2(SOURCE / name, DESTINATION / name)
    (DESTINATION / 'data.js').write_text('window.THESIS_SETUP_DATA = ' + json.dumps(data, ensure_ascii=False) + ';\n')
    (DESTINATION / '.nojekyll').touch()
    assets = DESTINATION / 'assets'
    assets.mkdir(exist_ok=True)
    for name in ['color','black','white','cyan-white']:
        shutil.copy2(ROOT / '2.0.0.0_content/figures/h-brs-logo' / (name + '.svg'), assets / (name + '.svg'))
    # Keep each deployed HTML document tied to matching JS, data, and CSS.
    html = (DESTINATION / 'index.html').read_text()
    for name in ['data.js', 'core.js', 'i18n.js', 'app.js', 'styles.css']:
        digest = hashlib.sha256((DESTINATION / name).read_bytes()).hexdigest()[:12]
        html = html.replace('"' + name + '"', '"' + name + '?v=' + digest + '"')
    (DESTINATION / 'index.html').write_text(html)
    output = ROOT / '9.0.0.0_output/thesis-configurator-site.zip'
    output.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(output, 'w', zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(DESTINATION.rglob('*')):
            if path.is_file(): archive.write(path, path.relative_to(DESTINATION))
    print('Open: ' + str(DESTINATION / 'index.html'))
    print('Static site archive: ' + str(output))


if __name__ == '__main__':
    main()
