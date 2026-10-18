#!/usr/bin/env python3
"""Compile configurator fixture ZIPs in isolated copies of the thesis."""
import argparse
from pathlib import Path
import shutil
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--profiles', nargs='+', default=['default', 'authorYear', 'review', 'abbreviated'])
    parser.add_argument('--engines', nargs='+', choices=['pdflatex', 'lualatex', 'xelatex'], default=['pdflatex'])
    parser.add_argument('--portable-fonts', action='store_true', help='Simulate missing system fonts in isolated copies.')
    args = parser.parse_args()
    subprocess.run(['node', str(ROOT / '8.0.0.0_tools/test_configurator.cjs')], check=True)
    for profile in args.profiles:
        if profile not in ['default', 'authorYear', 'review', 'abbreviated', 'browser', 'browserGerman', 'germanArial', 'germanTimes', 'germanCalibri']:
            parser.error('Unknown fixture: ' + profile)
        browser_archives = {'browser': 'configurator-browser-export.zip', 'browserGerman': 'configurator-browser-german-export.zip'}
        archive = ROOT / '9.0.0.0_output' / browser_archives[profile] if profile in browser_archives else Path('/tmp/thesis-config-fixtures') / (profile + '.zip')
        for engine in args.engines:
            destination = ROOT / '9.0.0.0_output/configurator-validation' / (profile + '-' + engine + ('-portable' if args.portable_fonts else ''))
            destination.mkdir(parents=True, exist_ok=True)
            for name in ['main.tex','latexmkrc']:
                shutil.copy2(ROOT / name, destination / name)
            for name in ['1.0.0.0_config','1.0.0.1_front_matter','2.0.0.0_content','3.0.0.0_back_matter','4.0.0.0_bibliography']:
                shutil.copytree(ROOT / name, destination / name, dirs_exist_ok=True)
            with zipfile.ZipFile(archive) as overlay:
                assert overlay.testzip() is None
                overlay.extractall(destination)
            if args.portable_fonts:
                packages = destination / '1.0.0.0_config/packages.tex'
                packages.write_text(packages.read_text().replace(r'\IfFontExistsTF{#1}', r'\IfFontExistsTF{ThesisMissingFontForValidation}'))
            if profile.startswith('german'):
                # Exercise real natbib shortening, not only the browser mock-up.
                with (destination / '4.0.0.0_bibliography/references.bib').open('a') as bib:
                    bib.write('\n@book{ValidationMany, author={Anna Alpha and Ben Beta and Cara Gamma}, title={Validation fixture}, year={2025}, publisher={Test}}\n')
                with (destination / '2.0.0.0_content/03_methods.tex').open('a') as content:
                    sample = r'\cite{ValidationMany}' if profile == 'germanTimes' else r'\citet{ValidationMany}; \citep{ValidationMany}; \citet*{ValidationMany}'
                    content.write('\nValidation: ' + sample + '.\n')
            flag = {'pdflatex':'-pdf','lualatex':'-lualatex','xelatex':'-xelatex'}[engine]
            with (destination / 'validation.log').open('w') as log:
                result = subprocess.run(['latexmk',flag,'-g','-interaction=nonstopmode','-halt-on-error','main.tex'], cwd=destination, stdout=log, stderr=subprocess.STDOUT)
            assert result.returncode == 0, destination / 'validation.log'
            log = (destination / 'main.log').read_text(errors='replace')
            for unresolved in ['There were undefined citations','There were undefined references','Author undefined for citation','Rerun to get cross-references right','Overfull \\hbox','Missing character:']:
                assert unresolved not in log, (destination, unresolved)
            if profile.startswith('german') or profile == 'browserGerman':
                pdf_text = subprocess.check_output(['pdftotext', str(destination / 'main.pdf'), '-'], text=True)
                for expected in ['Inhaltsverzeichnis', 'Einleitung', 'Erstprüfer', 'Danksagung']:
                    assert expected in pdf_text, (destination, expected)
                if profile.startswith('german') and profile != 'germanTimes':
                    assert 'Alpha et al.' in pdf_text, destination
                if args.portable_fonts and engine != 'pdflatex':
                    assert 'not installed; using' in log, destination
            print(profile + ' / ' + engine + ': PDF compiled, references resolved, no overfull horizontal boxes.', flush=True)


if __name__ == '__main__':
    main()
