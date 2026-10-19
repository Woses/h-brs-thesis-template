#!/usr/bin/env python3
"""Build and open the local thesis configurator. Binds to loopback only."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
import sys
import webbrowser

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000, help='Local port (0 chooses a free port)')
    parser.add_argument('--no-open', action='store_true', help='Print the URL without opening a browser')
    args = parser.parse_args()
    if not 0 <= args.port <= 65535:
        parser.error('port must be between 0 and 65535')
    subprocess.run([sys.executable, str(ROOT / '8.0.0.0_tools/build_configurator.py')], check=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT / '7.0.0.0_configurator/dist'))
    try:
        with ThreadingHTTPServer(('127.0.0.1', args.port), handler) as server:
            url = 'http://127.0.0.1:' + str(server.server_port) + '/'
            print('\nH-BRS Thesis Template & Configurator: ' + url + '\nPress Ctrl+C to stop.', flush=True)
            if not args.no_open:
                webbrowser.open(url)
            server.serve_forever()
    except KeyboardInterrupt:
        print('\nConfigurator stopped.')
    except OSError as error:
        parser.exit(1, str(error) + '\nTry --port 0 to select a free local port.\n')


if __name__ == '__main__':
    main()
