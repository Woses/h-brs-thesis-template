#!/usr/bin/env python3
"""Chromium QA and README screenshots for the configurator (needs websocket-client)."""
import argparse
import base64
import json
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
import urllib.request
import zipfile
import websocket

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / '9.0.0.0_output'
URL = (ROOT / '7.0.0.0_configurator/dist/index.html').as_uri()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default=URL, help='Site URL; defaults to the locally generated site.')
    parser.add_argument('--readme-screenshots', action='store_true', help='Capture documentation screenshots instead of running browser QA.')
    args = parser.parse_args()
    chromium = shutil.which('chromium') or shutil.which('google-chrome')
    if not chromium:
        raise RuntimeError('Chromium is required for browser QA.')
    with tempfile.TemporaryDirectory(prefix='thesis-setup-browser-') as temporary:
        profile = Path(temporary)
        downloads = profile / 'downloads'
        downloads.mkdir()
        with (profile / 'browser.log').open('w') as log:
            browser = subprocess.Popen([chromium, '--headless', '--no-sandbox', '--disable-gpu',
                '--no-first-run', '--disable-background-networking', '--disable-sync',
                '--remote-debugging-port=0', '--remote-allow-origins=*',
                '--user-data-dir=' + str(profile), args.url], stdout=log, stderr=log)
            try:
                for _ in range(100):
                    if (profile / 'DevToolsActivePort').exists():
                        break
                    if browser.poll() is not None:
                        raise RuntimeError((profile / 'browser.log').read_text())
                    time.sleep(.1)
                port = (profile / 'DevToolsActivePort').read_text().splitlines()[0]
                targets = json.load(urllib.request.urlopen('http://127.0.0.1:' + port + '/json/list'))
                page = next(target for target in targets if target['type'] == 'page')
                connection = websocket.create_connection(page['webSocketDebuggerUrl'], timeout=15)
                sequence = 0
                errors = []

                def call(method, params=None):
                    nonlocal sequence
                    sequence += 1
                    connection.send(json.dumps({'id': sequence, 'method': method, 'params': params or {}}))
                    while True:
                        reply = json.loads(connection.recv())
                        if reply.get('method') == 'Runtime.exceptionThrown':
                            errors.append(reply['params'])
                        if reply.get('id') == sequence:
                            assert 'error' not in reply, reply
                            return reply.get('result', {})

                def evaluate(expression):
                    result = call('Runtime.evaluate', {'expression': expression, 'returnByValue': True, 'awaitPromise': True})
                    assert 'exceptionDetails' not in result, result
                    return result.get('result', {}).get('value')

                call('Runtime.enable')
                call('Page.enable')
                call('Browser.setDownloadBehavior', {'behavior': 'allow', 'downloadPath': str(downloads)})
                for _ in range(100):
                    if evaluate("!!document.querySelector('#setting-title') && document.querySelector('#cover').children.length > 2"):
                        break
                    time.sleep(.1)
                if args.readme_screenshots:
                    destination = ROOT / '6.0.0.0_documentation/screenshots'
                    destination.mkdir(parents=True, exist_ok=True)
                    call('Emulation.setDeviceMetricsOverride', {'width':1440, 'height':1150, 'deviceScaleFactor':1, 'mobile':False})

                    def capture(name, selector=None):
                        evaluate('document.fonts.ready')
                        evaluate('new Promise(resolve => setTimeout(resolve, 350))')
                        params = {'format':'png', 'captureBeyondViewport':bool(selector)}
                        if selector:
                            bounds = evaluate("(() => { const r=document.querySelector(%s).getBoundingClientRect(); return {x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}; })()" % json.dumps(selector))
                            params['clip'] = bounds
                        (destination / name).write_bytes(base64.b64decode(call('Page.captureScreenshot', params)['data']))

                    # Keep screenshots reproducible and free of QA fixture text.
                    evaluate("document.getElementById('reset').click();document.getElementById('tab-cover').click();window.scrollTo(0,0)")
                    assert evaluate('document.documentElement.lang') == 'en'
                    capture('configurator-cover.png')
                    evaluate("""const style=document.getElementById('setting-citations');style.value='author-year-etal';style.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('tab-body').click();""")
                    capture('configurator-text.png', '#body-stage')
                    evaluate("""const target=document.getElementById('setting-environment');target.value='overleaf';target.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('setup-section').scrollIntoView();""")
                    capture('configurator-overleaf.png', '#setup-section')
                    assert not errors, errors
                    connection.close()
                    print('Captured three README screenshots from ' + args.url)
                    return
                assert evaluate("document.querySelectorAll('.palette-card').length") == 4
                assert evaluate("document.querySelectorAll('.brand-symbol, .topbar svg, .topbar img').length") == 0
                assert evaluate("Array.from(document.querySelectorAll('[role=tab]')).every(tab => tab.getBoundingClientRect().height >= 48)")
                evaluate("document.querySelector('#tab-cover').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}))")
                assert evaluate("document.querySelector('#tab-body').getAttribute('aria-selected')") == 'true'
                evaluate("document.querySelector('#tab-cover').click()")
                call('Emulation.setDeviceMetricsOverride', {'width': 1440, 'height': 1100, 'deviceScaleFactor': 1, 'mobile': False})
                OUTPUT.mkdir(exist_ok=True)
                (OUTPUT / 'configurator-desktop.png').write_bytes(base64.b64decode(call('Page.captureScreenshot', {'format':'png'})['data']))
                evaluate("""window.setField = (name,value) => {
                    const node = document.getElementById('setting-'+name);
                    if(node.type === 'checkbox') node.checked = value; else node.value = value;
                    node.dispatchEvent(new Event('input',{bubbles:true}));
                }; setField('title','');""")
                assert evaluate("document.getElementById('download').disabled")
                evaluate("setField('author','Ada Lovelace')")
                assert evaluate("document.getElementById('download').disabled")
                evaluate("setField('title','A & B_50% \\\\input{x}')")
                assert not evaluate("document.getElementById('download').disabled")
                evaluate("setField('environment','overleaf')")
                assert evaluate("document.getElementById('setting-distribution').disabled && document.getElementById('setting-runner').disabled")
                assert evaluate("document.getElementById('setup-guide').textContent.includes('User-confirmed: Overleaf')")
                for environment in ['texstudio','vscode','texmaker','cli']:
                    evaluate("setField('environment',%s);setField('engine','xelatex')" % json.dumps(environment))
                    assert evaluate("document.getElementById('setup-guide').textContent.includes('xelatex')")
                    assert not evaluate("document.getElementById('setting-distribution').disabled")
                evaluate("setField('environment','texstudio');setField('distribution','miktex');setField('runner','direct')")
                guide = evaluate("document.getElementById('setup-guide').textContent")
                assert 'bibtex main' in guide and 'py -3' in guide and 'has not been tested' in guide
                evaluate("setField('setupPdf',true);setField('setupConfig',true)")
                evaluate("setField('engine','pdflatex')")
                assert not evaluate("document.getElementById('setting-setupPdf').checked || document.getElementById('setting-setupConfig').checked")
                evaluate("setField('runner','latexmk')")
                assert evaluate("document.getElementById('setup-guide').textContent.includes('latexmk needs Perl')")
                evaluate("setField('environment','overleaf');setField('setupToolchain',true)")
                evaluate("""document.querySelector('[name=palette][value=blue]').click();
                    document.querySelector('[name=circles][value=large]').click();
                    setField('department','social-policy');setField('date','2026-12-14');
                    setField('citations','author-year');setField('font','termes');
                    setField('left',35);document.getElementById('download').click();""")
                for _ in range(100):
                    if (downloads / 'thesis-config.tex').exists():
                        break
                    time.sleep(.1)
                metadata = (downloads / 'thesis-config.tex').read_text()
                assert 'Ada Lovelace' in metadata and '\\UseDepartment{social-policy}' in metadata
                assert '\\&' in metadata and '\\_' in metadata and '\\%' in metadata
                assert '\\textbackslash{}input\\{x\\}' in metadata, metadata
                assert '{plainnat}' in metadata and '{termes}' in metadata
                assert '\\UseBlueCover' in metadata and '\\UseLargeCoverCircles' in metadata
                assert '{\\ThesisBuildEnvironment}{overleaf}' in metadata
                shutil.copy2(downloads / 'thesis-config.tex', OUTPUT / 'configurator-browser-export.tex')
                # The compile test applies only the real downloaded .tex file.
                with zipfile.ZipFile(OUTPUT / 'configurator-browser-export.zip', 'w') as overlay:
                    overlay.writestr('1.0.0.0_config/thesis-config.tex', metadata)
                evaluate("document.getElementById('save').click()")
                for _ in range(100):
                    if (downloads / 'thesis-setup.json').exists():
                        break
                    time.sleep(.1)
                preset = json.loads((downloads / 'thesis-setup.json').read_text())
                assert preset['palette'] == 'blue' and preset['circles'] == 'large'
                assert preset['environment'] == 'overleaf' and preset['setupToolchain']
                evaluate("""document.querySelector('[data-view=files]').click();
                    const select=document.getElementById('file-select');
                    select.value='1.0.0.0_config/thesis-config.tex'; select.dispatchEvent(new Event('change'))""")
                assert evaluate("document.getElementById('file-content').textContent.includes('Ada Lovelace')")
                evaluate("document.querySelector('[data-view=body]').click()")
                assert evaluate("document.getElementById('sample-one').textContent.includes('Scheel (1997)')")
                # Exercise the real file-input handler, including asynchronous import.
                imported = {**preset, 'title': 'Imported thesis', 'palette': 'grayBackground', 'circles': 'small'}
                evaluate("""(() => {
                    const file=new File([JSON.stringify(%s)],'settings.json',{type:'application/json'});
                    const transfer=new DataTransfer();transfer.items.add(file);
                    const input=document.getElementById('import-file');input.files=transfer.files;
                    input.dispatchEvent(new Event('change'));
                })()""" % json.dumps(imported))
                for _ in range(100):
                    if evaluate("document.getElementById('setting-title').value") == 'Imported thesis':
                        break
                    time.sleep(.1)
                assert evaluate("document.getElementById('setting-title').value") == 'Imported thesis'
                assert evaluate("document.getElementById('setting-environment').value") == 'overleaf'
                assert evaluate("document.getElementById('setting-setupToolchain').checked")
                evaluate("setField('title','<img src=x onerror=alert(1)>')")
                assert evaluate("document.querySelectorAll('#cover img').length") == 0
                evaluate("document.getElementById('reset').click();document.getElementById('language').click()")
                assert evaluate('document.documentElement.lang') == 'de'
                evaluate("setField('environment','overleaf')")
                assert evaluate("document.getElementById('setup-guide').textContent.includes('Vom Nutzer bestätigt')")
                assert evaluate("document.getElementById('editor-heading').textContent") == 'Gestalte deine Arbeit.'
                assert evaluate("document.getElementById('setting-title').value") == 'Mechanische Eigenschaften mikroelektronischer Drahtverbindungen'
                assert evaluate("Array.from(document.querySelector('#setting-spacing').options).map(o=>o.value)") == ['1','1.15','1.25','1.5','1.75','2']
                evaluate("setField('background',false);setField('plainPaper','gray')")
                assert evaluate("document.querySelectorAll('#cover circle').length") == 0
                assert evaluate("document.querySelector('#cover rect').getAttribute('fill')") == '#e6e6e6'
                for variant in ['color','white','black','cyan-white']:
                    evaluate("setField('logoVariant',%s)" % json.dumps(variant))
                    assert evaluate("document.querySelector('#cover image').getAttribute('href')") == 'assets/' + variant + '.svg'
                evaluate("setField('title','Meine eigene Arbeit');document.getElementById('language').click()")
                assert evaluate("document.getElementById('setting-title').value") == 'Meine eigene Arbeit'
                assert evaluate('document.documentElement.lang') == 'en'
                evaluate("document.getElementById('language').click();setField('font','calibri');setField('spacing','1.25');setField('citations','author-year-etal');setField('date','2026-12-14');document.getElementById('tab-body').click()")
                assert evaluate("document.querySelector('#body-paper').textContent.includes('Nguyen et al. (2025)')")
                assert evaluate("document.querySelector('#body-paper').textContent.includes('Aufzählungen')")
                assert evaluate("document.querySelectorAll('#body-paper ul li, #body-paper ol li').length") == 6
                assert evaluate("document.querySelector('#body-paper table').rows.length") == 3
                assert evaluate("document.querySelector('#body-paper').style.fontFamily.includes('Calibri')")
                assert evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
                assert evaluate("document.querySelector('#cover').textContent.includes('14. Dezember 2026')")
                (downloads / 'thesis-config.tex').unlink()
                evaluate("document.getElementById('download').click()")
                for _ in range(100):
                    if (downloads / 'thesis-config.tex').exists():
                        break
                    time.sleep(.1)
                german_export = (downloads / 'thesis-config.tex').read_text()
                for expected in ['{\\ThesisLanguage}{de}', '{\\ThesisFontPreset}{calibri}', '{\\ThesisBibliographyStyle}{abbrvnat}', '{\\ThesisPlainPaper}{gray}', '{\\ThesisLogoVariant}{cyan-white}', '14. Dezember 2026', 'Meine eigene Arbeit']:
                    assert expected in german_export, expected
                shutil.copy2(downloads / 'thesis-config.tex', OUTPUT / 'configurator-browser-german.tex')
                with zipfile.ZipFile(OUTPUT / 'configurator-browser-german-export.zip', 'w') as overlay:
                    overlay.writestr('1.0.0.0_config/thesis-config.tex', german_export)
                (OUTPUT / 'configurator-german-text.png').write_bytes(base64.b64decode(call('Page.captureScreenshot', {'format':'png'})['data']))
                evaluate("document.getElementById('tab-cover').click()")
                call('Emulation.setDeviceMetricsOverride', {'width':390,'height':844,'deviceScaleFactor':1,'mobile':True})
                assert evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
                evaluate("document.getElementById('tab-body').click()")
                assert evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
                evaluate("document.getElementById('tab-cover').click()")
                evaluate("document.querySelector('.preview-panel').scrollIntoView()")
                (OUTPUT / 'configurator-mobile.png').write_bytes(base64.b64decode(call('Page.captureScreenshot', {'format':'png'})['data']))
                evaluate("setField('environment','texstudio');setField('distribution','miktex');setField('runner','direct');document.getElementById('setup-section').scrollIntoView()")
                assert evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
                (OUTPUT / 'configurator-mobile-setup.png').write_bytes(base64.b64decode(call('Page.captureScreenshot', {'format':'png'})['data']))
                assert not errors, errors
                connection.close()
                print('Browser QA passed: five setup profiles, compiler-specific commands, checklist persistence/reset, hosted/local controls, DE/EN, actual downloads, imports, validation, accessible tabs and mobile layouts.')
            finally:
                browser.terminate()
                try:
                    browser.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    browser.kill()
                    browser.wait()


if __name__ == '__main__':
    main()
