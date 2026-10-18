#!/usr/bin/env python3
"""Build or check the thesis using the TeX installation on PATH (Python 3.9+)."""
import argparse
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '9.0.0.0_output'
ENGINES = {'pdflatex': '-pdf', 'lualatex': '-lualatex', 'xelatex': '-xelatex'}


def run(command, **kwargs):
    print('+ ' + ' '.join(map(str, command)), flush=True)
    subprocess.run(command, check=True, cwd=ROOT, **kwargs)


def check(engine, runner):
    required = [engine, 'bibtex'] + (['latexmk'] if runner == 'latexmk' else [])
    missing = []
    for name in required:
        executable = shutil.which(name)
        print(f"[{'x' if executable else ' '}] {name}: {executable or 'not found'}")
        if executable is None:
            missing.append(name)
    if missing:
        raise RuntimeError('Missing executables: ' + ', '.join(missing))
    # Execute version commands as well: an installed wrapper may lack its runtime.
    for name in required:
        result = subprocess.run([name, '--version'], cwd=ROOT, check=True,
                                capture_output=True, text=True)
        lines = (result.stdout + result.stderr).splitlines()
        print(lines[0] if lines else f'{name}: version command succeeded')
    print('Tool checks passed. Run a build to verify packages, fonts, and content.')


def build(engine, runner, rebuild=False):
    check(engine, runner)
    destination = OUTPUT / f'{engine}-{runner}'
    destination.mkdir(parents=True, exist_ok=True)
    common = ['-interaction=nonstopmode', '-halt-on-error', '-file-line-error',
              '-synctex=1']
    if runner == 'latexmk':
        run(['latexmk', ENGINES[engine], *(['-g'] if rebuild else []), *common,
             f'-outdir={destination.relative_to(ROOT).as_posix()}', 'main.tex'])
    else:
        command = [engine, *common, f'-output-directory={destination}', 'main.tex']
        run(command)
        # BibTeX runs beside the auxiliary file; locate the bibliography at ROOT.
        environment = os.environ.copy()
        environment['BIBINPUTS'] = str(ROOT) + os.pathsep + environment.get('BIBINPUTS', '')
        print('+ bibtex main (in output directory)', flush=True)
        subprocess.run(['bibtex', 'main'], cwd=destination, env=environment, check=True)
        run(command)
        run(command)
    log = (destination / 'main.log').read_text(encoding='utf-8', errors='replace')
    unresolved = ['There were undefined references', 'There were undefined citations',
                  'Rerun to get cross-references right', 'Label(s) may have changed']
    if any(message in log for message in unresolved):
        raise RuntimeError('Unresolved references or pending rerun; inspect main.log.')
    if not (destination / 'main.pdf').is_file():
        raise RuntimeError('Build finished without main.pdf.')
    print(f'[x] PDF built: {destination / "main.pdf"}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--engine', choices=ENGINES)
    parser.add_argument('--runner', choices=['latexmk', 'direct'])
    parser.add_argument('--check', action='store_true', help='Check tools without compiling')
    parser.add_argument('--all', action='store_true', help='Check/build all three engines')
    parser.add_argument('--rebuild', action='store_true', help='Force latexmk to rerun after a failed build')
    args = parser.parse_args()
    try:
        unified = ROOT / '1.0.0.0_config/thesis-config.tex'
        if unified.exists():
            config = {}
            source = unified.read_text(encoding='utf-8')
            for key, command in [('engine', 'ThesisBuildEngine'), ('runner', 'ThesisBuildRunner')]:
                match = re.search(r'\\newcommand\{\\' + command + r'\}\{([^{}]+)\}', source)
                if match:
                    config[key] = match.group(1)
        else:
            config = json.loads((ROOT / '1.0.0.0_config/build.json').read_text(encoding='utf-8'))
        engine = args.engine or config['engine']
        runner = args.runner or config['runner']
        if engine not in ENGINES or runner not in ('latexmk', 'direct'):
            raise ValueError('Invalid engine or runner in build.json')
        engines = list(ENGINES) if args.all else [engine]
        results = []
        for selected in engines:
            try:
                if args.check:
                    check(selected, runner)
                else:
                    build(selected, runner, args.rebuild)
                results.append((selected, True, 'Tool check passed' if args.check else 'PDF build passed'))
            except (OSError, RuntimeError, subprocess.CalledProcessError) as error:
                results.append((selected, False, str(error)))
                print(f'[ ] {selected}: {error}', file=sys.stderr)
        OUTPUT.mkdir(exist_ok=True)
        report = ['# Local tool check' if args.check else '# Local build check', '',
                  'Runner: ' + runner, '',
                  *[f'- [{"x" if ok else " "}] {name}: {message}' for name, ok, message in results],
                  '', 'This report does not test Overleaf, the TeXstudio GUI, or another TeX installation.', '']
        (OUTPUT / ('tool-check.md' if args.check else 'build-check.md')).write_text('\n'.join(report), encoding='utf-8')
        return 0 if all(ok for _, ok, _ in results) else 1
    except (OSError, ValueError, KeyError) as error:
        parser.error(str(error))


if __name__ == '__main__':
    sys.exit(main())
