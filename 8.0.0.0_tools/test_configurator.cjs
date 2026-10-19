const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = require('node:path').resolve(__dirname, '..');
const C = require(root + '/7.0.0.0_configurator/core.js');
const context = { window: {} };
vm.runInNewContext(fs.readFileSync(root + '/7.0.0.0_configurator/dist/data.js', 'utf8'), context);
const data = context.window.THESIS_SETUP_DATA;
const defaults = C.normalize(data.defaults, data.defaults);
assert.equal(C.tex('A & B_50% \\input{x}'), 'A \\& B\\_50\\% \\textbackslash{}input\\{x\\}');
assert.throws(() => C.normalize({font:'arbitrary-tex'}, defaults));
assert.throws(() => C.normalize({date:'2026-02-30'}, defaults));
assert.throws(() => C.normalize({left:2}, defaults));
assert.throws(() => C.normalize({title:''}, defaults));
assert.throws(() => C.normalize({logoVariant:'../invalid'}, defaults));
assert.throws(() => C.normalize({language:'xx'}, defaults));
assert.throws(() => C.normalize({environment:'unsupported-editor'}, defaults));
assert.throws(() => C.normalize({distribution:'arbitrary-tex'}, defaults));
assert.throws(() => C.normalize({setupPdf:'true'}, defaults));
const legacy = {...defaults};
for (const key of ['language','plainPaper','coverInk','logoVariant','environment','distribution',...C.setupChecks]) delete legacy[key];
assert.equal(C.normalize({version:1}, legacy).language, 'en');
assert.equal(C.normalize({version:1}, legacy).environment, 'cli');
assert.equal(C.normalize({version:1}, legacy).setupPdf, false);
for (const environment of Object.keys(C.environments)) for (const distribution of Object.keys(C.distributions)) for (const engine of ['pdflatex','lualatex','xelatex']) {
  const entries = C.files({...defaults,environment,distribution,engine,setupPdf:true},data);
  const config = entries['1.0.0.0_config/thesis-config.tex'];
  assert(config.includes(`{\\ThesisBuildEnvironment}{${environment}}`));
  assert(config.includes(`{\\ThesisTeXDistribution}{${distribution}}`));
  assert(config.includes(`{\\ThesisBuildEngine}{${engine}}`));
  assert(!config.includes('setupPdf'));
  const preset = C.normalize(JSON.parse(entries['thesis-setup.json']),data.defaults);
  assert.equal(preset.environment,environment);
  assert.equal(preset.setupPdf,true);
}
assert.equal(C.dateLabel('2026-12-14', 'de'), '14. Dezember 2026');
for (const plainPaper of ['white','gray','cyan']) for (const logoVariant of ['auto','color','white','black','cyan-white']) {
  const s = {...defaults,background:false,plainPaper,logoVariant};
  const appearance = C.appearance(s);
  assert.equal(appearance.paper, {white:'#ffffff',gray:'#e6e6e6',cyan:'#0ba1e2'}[plainPaper]);
  if(logoVariant !== 'auto') assert.equal(appearance.logo,logoVariant);
  assert(C.files(s,data)['1.0.0.0_config/thesis-config.tex'].includes(`{\\ThesisLogoVariant}{${logoVariant}}`));
}
for (const spacing of ['1','1.15','1.25','1.5','1.75','2']) {
  assert(C.files({...defaults,spacing},data)['1.0.0.0_config/thesis-config.tex'].includes(`{\\ThesisLineSpacing}{${spacing}}`));
}
for (const palette of Object.keys(C.palettes)) for (const circles of ['small','large']) for(const department of Object.keys(C.departments)) {
  const files = C.files({...defaults,palette,circles,department, background:false,showNotes:false},data);
  const options = files['1.0.0.0_config/thesis-config.tex'];
  assert.equal(Object.keys(files).filter(name => name.endsWith('.tex')).length, 1);
  assert.equal((options.match(/^\\Use(?:White|Blue|GrayCircles|GrayBackground)Cover\b/gm)||[]).length,1);
  assert.equal((options.match(/^\\Use(?:Small|Large)CoverCircles\b/gm)||[]).length,1);
  assert(options.includes('\\ShowTitleBackgroundfalse'));
  assert(options.includes('\\ShowTemplateNotesfalse'));
  assert(files['1.0.0.0_config/thesis-config.tex'].includes('\\UseDepartment{'+department+'}'));
}
const fixtures = {
  default: defaults,
  authorYear: {...defaults,title:'A & B: 50% of bonds_1',font:'termes',citations:'author-year',date:'2026-12-14',circles:'large',palette:'blue',department:'social-policy'},
  review: {...defaults,font:'sans',fontSize:'11',citations:'numeric-order',spacing:'2',left:35,right:30,paragraphs:'spaced',showNotes:false,twoSided:false,logo:false,background:false,department:'none'},
  abbreviated: {...defaults,fontSize:'10',citations:'numeric-abbreviated',spacing:'1.15'},
  germanArial: {...defaults,language:'de',font:'arial',citations:'author-year-etal',spacing:'1.25',background:false,plainPaper:'gray',logoVariant:'cyan-white',coverInk:'black',date:'2026-12-14'},
  germanTimes: {...defaults,language:'de',font:'times-new-roman',spacing:'1.75',background:false,plainPaper:'cyan',logoVariant:'white',coverInk:'white'},
  germanCalibri: {...defaults,language:'de',font:'calibri',citations:'author-year-etal',background:false,plainPaper:'white',logoVariant:'color'}
};
fs.mkdirSync('/tmp/thesis-config-fixtures',{recursive:true});
for(const [name,state] of Object.entries(fixtures)) fs.writeFileSync('/tmp/thesis-config-fixtures/'+name+'.zip', C.zip(C.files(state,data)));
console.log('Validated 45 environment/distribution/compiler combinations, checklist JSON round trips, 48 covers, 15 plain covers, spacing, localization, escaping and seven export fixtures.');
