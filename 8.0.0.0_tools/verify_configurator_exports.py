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
    args = parser.parse_args()
    subprocess.run(['node', str(ROOT / '8.0.0.0_tools/test_configurator.cjs')], check=True)
    for profile in args.profiles:
        if profile not in ['default', 'authorYear', 'review', 'abbreviated', 'browser']:
            parser.error('Unknown fixture: ' + profile)
        archive = ROOT / '9.0.0.0_output/configurator-browser-export.zip' if profile == 'browser' else Path('/tmp/thesis-config-fixtures') / (profile + '.zip')
        for engine in args.engines:
            destination = ROOT / '9.0.0.0_output/configurator-validation' / (profile + '-' + engine)
            destination.mkdir(parents=True, exist_ok=True)
            for name in ['main.tex','latexmkrc']:
                shutil.copy2(ROOT / name, destination / name)
            for name in ['1.0.0.0_config','1.0.0.1_front_matter','2.0.0.0_content','3.0.0.0_back_matter','4.0.0.0_bibliography']:
                shutil.copytree(ROOT / name, destination / name, dirs_exist_ok=True)
            with zipfile.ZipFile(archive) as overlay:
                assert overlay.testzip() is None
                overlay.extractall(destination)
            flag = {'pdflatex':'-pdf','lualatex':'-lualatex','xelatex':'-xelatex'}[engine]
            with (destination / 'validation.log').open('w') as log:
                result = subprocess.run(['latexmk',flag,'-interaction=nonstopmode','-halt-on-error','main.tex'], cwd=destination, stdout=log, stderr=subprocess.STDOUT)
            assert result.returncode == 0, destination / 'validation.log'
            log = (destination / 'main.log').read_text(errors='replace')
            for unresolved in ['There were undefined citations','There were undefined references','Rerun to get cross-references right','Overfull \\hbox']:
                assert unresolved not in log, (destination, unresolved)
            print(profile + ' / ' + engine + ': PDF compiled, references resolved, no overfull horizontal boxes.', flush=True)


if __name__ == '__main__':
    main()
