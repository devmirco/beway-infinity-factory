import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = 'docs/manuals';
const read = file => readFileSync(join(base,file),'utf8');
const index = read('INDEX.md');
const protocol = read('PILLAR_PROTOCOL.md');
assert.match(protocol,/test.*PASS|PASS.*test/i);
assert.match(index,/Guida tecnica/);
assert.match(index,/Manuale utente/);
const relevant = folder => readdirSync(join(base,folder))
  .filter(name => /^P-\d{3}-.*\.md$/.test(name)).sort();

function mapPillars(folder) {
  const paths = relevant(folder), ids = new Map();
  for(const name of paths) {
    const id = name.match(/^(P-\d{3})-/)?.[1];
    assert.ok(id,'Invalid stable pillar ID: '+name);
    assert.ok(!ids.has(id),'Duplicate '+folder+' pillar '+id);
    ids.set(id,name);
  }
  return ids;
}
const technical = mapPillars('technical'),user = mapPillars('user');
assert.deepEqual([...technical.keys()].sort(),[...user.keys()].sort(),
  'Each pillar ID must have one technical chapter and one user chapter');
assert.ok(technical.size>0,'At least one evidenced pillar required');
for(const [id,technicalFile] of technical) {
  const userFile = user.get(id);
  const technicalBody = read('technical/'+technicalFile);
  const userBody = read('user/'+userFile);
  assert.ok(technicalBody.includes(id)&&userBody.includes(id),id+' must preserve a stable pillar ID');
  assert.match(technicalBody,/https:\/\/github\.com\/devmirco\/beway-infinity-factory\/actions\/runs\/\d+/,
    id+' needs concrete GitHub CI evidence');
  assert.match(technicalBody,/Stato|VERIFICATO/);
  assert.match(technicalBody,/Limiti|limitazioni|non ancora|Blocchi/i);
  assert.match(userBody,/https?:\/\//,id+' user chapter needs a verified link');
  assert.ok(index.includes('technical/'+technicalFile),id+' technical chapter missing from index');
  assert.ok(index.includes('user/'+userFile),id+' user chapter missing from index');
}
console.log('PASS: '+technical.size+' unique ID-matched living manual pillars, chapters, index and evidence structure checked. Does not independently certify documentation content.');
