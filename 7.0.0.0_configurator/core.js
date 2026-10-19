/* Shared by the offline browser UI and the export integration checks. */
(function (root) {
  'use strict';
  const palettes = {
    white: { label: 'Cyan on white', command: 'UseWhiteCover', paper: '#ffffff', shape: '#0ba1e2', ink: '#141b20', logo: 'color' },
    blue: { label: 'White on cyan', command: 'UseBlueCover', paper: '#0ba1e2', shape: '#ffffff', ink: '#ffffff', logo: 'white' },
    grayCircles: { label: 'Gray on white', command: 'UseGrayCirclesCover', paper: '#ffffff', shape: '#e6e6e6', ink: '#141b20', logo: 'black' },
    grayBackground: { label: 'White on gray', command: 'UseGrayBackgroundCover', paper: '#e6e6e6', shape: '#ffffff', ink: '#141b20', logo: 'black' }
  };
  const departments = {
    'management-sciences': 'Management Sciences', 'computer-science': 'Computer Science',
    'engineering-communication': 'Engineering and Communication', 'natural-sciences': 'Natural Sciences',
    'social-policy': 'Social Policy and Social Security Studies', none: 'No department'
  };
  const environments = { overleaf: 'Overleaf', texstudio: 'TeXstudio', vscode: 'VS Code · LaTeX Workshop', texmaker: 'Texmaker', cli: 'Command line / other editor' };
  const distributions = { 'tex-live': 'TeX Live', miktex: 'MiKTeX', mactex: 'MacTeX (TeX Live for macOS)' };
  const setupChecks = ['setupToolchain', 'setupCompiler', 'setupConfig', 'setupPdf'];
  const featureCommands = {
    twoSided: 'ThesisTwoSided', showNotes: 'ShowTemplateNotes', declaration: 'ShowDeclaration',
    acknowledgements: 'ShowAcknowledgements', listFigures: 'ShowListOfFigures', listTables: 'ShowListOfTables',
    glossary: 'ShowGlossary', appendix: 'ShowAppendix', logo: 'ShowUniversityLogo', background: 'ShowTitleBackground'
  };
  const enums = {
    environment: Object.keys(environments), distribution: Object.keys(distributions),
    palette: Object.keys(palettes), circles: ['small', 'large'], department: Object.keys(departments),
    language: ['en', 'de'], plainPaper: ['white', 'gray', 'cyan'], coverInk: ['auto', 'black', 'white'], logoVariant: ['auto', 'color', 'white', 'black', 'cyan-white'],
    engine: ['pdflatex', 'lualatex', 'xelatex'], runner: ['latexmk', 'direct'], font: ['latin-modern', 'sans', 'termes', 'arial', 'times-new-roman', 'calibri'],
    fontSize: ['10', '11', '12'], spacing: ['1', '1.15', '1.25', '1.5', '1.75', '2'], paragraphs: ['indent', 'spaced'],
    citations: ['numeric-sorted', 'numeric-order', 'numeric-abbreviated', 'author-year', 'author-year-etal']
  };
  const textFields = ['title', 'author', 'type', 'degree', 'programme', 'university', 'firstExaminer', 'secondExaminer', 'boardChair', 'date'];
  const margins = ['left', 'right', 'top', 'bottom'];
  function normalize(candidate, defaults) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) throw new Error('Choose a valid settings JSON file.');
    // Older JSON presets remain valid: new independent choices have safe defaults.
    const out = { environment: 'cli', distribution: 'tex-live', setupToolchain: false, setupCompiler: false, setupConfig: false, setupPdf: false, language: 'en', plainPaper: 'white', coverInk: 'auto', logoVariant: 'auto', ...defaults };
    for (const [key, allowed] of Object.entries(enums)) {
      if (Object.hasOwn(candidate, key)) {
        const value = String(candidate[key]);
        if (!allowed.includes(value)) throw new Error(`Invalid ${key}: ${value}`);
        out[key] = value;
      }
    }
    for (const key of textFields) {
      if (Object.hasOwn(candidate, key)) {
        if (typeof candidate[key] !== 'string' || candidate[key].length > 1500) throw new Error(`Invalid ${key}.`);
        out[key] = candidate[key].replace(/[\r\n\t]+/g, ' ').trim();
      }
    }
    for (const key of [...Object.keys(featureCommands), ...setupChecks]) {
      if (Object.hasOwn(candidate, key)) {
        if (typeof candidate[key] !== 'boolean') throw new Error(`Invalid ${key}.`);
        out[key] = candidate[key];
      }
    }
    for (const key of margins) {
      if (Object.hasOwn(candidate, key)) {
        const value = Number(candidate[key]);
        if (!Number.isFinite(value) || value < 15 || value > 45) throw new Error('Margins must be between 15 and 45 mm.');
        out[key] = value;
      }
    }
    if (out.date) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(out.date) || !Number.isFinite(Date.parse(out.date + 'T12:00:00Z')) || new Date(out.date + 'T12:00:00Z').toISOString().slice(0, 10) !== out.date) throw new Error('Enter a valid submission date.');
    }
    for (const required of ['title', 'author', 'type', 'degree', 'programme', 'university']) {
      if (!out[required]) throw new Error(`${required} cannot be empty.`);
    }
    return out;
  }
  function tex(value) {
    const replacements = { '\\': '\\textbackslash{}', '{': '\\{', '}': '\\}', '#': '\\#', '$': '\\$', '%': '\\%', '&': '\\&', '_': '\\_', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}' };
    return String(value).replace(/[\\{}#$%&_~^]/g, char => replacements[char]);
  }
  function dateLabel(value, language = 'en') {
    return new Intl.DateTimeFormat(language === 'de' ? 'de-DE' : 'en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(value ? new Date(value + 'T12:00:00') : new Date());
  }
  function appearance(s) {
    const palette = palettes[s.palette];
    const paper = s.background ? palette.paper : { white: '#ffffff', gray: '#e6e6e6', cyan: '#0ba1e2' }[s.plainPaper];
    const ink = s.coverInk === 'auto' ? (s.background ? palette.ink : s.plainPaper === 'cyan' ? '#ffffff' : '#141b20') : s.coverInk === 'white' ? '#ffffff' : '#141b20';
    const logo = s.logoVariant === 'auto' ? (s.background ? palette.logo : s.plainPaper === 'cyan' ? 'white' : s.plainPaper === 'gray' ? 'black' : 'color') : s.logoVariant;
    return { ...palette, paper, ink, logo };
  }
  function files(state, data) {
    const s = normalize(state, data.defaults);
    const styles = { 'numeric-sorted': 'plain', 'numeric-order': 'unsrt', 'numeric-abbreviated': 'abbrv', 'author-year': 'plainnat', 'author-year-etal': 'abbrvnat' };
    const styleValues = {
      ThesisLanguage: s.language, ThesisPlainPaper: s.plainPaper, ThesisCoverInk: s.coverInk, ThesisLogoVariant: s.logoVariant,
      ThesisBaseFontSize: s.fontSize + 'pt', ThesisFontPreset: s.font, ThesisLineSpacing: s.spacing,
      ThesisMarginLeft: s.left + 'mm', ThesisMarginRight: s.right + 'mm', ThesisMarginTop: s.top + 'mm', ThesisMarginBottom: s.bottom + 'mm',
      ThesisParagraphStyle: s.paragraphs, ThesisCitationMode: s.citations.startsWith('author-year') ? 'author-year' : 'numeric', ThesisBibliographyStyle: styles[s.citations]
    };
    const values = {
      ThesisTitle: s.title, ThesisAuthor: s.author, ThesisType: s.type, ThesisDegree: s.degree,
      ThesisProgramme: s.programme, ThesisUniversity: s.university, ThesisFirstExaminer: s.firstExaminer,
      ThesisSecondExaminer: s.secondExaminer, ThesisBoardChair: s.boardChair
    };
    let config = '% !TeX root = ../main.tex\n% Generated by H-BRS Thesis Template & Configurator.\n';
    config += '% Replace 1.0.0.0_config/thesis-config.tex with this file, then build main.tex.\n';
    config += '% All thesis details, cover, formatting, citations, and build choices are here.\n\n';
    config += `% Setup: ${environments[s.environment]}. Compiler: ${s.engine}. Bibliography: BibTeX.\n`;
    config += s.environment === 'overleaf' ? `% Overleaf project settings: Main document = main.tex; Compiler = ${s.engine}.\n` : `% Configure your editor to use ${s.engine}, or run the helper with --engine ${s.engine} --runner ${s.runner}.\n`;
    config += '% The local distribution preference does not change Overleaf or install software.\n\n';
    config += '% 1. FONTS, PAGE LAYOUT, AND CITATIONS\n\\newcommand{\\ConfigureThesisStyle}{%\n';
    for (const [command, value] of Object.entries(styleValues)) config += `\\newcommand{\\${command}}{${value}}\n`;
    config += '}\n\n% 2. COVER AND DOCUMENT SECTIONS\n\\newcommand{\\ConfigureThesisOptions}{%\n';
    config += '\\' + palettes[s.palette].command + '\n\\Use' + (s.circles === 'small' ? 'Small' : 'Large') + 'CoverCircles\n';
    // Apply switches after palette presets so a plain background stays disabled.
    for (const [field, command] of Object.entries(featureCommands)) config += '\\' + command + (s[field] ? 'true' : 'false') + '\n';
    config += '}\n\n% 3. THESIS DETAILS\n\\newcommand{\\ConfigureThesisMetadata}{%\n';
    for (const [command, value] of Object.entries(values)) config += `\\newcommand{\\${command}}{${tex(value)}}\n`;
    config += `\\UseDepartment{${s.department}}\n\\newcommand{\\ThesisSubmissionDate}{${s.date ? tex(dateLabel(s.date, s.language)) : '\\today'}}\n\\newcommand{\\ThesisCoverYear}{${s.date ? s.date.slice(0, 4) : '\\the\\year'}}\n}\n`;
    config += `\n% 4. BUILD DEFAULTS (Python helper; editors use their own engine setting)\n\\newcommand{\\ThesisBuildEngine}{${s.engine}}\n\\newcommand{\\ThesisBuildRunner}{${s.runner}}\n`;
    config += `% Setup profile is informational; configure the editor/Overleaf compiler separately.\n\\newcommand{\\ThesisBuildEnvironment}{${s.environment}}\n\\newcommand{\\ThesisTeXDistribution}{${s.distribution}}\n`;
    return {
      '1.0.0.0_config/thesis-config.tex': config,
      'thesis-setup.json': JSON.stringify({ version: 1, ...s }, null, 2) + '\n'
    };
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function zip(entries) {
    const encoder = new TextEncoder();
    const chunks = [], directories = [];
    let offset = 0, size = 0;
    for (const [name, value] of Object.entries(entries)) {
      const filename = encoder.encode(name), body = encoder.encode(value), checksum = crc32(body);
      const local = new Uint8Array(30 + filename.length), l = new DataView(local.buffer);
      l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x800, true);
      l.setUint16(12, 0x21, true); l.setUint32(14, checksum, true); l.setUint32(18, body.length, true); l.setUint32(22, body.length, true); l.setUint16(26, filename.length, true);
      local.set(filename, 30);
      const central = new Uint8Array(46 + filename.length), c = new DataView(central.buffer);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true);
      c.setUint16(14, 0x21, true); c.setUint32(16, checksum, true); c.setUint32(20, body.length, true); c.setUint32(24, body.length, true); c.setUint16(28, filename.length, true); c.setUint32(42, offset, true);
      central.set(filename, 46);
      chunks.push(local, body); directories.push(central);
      offset += local.length + body.length; size += central.length;
    }
    const end = new Uint8Array(22), view = new DataView(end.buffer);
    view.setUint32(0, 0x06054b50, true); view.setUint16(8, directories.length, true); view.setUint16(10, directories.length, true); view.setUint32(12, size, true); view.setUint32(16, offset, true);
    const result = new Uint8Array(offset + size + 22);
    let position = 0;
    for (const part of [...chunks, ...directories, end]) { result.set(part, position); position += part.length; }
    return result;
  }
  const api = { palettes, departments, environments, distributions, setupChecks, featureCommands, normalize, tex, dateLabel, appearance, files, zip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ThesisConfig = api;
})(typeof window !== 'undefined' ? window : globalThis);
