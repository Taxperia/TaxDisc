'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { indexTree } = require('../js/scan-index.js');
test('browser scans provide large-file, duplicate, category, and temporary indexes', () => {
  const MB = 1024*1024;
  const root = {name:'Example',kind:'folder',size:22*MB+10,children:[
    {name:'copy.bin',kind:'file',size:11*MB,mod:1},
    {name:'backup',kind:'folder',size:11*MB,children:[{name:'copy.bin',kind:'file',size:11*MB,mod:2}]},
    {name:'cache',kind:'folder',size:10,children:[{name:'entry.tmp',kind:'file',size:10,mod:3}]}
  ]};
  const ds=indexTree(root);
  assert.equal(ds.largeFiles.length,2);assert.equal(ds.duplicateGroups.length,1);assert.equal(ds.categoryBytes.other,22*MB+10);
  assert.equal(ds.tempCategories.length,1);assert.equal(ds.tempCategories[0].items.length,1);assert.equal(ds.tempCategories[0].items[0].size,10);
});
test('the browser build of the index finds the shared temporary-file rules', () => {
  const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
  const window = {}, context = vm.createContext({ window });
  for (const name of ['temp-rules.js', 'scan-index.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', name), 'utf8'), context);
  assert.equal(window.ScanIndex.indexTree({ name: 'Example', kind: 'folder', size: 0, children: [] }).largeFiles.length, 0);
});
test('a parent folder name of the scan root does not mark every file as temporary', () => {
  const ds = indexTree({ name: 'project', path: '/build/project', kind: 'folder', size: 30, children: [
    { name: 'src', kind: 'folder', size: 10, children: [{ name: 'a.js', kind: 'file', size: 10, mod: 1 }] },
    { name: 'dist', kind: 'folder', size: 20, children: [{ name: 'b.js', kind: 'file', size: 20, mod: 1 }] }
  ] });
  assert.deepEqual(ds.tempCategories.flatMap(category => category.items.map(item => item.path)), ['/build/project/dist']);
});
