(function () {
  'use strict';
  const C = window.ThesisConfig, data = window.THESIS_SETUP_DATA;
  let state = C.normalize(data.defaults, data.defaults), generated = {}, activeView = 'cover';
  const t = text => state.language === 'de' ? (window.ThesisI18n.de[text] || text) : text;
  // Remember original static text nodes once; user input is never translated.
  const staticText = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.textContent.trim() && !['SCRIPT', 'STYLE'].includes(node.parentElement.tagName)) staticText.push([node, node.textContent]);
  }
  const $ = id => document.getElementById(id);
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  function status(text, error = false) { $('status').textContent = t(text); $('status').classList.toggle('error', error); }
  function errorText(error) {
    const message = error.message;
    if (state.language !== 'de') return message;
    if (message.endsWith(' cannot be empty.')) return 'Das Feld „' + t(metadata.find(([key]) => key === message.split(' ')[0])?.[1] || message.split(' ')[0]) + '“ darf nicht leer sein.';
    if (message.startsWith('Invalid ')) return 'Ungültige Einstellung: ' + message.slice(8);
    if (error instanceof SyntaxError) return 'Die Datei enthält kein gültiges JSON.';
    return t(message);
  }
  function field(target, key, label, choices, hint, type = 'text') {
    const wrapper = el('label', 'field', t(label)), input = el(choices ? 'select' : type === 'textarea' ? 'textarea' : 'input');
    input.id = 'setting-' + key; input.name = key; input.dataset.key = key;
    if (choices) {
      for (const [value, text] of Array.isArray(choices) ? choices : Object.entries(choices)) input.append(new Option(t(text), value));
    } else if (type !== 'textarea') input.type = type;
    if (type === 'number') { input.min = '15'; input.max = '45'; input.step = '1'; }
    if (type === 'text' || type === 'textarea') input.maxLength = 1500;
    wrapper.append(input);
    if (hint) wrapper.append(el('small', '', t(hint)));
    $(target).append(wrapper);
  }
  function toggle(target, key, label, hint) {
    const wrapper = el('label', 'toggle-row'), text = el('span', '', t(label)), input = el('input');
    input.type = 'checkbox'; input.dataset.key = key; input.id = 'setting-' + key; input.name = key;
    if (hint) text.append(el('small', '', t(hint)));
    wrapper.append(text, input); $(target).append(wrapper);
  }
  const metadata = [
    ['title', 'Thesis title', 'textarea'], ['author', 'Author'], ['type', 'Thesis type'],
    ['degree', 'Academic degree'], ['programme', 'Degree programme'], ['university', 'University'],
    ['date', 'Submission date', 'date'], ['firstExaminer', 'First examiner'], ['secondExaminer', 'Second examiner'], ['boardChair', 'Examination board chair']
  ];
  function buildControls() {
    for (const id of ['palettes', 'appearance-fields', 'metadata-fields', 'feature-fields', 'style-fields', 'margin-fields', 'build-fields', 'environment-fields', 'setup-checks']) $(id).replaceChildren();
    for (const [key, palette] of Object.entries(C.palettes)) {
      const label = el('label', 'palette-card'), input = el('input'), art = el('div', 'palette-art');
      input.type = 'radio'; input.name = 'palette'; input.value = key; input.dataset.key = 'palette';
      art.style.setProperty('--p', palette.paper); art.style.setProperty('--s', palette.shape);
      const caption = el('span', 'palette-caption', t(palette.label)); caption.append(el('i', '', '✓'));
      label.append(input, art, caption); $('palettes').append(label);
    }
    document.querySelectorAll('[name=circles]').forEach(input => input.dataset.key = 'circles');
    field('appearance-fields', 'department', 'Department', C.departments);
    toggle('appearance-fields', 'logo', 'University logo', 'Transparent vector artwork, matched to the cover.');
    toggle('appearance-fields', 'background', 'Circle artwork', 'Disable circles to use the plain background colour below.');
    field('appearance-fields', 'plainPaper', 'Plain cover background', { white: 'White', gray: 'Light gray', cyan: 'Cyan' });
    field('appearance-fields', 'coverInk', 'Cover text colour', { auto: 'Automatic', black: 'Black', white: 'White' });
    field('appearance-fields', 'logoVariant', 'Logo symbol + lettering', { auto: 'Automatic', color: 'Cyan + black', white: 'White + white', black: 'Black + black', 'cyan-white': 'Cyan + white' }, 'These colours apply to the logo only; cover text is controlled separately.');
    for (const [key, label, type] of metadata) field('metadata-fields', key, label, null, key === 'date' ? 'Leave blank to use the compilation date (LaTeX’s today).' : undefined, type || 'text');
    for (const [key, label, hint] of [
      ['twoSided', 'Two-sided document'], ['showNotes', 'Template notes', 'Disable before submission.'],
      ['declaration', 'Declaration of authorship'], ['acknowledgements', 'Acknowledgements'],
      ['listFigures', 'List of figures'], ['listTables', 'List of tables'], ['glossary', 'Symbols & abbreviations'], ['appendix', 'Appendix']
    ]) toggle('feature-fields', key, label, hint);
    field('style-fields', 'font', 'Body font', { 'latin-modern': 'Latin Modern · classic serif', sans: 'Latin Modern Sans · sans serif', termes: 'TeX Gyre Termes · Times-like serif', arial: 'Arial', 'times-new-roman': 'Times New Roman', calibri: 'Calibri · classic' }, 'Original Microsoft fonts require LuaLaTeX/XeLaTeX and an installed font. Otherwise: Arial → TeX Gyre Heros, Times New Roman → TeX Gyre Termes, Calibri → Carlito. Logo and department fonts stay separate.');
    field('style-fields', 'fontSize', 'Base font size', { 10: '10 pt', 11: '11 pt', 12: '12 pt' });
    field('style-fields', 'spacing', 'Line spacing', [['1', 'Single'], ['1.15', '1.15'], ['1.25', '1.25'], ['1.5', 'One and a half'], ['1.75', '1.75'], ['2', 'Double']], 'Ascending baseline multipliers: 1, 1.15, 1.25, 1.5, 1.75, 2.');
    field('style-fields', 'paragraphs', 'Paragraphs', { indent: 'Indented first line', spaced: 'Space between paragraphs' });
    for (const side of ['left', 'right', 'top', 'bottom']) field('margin-fields', side, side[0].toUpperCase() + side.slice(1), null, undefined, 'number');
    field('build-fields', 'citations', 'Citation & bibliography style', { 'numeric-sorted': 'Numeric · alphabetical bibliography (plain)', 'numeric-order': 'Numeric · order of citation (unsrt)', 'numeric-abbreviated': 'Numeric · abbreviated first names (abbrv)', 'author-year': 'Author–year · alphabetical (plainnat)', 'author-year-etal': 'Author–year · et al. / initials (abbrvnat)' }, 'BibTeX + natbib. The et al. preset shortens citations with three or more authors and abbreviates given names in the bibliography.');
    field('build-fields', 'engine', 'LaTeX compiler', { pdflatex: 'pdfLaTeX', lualatex: 'LuaLaTeX', xelatex: 'XeLaTeX' });
    field('build-fields', 'runner', 'Build method', { latexmk: 'latexmk · automatic passes', direct: 'Direct compiler + BibTeX' }, 'Applies to the Python helper. Choose the compiler separately in Overleaf or TeXstudio.');
    field('environment-fields', 'environment', 'Where will you compile?', C.environments);
    field('environment-fields', 'distribution', 'Local TeX distribution', C.distributions, 'An editor uses a TeX distribution. Overleaf provides its own TeX Live; this local selection does not change Overleaf.');
    for (const [key, label] of [
      ['setupToolchain', 'Project imported or local TeX tools installed'], ['setupCompiler', 'Compiler selected in the editor'],
      ['setupConfig', 'Downloaded configuration replaced'], ['setupPdf', 'PDF and references checked after a full build']
    ]) toggle('setup-checks', key, label);
  }
  function renderSetup() {
    const s = state, guide = $('setup-guide'), hosted = s.environment === 'overleaf';
    const compiler = {pdflatex:'pdfLaTeX',lualatex:'LuaLaTeX',xelatex:'XeLaTeX'}[s.engine];
    guide.replaceChildren();
    $('setting-distribution').disabled = hosted;
    $('setting-runner').disabled = hosted;
    guide.append(el('h3', '', t(C.environments[s.environment])));
    const steps = hosted ? [
      'Import the template ZIP into Overleaf, keeping main.tex at the project root.',
      'Replace 1.0.0.0_config/thesis-config.tex with your download.',
      'Open project settings and select main.tex as the main document.',
      'Select the compiler shown below in the project settings, then recompile.'
    ] : s.environment === 'texstudio' ? [
      'Install the selected TeX distribution and open main.tex in TeXstudio.',
      'Replace 1.0.0.0_config/thesis-config.tex with your download.',
      'In Options → Configure TeXstudio → Build, select the matching default compiler and BibTeX as the bibliography tool.',
      'Use Build & View. If bibliography passes are missing, run the complete build command below.'
    ] : s.environment === 'texmaker' ? [
      'Install the selected TeX distribution and open main.tex in Texmaker.',
      'Replace 1.0.0.0_config/thesis-config.tex with your download.',
      'In Options → Configure Texmaker → Commands / Quick Build, select the matching compiler and a BibTeX build sequence.',
      'Run Quick Build or the complete build command below.'
    ] : s.environment === 'vscode' ? [
      'Install the selected TeX distribution and the LaTeX Workshop extension, then open the project folder in VS Code.',
      'Replace 1.0.0.0_config/thesis-config.tex with your download.',
      'Open main.tex and choose a build recipe that uses the selected compiler and BibTeX.',
      'Alternatively, run the complete build command below in the integrated terminal.'
    ] : [
      'Install the selected TeX distribution and open a terminal in the project root.',
      'Replace 1.0.0.0_config/thesis-config.tex with your download.',
      'Run one of the complete build commands below.'
    ];
    const list = el('ol'); for (const step of steps) list.append(el('li', '', t(step))); guide.append(list);
    guide.append(el('p', 'setup-compiler', t('Selected compiler') + ': ' + compiler));
    guide.append(el('p', 'hint', t('The downloaded configuration cannot switch the compiler in an editor or in Overleaf. Set it there as well.')));
    if (hosted) {
      guide.append(el('p', 'compatibility-result', t('User-confirmed: Overleaf, pdfLaTeX, TeX Live 2026, 19 October 2026. The supplied log produced a 19-page PDF. Other configurations were not tested on Overleaf.')));
    } else {
      guide.append(el('p', 'compatibility-result', t(s.distribution === 'tex-live' ? 'Locally tested: TeX Live 2025 with pdfLaTeX, LuaLaTeX and XeLaTeX. Editor GUI integration was not tested.' : 'This distribution and editor combination has not been tested here. Complete your own build and checklist.')));
      const commands = [
        ['Linux / macOS · Python', `python3 8.0.0.0_tools/build.py --engine ${s.engine} --runner ${s.runner}`],
        ['Windows · Python', `py -3 8.0.0.0_tools/build.py --engine ${s.engine} --runner ${s.runner}`],
        ['Without Python', s.runner === 'latexmk' ? `latexmk ${{pdflatex:'-pdf',lualatex:'-lualatex',xelatex:'-xelatex'}[s.engine]} -synctex=1 -interaction=nonstopmode -halt-on-error main.tex` : `${s.engine} -synctex=1 -interaction=nonstopmode -halt-on-error main.tex\nbibtex main\n${s.engine} -synctex=1 -interaction=nonstopmode -halt-on-error main.tex\n${s.engine} -synctex=1 -interaction=nonstopmode -halt-on-error main.tex`]
      ];
      for (const [label, command] of commands) guide.append(el('h4', '', t(label)), el('pre', 'setup-command', command));
      if (s.distribution === 'miktex' && s.runner === 'latexmk') guide.append(el('p', 'hint', t('MiKTeX: latexmk needs Perl. If Perl is unavailable, select the direct compiler + BibTeX build method.')));
    }
    if (['arial','times-new-roman','calibri'].includes(s.font)) guide.append(el('p', 'hint', t(hosted ? 'Overleaf font availability differs from your computer. Selecting LuaLaTeX or XeLaTeX does not install Microsoft fonts; missing originals use the documented substitutes.' : 'Exact Microsoft fonts require an installed original and LuaLaTeX/XeLaTeX. With pdfLaTeX or a missing font, the documented substitute is used.')));
    const docs = {overleaf:['Overleaf settings','https://www.overleaf.com/learn/latex/Choosing_a_LaTeX_Compiler'], texstudio:['TeXstudio configuration','https://texstudio-org.github.io/configuration.html'], vscode:['LaTeX Workshop documentation','https://github.com/James-Yu/LaTeX-Workshop/wiki/Compile'], texmaker:['Texmaker manual','https://www.xm1math.net/texmaker/doc.html'], cli:['TeX Live documentation','https://tug.org/texlive/doc.html']}[s.environment];
    const link = el('a', '', t(docs[0])); link.href = docs[1]; link.target = '_blank'; link.rel = 'noopener noreferrer'; guide.append(link);
  }
  function translateInterface() {
    document.documentElement.lang = state.language;
    for (const [node, original] of staticText) {
      const text = original.trim();
      node.textContent = original.replace(text, t(text));
    }
    $('language').textContent = state.language === 'de' ? 'English' : 'Deutsch';
    $('language').setAttribute('aria-label', state.language === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln');
    document.querySelector('[role=tablist]').setAttribute('aria-label', state.language === 'de' ? 'Vorschau auswählen' : 'Choose a preview');
    $('cover').setAttribute('aria-label', state.language === 'de' ? 'Live-Vorschau des Covers' : 'Live thesis cover preview');
    buildControls(); syncControls();
    updatePreviewLabel();
  }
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
    const s = state, palette = C.appearance(s), {paper, ink, logo} = palette;
    $('cover').replaceChildren();
    svg('title', {}).textContent = `${s.title}, ${s.author}. ${t(palette.label)}, ${t(s.circles + ' circles')}.`;
    svg('rect', { width: 210, height: 297, fill: paper });
    if (s.background) {
      const small = s.circles === 'small', r = small ? 69 : 93, y = small ? 148.5 : 144;
      svg('circle', { cx: 0, cy: y, r, fill: palette.shape });
      svg('circle', { cx: 0, cy: y, r: small ? 41.4 : 54, fill: paper });
      svg('circle', { cx: small ? 210 : 211, cy: small ? 148.5 : 143, r, fill: palette.shape });
    }
    if (s.logo) svg('image', { x: 20, y: 6, width: 85, height: 21.675, href: `assets/${logo}.svg` });
    else block(24, 11.7, 77, 25, 'cover-hidden-university', s.university, ink);
    if (s.department !== 'none') {
      const department = block(112, 11.7, 77, 25, 'cover-department', undefined, ['white', 'cyan-white'].includes(logo) ? '#ffffff' : '#141b20');
      add(department, '', t('Department of')); add(department, '', t(C.departments[s.department]));
    }
    const upper = block(18, s.circles === 'small' ? 52 : 37, 174, 75, '', undefined, ink);
    upper.style.fontFamily = bodyFont(s.font);
    const pt = 25.4 / 72, baseSize = Number(s.fontSize), smallSize = baseSize === 12 ? 10.95 : baseSize === 11 ? 10 : 9;
    const titleSize = baseSize === 12 ? 17.28 : 14.4;
    add(upper, 'cover-type', s.type).style.fontSize = baseSize * pt + 'px';
    const title = add(upper, 'cover-title', s.title); title.style.fontSize = titleSize * pt + 'px'; title.style.lineHeight = titleSize * pt * 1.2 + 'px';
    add(upper, 'cover-by', t('by')).style.fontSize = smallSize * pt + 'px';
    add(upper, 'cover-author', s.author);
    add(upper, 'cover-date', t('Submitted on ') + C.dateLabel(s.date, s.language)).style.fontSize = smallSize * pt + 'px';
    const lower = block(15, s.circles === 'small' ? 217 : 222, 180, 40, '', undefined, ink);
    const intro = add(lower, 'cover-intro'), introText = el('span', s.background && s.palette === 'blue' && ink === '#ffffff' ? 'cover-backing' : '', t('In partial fulfilment of the requirements for the degree of'));
    intro.style.fontSize = smallSize * pt + 'px';
    intro.append(introText); add(lower, 'cover-degree', s.degree); add(lower, 'cover-in', t('in'));
    add(lower, 'cover-programme', s.programme).style.fontSize = baseSize * pt + 'px';
    for (const [x, heading, name] of [[17, 'First examiner:', s.firstExaminer], [113, 'Second examiner:', s.secondExaminer]]) {
      const examiner = block(x, 260, 80, 30, 'cover-examiner', undefined, ink);
      add(examiner, '', t(heading)); examiner.append(el('strong', '', name));
    }
    $('selection-label').textContent = s.background ? `${t(palette.label)} / ${t(s.circles + ' circles')}` : `${t('Plain cover')} / ${t({white:'White', gray:'Light gray', cyan:'Cyan'}[s.plainPaper])}`;
    $('setting-plainPaper').disabled = s.background;
  }
  function bodyFont(font) {
    return { arial: 'Arial, "TeX Gyre Heros", sans-serif', 'times-new-roman': '"Times New Roman", "TeX Gyre Termes", serif', calibri: 'Calibri, Carlito, sans-serif', sans: '"Latin Modern Sans", Arial, sans-serif', termes: '"TeX Gyre Termes", "Times New Roman", serif' }[font] || '"Latin Modern Roman", Georgia, serif';
  }
  function renderBody() {
    const s = state, article = $('body-paper');
    article.replaceChildren();
    const header = el('header', '', '1 · ' + t('Introduction')); header.append(el('span', '', '1')); article.append(header);
    article.append(el('h2', '', '1 · ' + t('Introduction')));
    const authorYear = s.citations.startsWith('author-year');
    const p1 = el('p', '', t('Wire bonding connects microelectronic chips to other components and package terminals. The choice of material influences the performance of the connection, as described in ') + (authorYear ? 'Scheel (1997).' : (s.citations === 'numeric-order' ? '[1].' : '[3].'))); p1.id = 'sample-one'; article.append(p1);
    const p2 = el('p', '', t('This sample illustrates your body font, paragraph treatment, and citation style. Page margins and line spacing can be adjusted to match the requirements of your supervisor.')); p2.id = 'sample-two'; article.append(p2);
    article.append(el('h3', '', '1.1 · ' + t('Research objectives')), el('p', '', t('The purpose of this study is to understand how material properties influence the reliability of microelectronic connections. The methods and assumptions are reported in sufficient detail to support reproducibility.')));
    article.append(el('h3', '', '1.2 · ' + t('Lists')));
    for (const [tag, items] of [['ul', ['Define the research question.', 'Describe materials and methods.', 'Report and discuss the results.']], ['ol', ['Prepare the specimen.', 'Measure the force.', 'Evaluate the uncertainty.']]]) {
      const list = el(tag); for (const item of items) list.append(el('li', '', t(item))); article.append(list);
    }
    article.append(el('h3', '', '1.3 · ' + t('Citations')));
    const ordered = s.citations === 'numeric-order', one = ordered ? 1 : 3, two = ordered ? 2 : 1, many = ordered ? 3 : 2;
    const examples = [
      ['One author', authorYear ? 'Scheel (1997)' : `[${one}]`, authorYear ? '\\citet{Scheel1997}' : '\\cite{Scheel1997}'],
      ['Two authors', authorYear ? 'Meyer and Schulz (2024)' : `[${two}]`, authorYear ? '\\citet{ExampleTwo}' : '\\cite{ExampleTwo}'],
      ['Three or more authors', authorYear ? 'Nguyen et al. (2025)' : `[${many}]`, authorYear ? '\\citet{ExampleMany}' : '\\cite{ExampleMany}'],
      ['Several sources', authorYear ? '(Meyer and Schulz, 2024; Nguyen et al., 2025)' : `[${two}, ${many}]`, '\\citep{ExampleTwo,ExampleMany}'],
      ['Specific page', authorYear ? '(Nguyen et al., 2025, p. 12)' : `[${many}, p. 12]`, '\\citep[p.~12]{ExampleMany}'],
      ['All authors', authorYear ? 'Nguyen, Patel, and Schmidt (2025)' : `Nguyen, Patel, and Schmidt [${many}]`, authorYear ? '\\citet*{ExampleMany}' : 'Nguyen, Patel, and Schmidt~\\cite{ExampleMany}']
    ];
    const citations = el('dl', 'citation-examples');
    for (const [label, sample, command] of examples) { const dd = el('dd', '', sample + ' '); dd.append(el('code', '', command)); citations.append(el('dt', '', t(label)), dd); }
    article.append(citations);
    article.append(el('h3', '', '1.4 · ' + t('Table')));
    const table = el('table'), head = el('tr'); for (const label of ['Material', 'Samples', 'Mean strength']) head.append(el('th', '', t(label)));
    table.append(head);
    for (const row of [['Al', '12', '85 MPa'], ['Cu', '12', '110 MPa']]) { const tr = el('tr'); for (const value of row) tr.append(el('td', '', value)); table.append(tr); } article.append(table);
    article.append(el('h3', '', '1.5 · ' + t('Equation')), el('div', 'sample-equation', 'σ = F / A     (1.1)'));
    article.append(el('h3', '', t('References')));
    const initials = s.citations === 'author-year-etal' || s.citations === 'numeric-abbreviated';
    const refs = [
      [one, 'Scheel, W.', '1997', 'Baugruppentechnologie der Elektronik. Verlag Technik GmbH Berlin.'],
      [two, initials ? 'Meyer, A. and Schulz, B.' : 'Meyer, Anna and Schulz, Ben.', '2024', t('Example materials study.')],
      [many, initials ? 'Nguyen, L., Patel, R., and Schmidt, T.' : 'Nguyen, Linh, Patel, Ravi, and Schmidt, Tom.', '2025', t('Example reliability study.')]
    ];
    if (!ordered) refs.sort((a, b) => a[1].localeCompare(b[1]));
    for (const [number, authors, year, title] of refs) { const p = el('p', 'sample-reference', authorYear ? `${authors} (${year}). ${title}` : `[${number}] ${authors} ${title} ${year}.`); article.append(p); }
    article.append(el('small', 'sample-disclaimer', t('Illustrative multi-author references only; replace them with real sources in your thesis.')));
    article.style.fontFamily = bodyFont(s.font);
    article.style.fontSize = (Number(s.fontSize) * 0.94) + 'px'; article.style.lineHeight = Number(s.spacing) * 1.2;
    article.style.padding = `${s.top / 297 * 100}% ${s.right / 210 * 100}% ${s.bottom / 297 * 100}% ${s.left / 210 * 100}%`;
    article.querySelectorAll('p').forEach(p => { p.style.textIndent = s.paragraphs === 'indent' ? '1.5em' : '0'; p.style.marginBottom = s.paragraphs === 'spaced' ? '1.1em' : '.35em'; });
  }
  function renderFiles() {
    const selected = $('file-select').value;
    $('file-select').replaceChildren();
    Object.keys(generated).forEach(name => $('file-select').append(new Option(name, name)));
    if (Object.hasOwn(generated, selected)) $('file-select').value = selected;
    $('file-content').textContent = generated[$('file-select').value];
  }
  function render() {
    generated = C.files(state, data); renderCover(); renderBody(); renderFiles(); renderSetup();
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
      if (!C.setupChecks.includes(key)) {
        candidate.setupConfig = false; candidate.setupPdf = false;
        if (['environment','distribution','engine','runner'].includes(key)) candidate.setupCompiler = false;
        if (['environment','distribution'].includes(key)) candidate.setupToolchain = false;
      }
      state = C.normalize(candidate, data.defaults);
      for (const name of C.setupChecks) $('setting-' + name).checked = state[name];
      $('format-preset').value = ''; render(); status(C.setupChecks.includes(key) ? 'Checklist updated. Save a preset to keep your progress.' : 'Preview updated. Download to apply these settings to your thesis.');
    } catch (error) { $('download').disabled = true; status(errorText(error), true); }
  });
  $('format-preset').addEventListener('change', event => {
    const presets = { standard: { fontSize: '12', spacing: '1.5', left: 25, right: 25, top: 25, bottom: 25 }, compact: { fontSize: '11', spacing: '1.15', left: 25, right: 25, top: 25, bottom: 25 }, review: { fontSize: '12', spacing: '2', left: 35, right: 25, top: 25, bottom: 25 } };
    if (!presets[event.target.value]) return;
    state = C.normalize({ ...state, ...presets[event.target.value], setupConfig: false, setupPdf: false }, data.defaults); syncControls(); render(); status('Formatting preset applied. You can adjust every value.');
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
      state = C.normalize(candidate, data.defaults); translateInterface(); render(); status('Settings imported.');
    } catch (error) { status(t('Import failed: ') + errorText(error), true); }
    event.target.value = '';
  });
  $('reset').addEventListener('click', () => {
    const language = state.language;
    state = C.normalize({...data.defaults, language}, data.defaults); translateMetadata(language); $('format-preset').value = ''; translateInterface(); render(); status('Restored the defaults from your thesis project.');
  });
  function translateMetadata(language) {
    for (const [key, pair] of Object.entries(window.ThesisI18n.metadata)) {
      if (pair.includes(state[key])) state[key] = pair[language === 'de' ? 1 : 0];
    }
  }
  $('language').addEventListener('click', () => {
    if ($('download').disabled) { status('Please correct the invalid field first.', true); return; }
    state.language = state.language === 'de' ? 'en' : 'de';
    state.setupConfig = false; state.setupPdf = false;
    translateMetadata(state.language); translateInterface(); render(); status('Language changed. Template text was translated; your own entries were preserved.');
  });
  $('file-select').addEventListener('change', () => $('file-content').textContent = generated[$('file-select').value]);
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
    activeView = button.dataset.view;
    for (const view of ['cover', 'body', 'files']) $(view + '-stage').hidden = view !== activeView;
    document.querySelectorAll('[data-view]').forEach(tab => { tab.classList.toggle('active', tab === button); tab.setAttribute('aria-selected', String(tab === button)); tab.tabIndex = tab === button ? 0 : -1; });
    updatePreviewLabel();
  }));
  function updatePreviewLabel() {
    $('preview-label').textContent = t(activeView === 'cover' ? 'A4 · Cover' : activeView === 'body' ? 'A4 · Illustrative text layout' : 'Your download · Exact file contents');
  }
  const tabs = Array.from(document.querySelectorAll('[data-view]'));
  tabs.forEach((tab, index) => tab.addEventListener('keydown', event => {
    const next = event.key === 'ArrowRight' ? (index + 1) % tabs.length : event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : null;
    if (next !== null) { event.preventDefault(); tabs[next].focus(); tabs[next].click(); }
  }));
  translateInterface(); render();
})();
