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
  abbreviated: {...defaults,fontSize:'10',citations:'numeric-abbreviated',spacing:'1.15'}
};
fs.mkdirSync('/tmp/thesis-config-fixtures',{recursive:true});
for(const [name,state] of Object.entries(fixtures)) fs.writeFileSync('/tmp/thesis-config-fixtures/'+name+'.zip', C.zip(C.files(state,data)));
console.log('Validated 48 cover/department combinations, TeX escaping, invalid imports, and four single-config fixtures.');
