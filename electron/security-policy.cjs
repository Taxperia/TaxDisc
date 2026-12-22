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
// Çift tıklandığında program, betik veya kurulum başlatan türler.
const RUNNABLE = new Set(('exe com scr pif cpl msc msi msp mst msix msixbundle appx appxbundle appinstaller application gadget '
  + 'bat cmd ps1 psm1 psd1 ps1xml psc1 vb vbs vbe js jse ws wsf wsc wsh hta jar jnlp py pyw pyz pl rb sh '
  + 'lnk url website scf reg inf chm hlp iso img vhd vhdx settingcontent-ms library-ms search-ms diagcab theme themepack desktopthemepackfile '
  + 'docm dotm xlsm xltm xlam xll pptm potm ppam ppsm sldm accde accdb mde adp slk iqy rdp ade app command desktop').split(' '));
function canRunCode(target) {
  // Windows ad sonundaki nokta ve boşlukları yok sayar: "a.exe." yine a.exe açar.
  const name = path.win32.basename(String(target)).replace(/[. ]+$/, '');
  return RUNNABLE.has(path.extname(name).slice(1).toLowerCase());
}
module.exports = { isTrustedDocumentURL, assertTrustedSender, canRunCode };
