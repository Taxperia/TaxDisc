'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { isTrustedDocumentURL, assertTrustedSender, isAllowedRequestURL, needsOpenConfirmation, displayName, hasAlternateStream } = require('../electron/security-policy.cjs');
const root = path.resolve(__dirname, '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;
test('only maintained local pages can use the application bridge', () => {
  assert.equal(isTrustedDocumentURL(url + '#path=example', root), true);
  for (const value of ['https://github.com/Taxperia/TaxDisc','data:text/html,test',pathToFileURL(path.join(root, 'other.html')).href,pathToFileURL(path.join(root, 'assets', 'index.html')).href,url + '?external=true']) assert.equal(isTrustedDocumentURL(value, root), false);
});
test('IPC requests are bound to the expected window and top-level frame', () => {
  const frame = { url }, wc = { mainFrame: frame };
  assert.doesNotThrow(() => assertTrustedSender({ sender: wc, senderFrame: frame }, wc, root));
  assert.throws(() => assertTrustedSender({ sender: {}, senderFrame: frame }, wc, root));
  assert.throws(() => assertTrustedSender({ sender: wc, senderFrame: { url } }, wc, root));
  frame.url = 'https://example.invalid/';
  assert.throws(() => assertTrustedSender({ sender: wc, senderFrame: frame }, wc, root));
});
test('renderer requests stay inside the packaged application files', () => {
  for (const value of [url, pathToFileURL(path.join(root, 'js', 'common.js')).href, 'data:image/png;base64,AA==', 'blob:file:///id']) assert.equal(isAllowedRequestURL(value, root), true, value);
  for (const value of ['http://example.invalid/', 'https://example.invalid/', 'ws://example.invalid/', 'ftp://example.invalid/', 'file://server/share/a.png', 'file:////server/share/a.png', pathToFileURL(path.resolve(root, '..', 'other.txt')).href, 'not a url']) assert.equal(isAllowedRequestURL(value, root), false, value);
});
test('files that can run code require confirmation before opening', () => {
  for (const name of ['a.exe', 'A.EXE', 'a.exe.', 'a.exe ', 'photo.jpg.scr', 'a.lnk', 'a.bat', 'a.ps1', 'a.js', 'a.html', 'a.url', 'a.iso', 'a.docm', 'a.unknown', 'noextension']) assert.equal(needsOpenConfirmation(path.join(root, name)), true, name);
  for (const name of ['a.pdf', 'a.JPG', 'a.mp4', 'a.zip', 'a.txt']) assert.equal(needsOpenConfirmation(path.join(root, name)), false, name);
  assert.equal(displayName(path.join(root, 'photo\u202egpj.exe')), 'photo\ufffdgpj.exe');
});
test('alternate data streams cannot disguise a file type', { skip: process.platform !== 'win32' }, () => {
  assert.equal(hasAlternateStream(root, path.join(root, 'a.exe:x.txt')), true);
  assert.equal(hasAlternateStream(root, path.join(root, 'a.txt')), false);
});
test('packaged builds disable Node entry points and require the verified archive', () => {
  assert.deepEqual(require('../package.json').build.electronFuses, { runAsNode: false, enableNodeOptionsEnvironmentVariable: false, enableNodeCliInspectArguments: false, enableEmbeddedAsarIntegrityValidation: true, onlyLoadAppFromAsar: true });
});
