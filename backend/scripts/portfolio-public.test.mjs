import test from 'node:test';
import assert from 'node:assert/strict';
import { websiteProject, checkProjectCount } from './portfolio-public.mjs';
const sample = {
  schemaVersion: 2, project: { key: 'example' }, technologies: ['JS'], services: ['Design'],
  publication: { privacy: 'public', displayPermission: true },
  channels: { website: { enabled: true, title: 'Public', category: 'Web', summary: 'Example' } },
};
test('only approved website fields are used', () => {
  const item = websiteProject({ ...sample, title: 'Other', secret: 'private' });
  assert.equal(item.title, 'Public');
  assert.equal(item.secret, undefined);
  assert.deepEqual(item.techs, ['JS']);
  for (const change of [{channels:{}}, {excludeFromPortfolio:true}, {publication:{}},
    {publication:{privacy:'private',displayPermission:true}}, {schemaVersion:1}]) {
    assert.equal(websiteProject({...sample, ...change}), null);
  }
  assert.throws(() => websiteProject({...sample, technologies:[]}));
});
test('empty or incomplete inputs cannot replace a portfolio', () => {
  assert.throws(() => checkProjectCount(0, 0));
  assert.throws(() => checkProjectCount(8, 7));
  checkProjectCount(8, 8);
  checkProjectCount(8, 9);
});
test('a project count cannot be inferred from a missing baseline', () => {
  assert.throws(() => checkProjectCount(0, 6));
});
