'use strict';
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const PAGES = new Set(['index.html','buyuk-dosyalar.html','yinelenenler.html','gecici-dosyalar.html','raporlar.html','ayiklama.html']);
function isTrustedDocumentURL(value, rendererRoot) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'file:' || url.host || url.search) return false;
    const target = path.resolve(fileURLToPath(url));
    const normalize = value => process.platform === 'win32' ? value.toLowerCase() : value;
    return normalize(path.dirname(target)) === normalize(path.resolve(rendererRoot)) && PAGES.has(path.basename(target));
  } catch (_) { return false; }
}
function assertTrustedSender(event, webContents, rendererRoot) {
  if (!event || !webContents || event.sender !== webContents || event.senderFrame !== webContents.mainFrame || !isTrustedDocumentURL(event.senderFrame?.url, rendererRoot)) {
    throw new Error('Untrusted application request.');
  }
}
// The renderer only needs its own packaged files plus in-memory data/blob URLs.
// A file: URL with a host is a network share and could leak Windows credentials.
function isAllowedRequestURL(value, rendererRoot) {
  try {
    const url = new URL(value);
    if (['data:', 'blob:', 'devtools:'].includes(url.protocol)) return true;
    if (url.protocol !== 'file:' || url.host) return false;
    const relative = path.relative(path.resolve(rendererRoot), path.resolve(fileURLToPath(url)));
    return relative !== '' && relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
  } catch (_) { return false; }
}
// Allowlist: an unknown extension asks for confirmation instead of running silently.
const PASSIVE_EXTENSIONS = new Set([
  'mp4','mov','mkv','avi','m4v','webm','wmv','mp3','aiff','wav','flac','m4a','aac','ogg',
  'png','jpg','jpeg','gif','heic','tif','tiff','bmp','webp','psd','raw',
  'zip','tar','gz','rar','7z','tgz','pdf','docx','xlsx','pptx','txt','md','csv','log'
]);
function needsOpenConfirmation(target) {
  // Windows ignores trailing dots and spaces, so "a.exe. " is still a program.
  const name = path.basename(String(target)).replace(/[. ]+$/, '');
  return !PASSIVE_EXTENSIONS.has(path.extname(name).slice(1).toLowerCase());
}
// Direction overrides can make "gpj.exe" look like an image in a dialog.
function displayName(target) {
  return path.basename(String(target)).replace(/[\u0000-\u001f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '\ufffd');
}
// NTFS stream names ("file.exe:x.txt") would disguise the real file type.
function hasAlternateStream(root, target) {
  return process.platform === 'win32' && path.relative(path.resolve(root), path.resolve(target)).includes(':');
}
module.exports = { isTrustedDocumentURL, assertTrustedSender, isAllowedRequestURL, needsOpenConfirmation, displayName, hasAlternateStream };
