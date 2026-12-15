import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = 'docs/manuals';
const read = (file) => readFileSync(join(base,file),'utf8');
const index = read('INDEX.md');
const protocol = read('PILLAR_PROTOCOL.md');
assert.match(protocol,/test.*PASS|PASS.*test/i);
assert.match(index,/Guida tecnica/);
assert.match(index,/Manuale utente/);
const relevant = (folder) => readdirSync(join(base,folder))
  .filter(name => /^P-\d{3}-.*\.md$/.test(name)).sort();
const technical = relevant('technical');
const user = relevant('user');
assert.deepEqual(technical,user,'Every stable pillar needs matching user and technical chapters');
assert.ok(technical.length>0,'At least one evidenced pillar required');
for(const filename of technical) {
  const technicalBody = read('technical/'+filename);
  const userBody = read('user/'+filename);
  const id = filename.match(/^P-\d{3}/)?.[0];
  assert.ok(id && technicalBody.includes(id) && userBody.includes(id),filename+' must preserve pillar ID');
  assert.match(technicalBody,/https:\/\/github\.com\/devmirco\/beway-infinity-factory\/actions\/runs\/\d+/,filename+' needs real CI evidence');
  assert.match(technicalBody,/Stato|VERIFICATO/);
  assert.match(technicalBody,/Limiti|limitazioni|non ancora/i);
  assert.match(userBody,/https?:\/\//,filename+' user chapter needs a verified link');
  assert.ok(index.includes('technical/'+filename) && index.includes('user/'+filename),filename+' not linked in index');
}
console.log('PASS: '+technical.length+' paired living-manual pillar(s), index and evidence structure checked. This does not independently certify documentation content.');
