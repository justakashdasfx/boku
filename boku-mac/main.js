const { app, Tray, Menu, BrowserWindow, nativeImage, clipboard } = require('electron');
const path = require('path'), os = require('os'), QR = require('qrcode');
const PORT = 7878;
let tray, qrWin, setWin, sig = '';
if (!app.requestSingleInstanceLock()) app.quit();
app.on('window-all-closed', () => {});
app.on('certificate-error', (e, wc, url, err, cert, cb) => {
  if (url.startsWith('https://localhost:' + PORT)) { e.preventDefault(); cb(true); } else cb(false);
});
const ip = () => {
  const n = Object.values(os.networkInterfaces()).flat().find(i => (i.family === 'IPv4' || i.family === 4) && !i.internal);
  return n ? n.address : null;
};
const url = () => `https://${ip() || 'localhost'}:${PORT}`;
function win(w, h) {
  const b = new BrowserWindow({ width: w, height: h, resizable: false, minimizable: false, backgroundColor: '#0C0D12', title: 'Boku', webPreferences: { sandbox: true } });
  app.focus({ steal: true });
  return b;
}
async function showQR() {
  if (qrWin && !qrWin.isDestroyed()) return qrWin.show();
  qrWin = win(340, 440);
  const img = await QR.toDataURL(url(), { margin: 1, width: 260, color: { dark: '#0C0D12', light: '#EDEAF7' } });
  const html = `<body style="margin:0;background:#0C0D12;color:#EDEAF7;font-family:-apple-system,system-ui,sans-serif;text-align:center;-webkit-user-select:none">
  <h2 style="margin:28px 0 4px;font-size:22px">Open Boku on your phone</h2>
  <p style="margin:0 0 18px;color:#8A8DA3;font-size:14px">Scan with the phone camera</p>
  <img src="${img}" width="260" height="260" style="border-radius:16px">
  <p style="margin:16px 0 2px;font-size:15px">${url()}</p>
  <p style="margin:0;color:#8A8DA3;font-size:13px">Accept the certificate warning once.</p></body>`;
  qrWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
}
function openSettings() {
  if (setWin && !setWin.isDestroyed()) return setWin.show();
  setWin = win(720, 780);
  setWin.loadURL(`https://localhost:${PORT}/settings`);
}
function refresh() {
  const seen = global.bokuSeen && Date.now() - global.bokuSeen < 90000;
  const status = global.bokuErr ? `Port ${PORT} is busy` : seen ? 'Phone connected' : 'Waiting for phone';
  const login = app.getLoginItemSettings().openAtLogin;
  const s = [status, ip(), login].join('|');
  if (s === sig) return;
  sig = s;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Boku', enabled: false },
    { label: status, enabled: false },
    { type: 'separator' },
    { label: 'Show QR code for phone', click: showQR },
    { label: 'Copy phone address', click: () => clipboard.writeText(url()) },
    { label: 'Open settings', click: openSettings },
    { type: 'separator' },
    { label: 'Launch at login', type: 'checkbox', checked: login, click: i => { app.setLoginItemSettings({ openAtLogin: i.checked }); } },
    { label: 'Quit Boku', role: 'quit' }
  ]));
}
app.whenReady().then(() => {
  if (app.dock) app.dock.hide();
  process.env.BOKU_DATA = app.getPath('userData');
  require('./helper.js');
  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets', 'iconTemplate.png')));
  tray.setToolTip('Boku');
  refresh();
  setInterval(refresh, 5000);
});
