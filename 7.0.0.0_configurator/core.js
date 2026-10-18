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
  const featureCommands = {
    twoSided: 'ThesisTwoSided', showNotes: 'ShowTemplateNotes', declaration: 'ShowDeclaration',
    acknowledgements: 'ShowAcknowledgements', listFigures: 'ShowListOfFigures', listTables: 'ShowListOfTables',
    glossary: 'ShowGlossary', appendix: 'ShowAppendix', logo: 'ShowUniversityLogo', background: 'ShowTitleBackground'
  };
  const enums = {
    palette: Object.keys(palettes), circles: ['small', 'large'], department: Object.keys(departments),
    engine: ['pdflatex', 'lualatex', 'xelatex'], runner: ['latexmk', 'direct'], font: ['latin-modern', 'sans', 'termes'],
    fontSize: ['10', '11', '12'], spacing: ['1', '1.15', '1.5', '2'], paragraphs: ['indent', 'spaced'],
    citations: ['numeric-sorted', 'numeric-order', 'numeric-abbreviated', 'author-year']
  };
  const textFields = ['title', 'author', 'type', 'degree', 'programme', 'university', 'firstExaminer', 'secondExaminer', 'boardChair', 'date'];
  const margins = ['left', 'right', 'top', 'bottom'];
  function normalize(candidate, defaults) {
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) throw new Error('Choose a valid settings JSON file.');
    const out = { ...defaults };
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
    for (const key of Object.keys(featureCommands)) {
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
  function dateLabel(value) {
    return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(value ? new Date(value + 'T12:00:00Z') : new Date());
  }
  function files(state, data) {
    const s = normalize(state, data.defaults);
    let options = data.options;
    for (const [field, command] of Object.entries(featureCommands)) {
      options = options.replace(new RegExp('^\\\\' + command + '(true|false)[ \\t]*(?:%[^\\n]*)?$', 'gm'), '\\' + command + (s[field] ? 'true' : 'false'));
    }
    options = options.replace(/^[ \t]*\\Use(?:White|Blue|GrayCircles|GrayBackground)Cover\b[^\n]*$/gm, '')
      .replace(/^[ \t]*\\Use(?:Large|Small)CoverCircles\b[^\n]*$/gm, '');
    options += '\n% Selected in Thesis Setup Studio.\n\\' + palettes[s.palette].command + '\n\\Use' + (s.circles === 'small' ? 'Small' : 'Large') + 'CoverCircles\n';
    // Palette presets enable artwork, so the background toggle must be applied last.
    options += '\\ShowTitleBackground' + (s.background ? 'true' : 'false') + '\n';
    const values = {
      ThesisTitle: s.title, ThesisAuthor: s.author, ThesisType: s.type, ThesisDegree: s.degree,
      ThesisProgramme: s.programme, ThesisUniversity: s.university, ThesisFirstExaminer: s.firstExaminer,
      ThesisSecondExaminer: s.secondExaminer, ThesisBoardChair: s.boardChair
    };
    let metadata = '% !TeX root = ../main.tex\n% Generated by Thesis Setup Studio. Text is escaped for LaTeX.\n';
    for (const [command, value] of Object.entries(values)) metadata += `\\newcommand{\\${command}}{${tex(value)}}\n`;
    metadata += `\\UseDepartment{${s.department}}\n\\newcommand{\\ThesisSubmissionDate}{${s.date ? tex(dateLabel(s.date)) : '\\today'}}\n\\newcommand{\\ThesisCoverYear}{${s.date ? s.date.slice(0, 4) : '\\the\\year'}}\n`;
    const styles = { 'numeric-sorted': 'plain', 'numeric-order': 'unsrt', 'numeric-abbreviated': 'abbrv', 'author-year': 'plainnat' };
    const styleValues = {
      ThesisBaseFontSize: s.fontSize + 'pt', ThesisFontPreset: s.font, ThesisLineSpacing: s.spacing,
      ThesisMarginLeft: s.left + 'mm', ThesisMarginRight: s.right + 'mm', ThesisMarginTop: s.top + 'mm', ThesisMarginBottom: s.bottom + 'mm',
      ThesisParagraphStyle: s.paragraphs, ThesisCitationMode: s.citations === 'author-year' ? 'author-year' : 'numeric', ThesisBibliographyStyle: styles[s.citations]
    };
    let style = '% !TeX root = ../main.tex\n% Generated by Thesis Setup Studio.\n';
    for (const [command, value] of Object.entries(styleValues)) style += `\\newcommand{\\${command}}{${value}}\n`;
    return {
      '1.0.0.0_config/options.tex': options,
      '1.0.0.0_config/metadata.tex': metadata,
      '1.0.0.0_config/style.tex': style,
      '1.0.0.0_config/build.json': JSON.stringify({ engine: s.engine, runner: s.runner }, null, 4) + '\n',
      'thesis-setup.json': JSON.stringify({ version: 1, ...s }, null, 2) + '\n',
      'SETUP-README.txt': 'THESIS SETUP STUDIO\n\nExtract this ZIP into the root of the refactored thesis project.\nReplace the four files inside 1.0.0.0_config/. Keep your existing content and assets.\nThis is a configuration overlay, not a complete thesis project.\n\nBuild: python3 8.0.0.0_tools/build.py\nOn Windows: py -3 8.0.0.0_tools/build.py\nFor Overleaf/TeXstudio select main.tex and choose the engine in the editor.\nbuild.json only controls the Python helper. Bibliography tool: BibTeX.\n\nBrowser previews approximate the layout; compile the PDF for final verification.\nBody fonts do not change the outlined Frutiger university logo or math fonts.\nNo professor-specific style compliance is implied.\n\nReopen thesis-setup.json in the configurator to continue editing.\n'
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
  const api = { palettes, departments, featureCommands, normalize, tex, dateLabel, files, zip };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ThesisConfig = api;
})(typeof window !== 'undefined' ? window : globalThis);
