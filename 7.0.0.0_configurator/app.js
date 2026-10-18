(function () {
  'use strict';
  const C = window.ThesisConfig, data = window.THESIS_SETUP_DATA;
  let state = C.normalize(data.defaults, data.defaults), generated = {}, activeView = 'cover';
  const $ = id => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function status(text, error = false) { $('status').textContent = text; $('status').classList.toggle('error', error); }
  function field(target, key, label, choices, hint, type = 'text') {
    const wrapper = el('label', 'field', label), input = el(choices ? 'select' : type === 'textarea' ? 'textarea' : 'input');
    input.id = 'setting-' + key; input.name = key; input.dataset.key = key;
    if (choices) {
      for (const [value, text] of Object.entries(choices)) input.append(new Option(text, value));
    } else if (type !== 'textarea') input.type = type;
    if (type === 'number') { input.min = '15'; input.max = '45'; input.step = '1'; }
    if (type === 'text' || type === 'textarea') input.maxLength = 1500;
    wrapper.append(input);
    if (hint) wrapper.append(el('small', '', hint));
    $(target).append(wrapper);
  }
  function toggle(target, key, label, hint) {
    const wrapper = el('label', 'toggle-row'), text = el('span', '', label), input = el('input');
    input.type = 'checkbox'; input.dataset.key = key; input.id = 'setting-' + key; input.name = key;
    if (hint) text.append(el('small', '', hint));
    wrapper.append(text, input); $(target).append(wrapper);
  }
  for (const [key, palette] of Object.entries(C.palettes)) {
    const label = el('label', 'palette-card'), input = el('input'), art = el('div', 'palette-art');
    input.type = 'radio'; input.name = 'palette'; input.value = key; input.dataset.key = 'palette';
    art.style.setProperty('--p', palette.paper); art.style.setProperty('--s', palette.shape);
    const caption = el('span', 'palette-caption', palette.label); caption.append(el('i', '', '✓'));
    label.append(input, art, caption); $('palettes').append(label);
  }
  document.querySelectorAll('[name=circles]').forEach(input => input.dataset.key = 'circles');
  field('appearance-fields', 'department', 'Department', C.departments);
  toggle('appearance-fields', 'logo', 'University logo', 'Transparent vector artwork, matched to the cover.');
  toggle('appearance-fields', 'background', 'Circle artwork', 'Turn off for a plain white cover.');
  const metadata = [
    ['title', 'Thesis title', 'textarea'], ['author', 'Author'], ['type', 'Thesis type'],
    ['degree', 'Academic degree'], ['programme', 'Degree programme'], ['university', 'University'],
    ['date', 'Submission date', 'date'], ['firstExaminer', 'First examiner'], ['secondExaminer', 'Second examiner'], ['boardChair', 'Examination board chair']
  ];
  for (const [key, label, type] of metadata) field('metadata-fields', key, label, null, key === 'date' ? 'Leave blank to use the compilation date (LaTeX’s today).' : undefined, type || 'text');
  for (const [key, label, hint] of [
    ['twoSided', 'Two-sided document'], ['showNotes', 'Template notes', 'Disable before submission.'],
    ['declaration', 'Declaration of authorship'], ['acknowledgements', 'Acknowledgements'],
    ['listFigures', 'List of figures'], ['listTables', 'List of tables'], ['glossary', 'Symbols & abbreviations'], ['appendix', 'Appendix']
  ]) toggle('feature-fields', key, label, hint);
  field('style-fields', 'font', 'Body font', { 'latin-modern': 'Latin Modern · classic serif', sans: 'Latin Modern Sans · sans serif', termes: 'TeX Gyre Termes · Times-like serif' });
  field('style-fields', 'fontSize', 'Base font size', { 10: '10 pt', 11: '11 pt', 12: '12 pt' });
  field('style-fields', 'spacing', 'Line spacing', { 1: 'Single', '1.15': '1.15', '1.5': 'One and a half', 2: 'Double' });
  field('style-fields', 'paragraphs', 'Paragraphs', { indent: 'Indented first line', spaced: 'Space between paragraphs' });
  for (const side of ['left', 'right', 'top', 'bottom']) field('margin-fields', side, side[0].toUpperCase() + side.slice(1), null, undefined, 'number');
  field('build-fields', 'citations', 'Citation & bibliography style', { 'numeric-sorted': 'Numeric · alphabetical bibliography (plain)', 'numeric-order': 'Numeric · order of citation (unsrt)', 'numeric-abbreviated': 'Numeric · abbreviated first names (abbrv)', 'author-year': 'Author–year · alphabetical (plainnat)' }, 'BibTeX + natbib. These are supported presets, not a claim of APA, IEEE, or another publication standard.');
  field('build-fields', 'engine', 'LaTeX compiler', { pdflatex: 'pdfLaTeX', lualatex: 'LuaLaTeX', xelatex: 'XeLaTeX' });
  field('build-fields', 'runner', 'Build method', { latexmk: 'latexmk · automatic passes', direct: 'Direct compiler + BibTeX' }, 'Applies to the Python helper. Choose the compiler separately in Overleaf or TeXstudio.');
  function syncControls() {
    document.querySelectorAll('[data-key]').forEach(input => {
      const value = state[input.dataset.key];
      if (input.type === 'radio') input.checked = input.value === value;
      else if (input.type === 'checkbox') input.checked = value;
      else input.value = value;
    });
  }
  const NS = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, parent) {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
    (parent || $('cover')).append(node); return node;
  }
  function block(x, y, width, height, className, text, colour) {
    const object = svg('foreignObject', { x, y, width, height });
    const div = document.createElementNS('http://www.w3.org/1999/xhtml', 'div');
    div.className = 'cover-block ' + (className || ''); div.style.color = colour;
    if (text !== undefined) div.textContent = text;
    object.append(div); return div;
  }
  function add(parent, className, text) { const child = el('div', className, text); parent.append(child); return child; }
  function renderCover() {
    const s = state, palette = C.palettes[s.palette], paper = s.background ? palette.paper : '#fff', ink = s.background ? palette.ink : '#141b20';
    $('cover').replaceChildren();
    svg('title', {}).textContent = `${s.title}, ${s.author}. ${palette.label}, ${s.circles} circles.`;
    svg('rect', { width: 210, height: 297, fill: paper });
    if (s.background) {
      const small = s.circles === 'small', r = small ? 69 : 93, y = small ? 148.5 : 144;
      svg('circle', { cx: 0, cy: y, r, fill: palette.shape });
      svg('circle', { cx: 0, cy: y, r: small ? 41.4 : 54, fill: paper });
      svg('circle', { cx: small ? 210 : 211, cy: small ? 148.5 : 143, r, fill: palette.shape });
    }
    const logo = !s.background ? 'color' : palette.logo;
    if (s.logo) svg('image', { x: 20, y: 6, width: 85, height: 21.675, href: `assets/${logo}.svg` });
    else block(24, 11.7, 77, 25, 'cover-hidden-university', s.university, ink);
    if (s.department !== 'none') {
      const department = block(112, 11.7, 77, 25, 'cover-department', undefined, ink);
      add(department, '', 'Department of'); add(department, '', C.departments[s.department]);
    }
    const upper = block(18, s.circles === 'small' ? 52 : 37, 174, 75, '', undefined, ink);
    upper.style.fontFamily = s.font === 'sans' ? 'Arial, sans-serif' : s.font === 'termes' ? '"Times New Roman", serif' : 'Georgia, serif';
    const pt = 25.4 / 72, baseSize = Number(s.fontSize), smallSize = baseSize === 12 ? 10.95 : baseSize === 11 ? 10 : 9;
    const titleSize = baseSize === 12 ? 17.28 : 14.4;
    add(upper, 'cover-type', s.type).style.fontSize = baseSize * pt + 'px';
    const title = add(upper, 'cover-title', s.title); title.style.fontSize = titleSize * pt + 'px'; title.style.lineHeight = titleSize * pt * 1.2 + 'px';
    add(upper, 'cover-by', 'by').style.fontSize = smallSize * pt + 'px';
    add(upper, 'cover-author', s.author);
    add(upper, 'cover-date', 'Submitted on ' + C.dateLabel(s.date)).style.fontSize = smallSize * pt + 'px';
    const lower = block(15, s.circles === 'small' ? 217 : 222, 180, 40, '', undefined, ink);
    const intro = add(lower, 'cover-intro'), introText = el('span', s.background && s.palette === 'blue' ? 'cover-backing' : '', 'In partial fulfilment of the requirements for the degree of');
    intro.style.fontSize = smallSize * pt + 'px';
    intro.append(introText); add(lower, 'cover-degree', s.degree); add(lower, 'cover-in', 'in');
    add(lower, 'cover-programme', s.programme).style.fontSize = baseSize * pt + 'px';
    for (const [x, heading, name] of [[17, 'First examiner:', s.firstExaminer], [113, 'Second examiner:', s.secondExaminer]]) {
      const examiner = block(x, 260, 80, 30, 'cover-examiner', undefined, ink);
      add(examiner, '', heading); examiner.append(el('strong', '', name));
    }
    $('selection-label').textContent = `${palette.label} / ${s.circles} circles`;
  }
  function renderBody() {
    const s = state, article = $('body-paper');
    article.style.fontFamily = s.font === 'sans' ? 'Arial, sans-serif' : s.font === 'termes' ? '"Times New Roman", serif' : 'Georgia, serif';
    article.style.fontSize = (Number(s.fontSize) * 0.94) + 'px'; article.style.lineHeight = s.spacing;
    article.style.padding = `${s.top / 297 * 100}% ${s.right / 210 * 100}% ${s.bottom / 297 * 100}% ${s.left / 210 * 100}%`;
    article.querySelectorAll('p').forEach(p => { p.style.textIndent = s.paragraphs === 'indent' ? '1.5em' : '0'; p.style.marginBottom = s.paragraphs === 'spaced' ? '1.1em' : '.35em'; });
    const authorYear = s.citations === 'author-year';
    $('sample-one').textContent = 'Wire bonding connects microelectronic chips to other components and package terminals. The choice of material influences the performance of the connection, as described in ' + (authorYear ? 'Scheel (1997).' : '[1].');
    $('sample-two').textContent = 'This sample illustrates your body font, paragraph treatment, and citation style. Page margins and line spacing can be adjusted to match the requirements of your supervisor.';
    $('sample-reference').textContent = authorYear ? 'Scheel, W. (1997). Baugruppentechnologie der Elektronik. Verlag Technik GmbH Berlin.' : '[1] W. Scheel. Baugruppentechnologie der Elektronik. Verlag Technik GmbH Berlin, 1997.';
  }
  function renderFiles() {
    const selected = $('file-select').value;
    $('file-select').replaceChildren();
    Object.keys(generated).forEach(name => $('file-select').append(new Option(name, name)));
    if (Object.hasOwn(generated, selected)) $('file-select').value = selected;
    $('file-content').textContent = generated[$('file-select').value];
  }
  function render() {
    generated = C.files(state, data); renderCover(); renderBody(); renderFiles();
    $('download').disabled = false;
  }
  $('settings').addEventListener('input', event => {
    const input = event.target, key = input.dataset.key;
    if (!key || (input.type === 'radio' && !input.checked)) return;
    try {
      const candidate = { ...state };
      document.querySelectorAll('[data-key]').forEach(control => {
        if (control.type !== 'radio' || control.checked) candidate[control.dataset.key] = control.type === 'checkbox' ? control.checked : control.value;
      });
      state = C.normalize(candidate, data.defaults);
      $('format-preset').value = ''; render(); status('Preview updated. Download to apply these settings to your thesis.');
    } catch (error) { $('download').disabled = true; status(error.message, true); }
  });
  $('format-preset').addEventListener('change', event => {
    const presets = { standard: { fontSize: '12', spacing: '1.5', left: 25, right: 25, top: 25, bottom: 25 }, compact: { fontSize: '11', spacing: '1.15', left: 25, right: 25, top: 25, bottom: 25 }, review: { fontSize: '12', spacing: '2', left: 35, right: 25, top: 25, bottom: 25 } };
    if (!presets[event.target.value]) return;
    state = C.normalize({ ...state, ...presets[event.target.value] }, data.defaults); syncControls(); render(); status('Formatting preset applied. You can adjust every value.');
  });
  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type })), link = el('a');
    link.href = url; link.download = name; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  $('download').addEventListener('click', () => { download('thesis-config.tex', generated['1.0.0.0_config/thesis-config.tex'], 'text/plain;charset=utf-8'); status('Downloaded thesis-config.tex. Replace 1.0.0.0_config/thesis-config.tex in your project, then compile main.tex.'); });
  $('save').addEventListener('click', () => { if ($('download').disabled) { status('Please correct the invalid field first.', true); return; } download('thesis-setup.json', generated['thesis-setup.json'], 'application/json'); status('Settings saved. Import this JSON to continue editing later.'); });
  $('import').addEventListener('click', () => $('import-file').click());
  $('import-file').addEventListener('change', async event => {
    const file = event.target.files[0]; if (!file) return;
    try {
      if (file.size > 100000) throw new Error('Choose a settings JSON file smaller than 100 KB.');
      const candidate = JSON.parse(await file.text());
      if (candidate.version !== 1) throw new Error('This settings file has an unsupported version.');
      state = C.normalize(candidate, data.defaults); syncControls(); render(); status('Settings imported.');
    } catch (error) { status('Import failed: ' + error.message, true); }
    event.target.value = '';
  });
  $('reset').addEventListener('click', () => { state = C.normalize(data.defaults, data.defaults); $('format-preset').value = ''; syncControls(); render(); status('Restored the defaults from your thesis project.'); });
  $('file-select').addEventListener('change', () => $('file-content').textContent = generated[$('file-select').value]);
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    activeView = button.dataset.view;
    for (const view of ['cover', 'body', 'files']) $(view + '-stage').hidden = view !== activeView;
    document.querySelectorAll('[data-view]').forEach(tab => { tab.classList.toggle('active', tab === button); tab.setAttribute('aria-selected', String(tab === button)); tab.tabIndex = tab === button ? 0 : -1; });
    $('preview-label').textContent = activeView === 'cover' ? 'A4 · Cover' : activeView === 'body' ? 'A4 · Illustrative text layout' : 'Your download · Exact file contents';
  }));
  const tabs = Array.from(document.querySelectorAll('[data-view]'));
  tabs.forEach((tab, index) => tab.addEventListener('keydown', event => {
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
    if (next !== null) { event.preventDefault(); tabs[next].focus(); tabs[next].click(); }
  }));
  syncControls(); render();
})();
