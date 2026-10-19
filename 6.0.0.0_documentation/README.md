# Documentation and screenshots

- [Cover configuration](COVER.md): colours, circle sizes, departments, vectors
  and optional preview entry points.
- [Build and editor setup](BUILD.md): local commands, Overleaf and editor setup.
- [Configurator guide](../7.0.0.0_configurator/README.md): all settings, exports,
  offline use and hosting.
- [Compatibility results](../COMPATIBILITY.md): executed checks and the user's
  Overleaf build report.

## Refresh the README screenshots

The three PNGs in `screenshots/` were captured from the published GitHub Pages
site on 2026-10-19, using the English interface and example metadata. They show
the actual UI, not generated mock-ups. The text sample uses the `et al.` preset;
the setup screenshot selects Overleaf.

Requires Chromium and Python's `websocket-client`:

```sh
python3 8.0.0.0_tools/test_configurator_browser.py --url https://woses.github.io/h-brs-thesis-template/ --readme-screenshots
```

For local captures, build the configurator and omit `--url`. The screenshot
mode only captures images; omit `--readme-screenshots` to run browser QA.
Images are captured directly through Chromium without modifying the site UI.
