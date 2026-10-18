#!/usr/bin/env python3
"""Local Chromium QA for the offline configurator (needs websocket-client)."""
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
                '--user-data-dir=' + str(profile), URL], stdout=log, stderr=log)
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
                assert evaluate("document.querySelectorAll('.palette-card').length") == 4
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
                evaluate("""document.querySelector('[name=palette][value=blue]').click();
                    document.querySelector('[name=circles][value=large]').click();
                    setField('department','social-policy');setField('date','2026-12-14');
                    setField('citations','author-year');setField('font','termes');
                    setField('left',35);document.getElementById('download').click();""")
                for _ in range(100):
                    if (downloads / 'thesis-configuration.zip').exists():
                        break
                    time.sleep(.1)
                with zipfile.ZipFile(downloads / 'thesis-configuration.zip') as archive:
                    assert archive.testzip() is None
                    metadata = archive.read('1.0.0.0_config/metadata.tex').decode()
                    assert 'Ada Lovelace' in metadata and '\\UseDepartment{social-policy}' in metadata
                    assert '\\&' in metadata and '\\_' in metadata and '\\%' in metadata
                    assert '\\textbackslash{}input\\{x\\}' in metadata, metadata
                    style = archive.read('1.0.0.0_config/style.tex').decode()
                    assert '{plainnat}' in style and '{termes}' in style
                    preset = json.loads(archive.read('thesis-setup.json'))
                    assert preset['palette'] == 'blue' and preset['circles'] == 'large'
                    # Retain this actual browser export for a later compile check.
                    shutil.copy2(downloads / 'thesis-configuration.zip', OUTPUT / 'configurator-browser-export.zip')
                evaluate("""document.querySelector('[data-view=files]').click();
                    const select=document.getElementById('file-select');
                    select.value='1.0.0.0_config/metadata.tex'; select.dispatchEvent(new Event('change'))""")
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
                evaluate("setField('title','<img src=x onerror=alert(1)>')")
                assert evaluate("document.querySelectorAll('#cover img').length") == 0
                evaluate("document.getElementById('reset').click();document.querySelector('[data-view=cover]').click()")
                call('Emulation.setDeviceMetricsOverride', {'width':390,'height':844,'deviceScaleFactor':1,'mobile':True})
                assert evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1')
                evaluate("document.querySelector('.preview-panel').scrollIntoView()")
                (OUTPUT / 'configurator-mobile.png').write_bytes(base64.b64decode(call('Page.captureScreenshot', {'format':'png'})['data']))
                assert not errors, errors
                connection.close()
                print('Browser QA passed: controls, invalid fields, download ZIP, JSON import, files, citations, escaping, desktop and mobile.')
            finally:
                browser.terminate()
                try:
                    browser.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    browser.kill()
                    browser.wait()


if __name__ == '__main__':
    main()
