// ---------- 連線:開房間、加入、掃 QR 碼 ----------
const NU = { st: 'menu', link: null, code: '', qr: null, link2: '', cam: null, vid: null, camErr: '', msg: '', why: '', t: 0, busy: 0, mine: null, his: null };
const netCan = () => typeof RTCPeerConnection === 'function', netURL = c => /^https?:$/.test(location.protocol) && window.top === window ? location.href.split('#')[0] + '#j=' + c : c;
function camOn() { // 打開鏡頭。有鏡頭權限時,瀏覽器才肯給真正的區域網路位址,比較容易連上
  if (NU.cam) return Promise.resolve(true); const M = navigator.mediaDevices; if (!M || !M.getUserMedia) { NU.camErr = '這裡不能用鏡頭,請用下面的連線碼'; return Promise.resolve(false); }
  return M.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(s => { if (NU.st === 'menu' || NET) { for (const t of s.getTracks()) t.stop(); return false; } NU.cam = s; NU.camErr = ''; const v = NU.vid = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; v.srcObject = s; document.body.appendChild(v); const q = v.play(); if (q && q.catch) q.catch(() => { }); return true; }, e => { NU.camErr = e && e.name === 'NotAllowedError' ? '沒有鏡頭權限,請改用連線碼' : '打不開鏡頭,請改用連線碼'; return false; });
}
function camOff() { if (NU.cam) for (const t of NU.cam.getTracks()) t.stop(); if (NU.vid) { NU.vid.srcObject = null; NU.vid.remove(); } NU.cam = NU.vid = null; }
let scanC = null, scanT = 0, scanB = 0, scanD = null;
function scanTick(fn) { // 每秒看 8 次鏡頭裡有沒有 QR 碼
  const v = NU.vid, now = performance.now(); if (!v || v.readyState < 2 || !v.videoWidth || scanB || now - scanT < 120) return; scanT = now; const s = Math.min(v.videoWidth, v.videoHeight), N = 480; if (!scanC) { scanC = document.createElement('canvas'); scanC.width = scanC.height = N; if (typeof BarcodeDetector === 'function') try { scanD = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { } }
  const g = scanC.getContext('2d', { willReadFrequently: true }); g.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, N, N); const own = () => { const r = jsQR(g.getImageData(0, 0, N, N).data, N, N, { inversionAttempts: 'dontInvert' }); if (r && r.data) fn(r.data); };
  if (!scanD || scanT % 3 < 1) return own(); scanB = 1; scanD.detect(scanC).then(L => { scanB = 0; if (L.length && L[0].rawValue) fn(L[0].rawValue); }, () => { scanB = 0; scanD = null; });
}
// ---------- 流程 ----------
function netReset2(st = 'menu') { if (NU.link && !NET) NU.link.close(); NU.link = null; NU.code = ''; NU.qr = null; NU.msg = ''; NU.busy = 0; NU.t = 0; NU.his = null; NU.st = st; if (st === 'menu' || st === 'fail') camOff(); }
function netFail(why) { netReset2('fail'); NU.why = why; if (G.ui !== 'net') openUI('net'); sfx('no'); }
function netHook(L) {
  NU.link = L; L.on = {
    open() { saveGame(); NU.mine = JSON.parse(JSON.stringify(SV)); L.say({ k: 'hi', v: BUILD, sv: NU.mine, opt: netOpt(OPT) }); NU.msg = '連上了,準備開始……'; },
    msg(m) { netMsg(L, m); }, lost() { if (NET && NET.link === L) netLost(); else if (NU.link === L) netFail('net'); },
  };
}
function netMsg(L, m) {
  const N = NET; if (m.k === 'hi') { if (NU.his || N) return; if (m.v !== BUILD) { L.say({ k: 'ver' }); setTimeout(() => netFail('ver'), 200); return; } NU.his = { sv: m.sv, opt: m.opt || {} }; if (L.host) { const s = VRND() * 4294967296 | 0; L.say({ k: 'go', s }); netBegin(0, L, s); } }
  else if (m.k === 'ver') netFail('ver'); else if (m.k === 'go' && !L.host && NU.his && !N) netBegin(1, L, m.s | 0);
  else if (!N || N.link !== L) return; else if (m.k === 'c') { if (Number.isInteger(m.i) && m.i >= 0 && m.i < 65500 && typeof m.f === 'string') N.cmd[1 - N.me][m.i] = [m.f, m.a]; } else if (m.k === 'hid') N.away = m.v ? 1 : 0; else if (m.k === 'bye') { toast('隊友離開了,你可以自己繼續玩', '#ffb53d', 5); netEnd(true); }
}
function netBegin(me, L, seed) { const mine = NU.mine, his = NU.his; NU.link = null; netReset2(); try { netStart(me, L, mine, his, seed); } catch (e) { console.error(e); if (NET) netEnd(false); L.close(); netFail('bad'); } }
async function netHost() { netReset2('host'); if (!netCan()) return netFail('old'); NU.busy = 1; const L = new NetLink(true); netHook(L); await camOn(); try { const c = await L.offer(); if (NU.link !== L) return; if (!c) return netFail('addr'); NU.code = c; NU.qr = qrMake(netURL(c)); NU.busy = 0; } catch (e) { console.error(e); if (NU.link === L) netFail('old'); } }
async function netJoin(code) { netReset2('join'); if (!netCan()) return netFail('old'); if (code) return netRead(code); await camOn(); }
async function netRead(s) { // 掃到或貼上一段連線碼
  if (NU.busy || G.ui !== 'net') return; const q = netUnpack(String(s)), h = NU.st === 'host'; if (!q) { NU.msg = '這不是這個遊戲的連線碼'; return; } if (q.kind !== (h ? 2 : 1)) { NU.msg = h ? '這是你自己的,要掃隊友手機上的' : '這是回覆用的,要掃「開房間」那支手機'; return; } if (q.ver !== BUILD) return netFail('ver');
  NU.busy = 1; NU.msg = ''; sfx('item'); try {
    if (h) { NU.st = 'wait'; NU.t = 0; await NU.link.accept(q); return; }
    const L = new NetLink(false); netHook(L); const c = await L.answer(q); if (NU.link !== L) return; if (!c) return netFail('addr'); NU.code = c; NU.qr = qrMake(c); NU.st = 'reply'; NU.busy = 0; camOff();
  } catch (e) { console.error(e); if (NU.st !== 'menu') netFail('bad'); }
}
function netCopy(s, share) { const ok = () => toast('複製好了,傳給隊友貼上', '#6fe87a'), no = () => { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(t); t.select(); let r = false; try { r = document.execCommand('copy'); } catch (e) { } t.remove(); if (r) ok(); else toast('這裡不能複製', '#ff8a8a'); }; if (share && navigator.share) { navigator.share({ title: '怪物大亂鬥', url: s }).catch(() => { }); return; } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok, no); else no(); }
function netPaste() { let s = null; try { s = window.prompt('把隊友傳來的連線碼或連結貼在這裡'); } catch (e) { } if (s) netRead(s); }
function netFromHash() { const m = /[#&]j=(MB1[\w-]+)/.exec(location.hash || ''); if (!m) return; try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) { } pushUI('net'); netJoin(m[1]); }
addEventListener('hashchange', () => { if (!NET && G.scene === 'title') netFromHash(); });
document.addEventListener('visibilitychange', () => { if (NET && NET.link) NET.link.say({ k: 'hid', v: document.hidden ? 1 : 0 }); });
// ---------- 畫面 ----------
function drawQR(q, x, y, S) { // 每一格都對齊螢幕的點,邊緣才會利
  pbox(x, y, S, S, 3, '#fff', OUT); const T = X.getTransform(), s = Math.max(1, Math.floor((S - 12) * T.a / (q.n + 7))), W = s * q.n, ox = Math.round(T.e + (x + S / 2) * T.a - W / 2), oy = Math.round(T.f + (y + S / 2) * T.a - W / 2); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; for (let j = 0; j < q.n; j++) for (let i = 0; i < q.n; i++) if (q.m[j * q.n + i]) { let e = i; while (e < q.n && q.m[j * q.n + e]) e++; X.fillRect(ox + i * s, oy + j * s, (e - i) * s, s); i = e; } uiSpace();
}
function drawCam(x, y, S) { // 鏡頭畫面 + 對準框
  pbox(x, y, S, S, 3, '#1a1426', OUT); const v = NU.vid; if (v && v.readyState >= 2 && v.videoWidth) { const s = Math.min(v.videoWidth, v.videoHeight); X.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, x + 6, y + 6, S - 12, S - 12); const m = S * 0.16, l = S * 0.13, w = 6; X.fillStyle = '#ffe14d'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = a ? x + S - m : x + m, py = b ? y + S - m : y + m; X.fillRect(a ? px - l : px, b ? py - w : py, l, w); X.fillRect(a ? px - w : px, b ? py - l : py, w, l); } }
  else if (NU.camErr) para(NU.camErr, x + S / 2, y + S / 2 - 16, 22, '#ffb0a0', S - 40, 0.5); else txt('正在打開鏡頭……', x + S / 2, y + S / 2, 22, '#cfc6e6');
}
const netStep2 = (n, s, x, y, w) => { pbox(x, y - 21, 42, 42, 4, ACC, OUT); txt(n, x + 21, y + 1, 26, '#fff'); para(s, x + 54, y - (measure(s, 24) > w - 54 ? 14 : 0), 24, '#fff', w - 54, 0); };
P.net = () => {
  if (NET) { G.ui = null; return; } const st = NU.st, e = UE, x0 = 60 - e, W = 1160 + e * 2, back = () => { if (st === 'menu') { closeUI(); if (!G.ui && G.scene === 'title') openUI('title'); } else netReset2(); }; NU.t += 1 / 60; if (G.scene === 'title') titleBg(); dim(0.55);
  if (st === 'menu') {
    panel(210, 60, 860, 600, TOUCH ? '兩支手機一起玩' : '連線一起玩'); txt(TOUCH ? '兩支手機連到同一個 Wi-Fi,或一支開熱點給另一支' : '兩台都連到同一個 Wi-Fi(手機和電腦也可以)', 640, 126, 25, '#ffe14d'); btn('host', 260, 162, 370, 170, '開房間', () => netHost(), { c: '#e0573a', size: 42, sub: '給隊友掃我的 QR 碼' }); btn('join', 650, 162, 370, 170, '加入房間', () => netJoin(), { c: '#3a7bd0', size: 42, sub: '用鏡頭掃隊友的 QR 碼' });
    netStep2('1', '一個人「開房間」,另一個人「加入房間」', 270, 378, 740); netStep2('2', '加入的人先掃開房間的人,再換過來掃一次', 270, 434, 740); netStep2('3', '進到同一張地圖,一起打怪、救人、放合體大招', 270, 490, 740); txt(TOUCH ? '不用帳號,兩支手機直接對連' : '不用帳號,兩台直接對連', 640, 540, 21, '#cfc6e6'); btn('back', 500, 572, 280, 62, '返回', back, { c: '#51466e', size: 24 }); return;
  }
  const bx = x0 + W - 250, S = 540; if (st === 'fail') {
    const w = NU.why, T = w === 'ver' ? ['兩支手機的遊戲版本不一樣', '兩支都重新整理一次,再連一次'] : w === 'old' ? ['這個瀏覽器不能連線', 'iPhone 用 Safari、Android 用 Chrome 打開'] : w === 'addr' ? ['找不到網路', '先連上 Wi-Fi,或打開手機熱點,再試一次'] : w === 'bad' ? ['連線碼讀不出來', '回上一頁重新開一次房間'] : ['沒有連上', '學校、餐廳的 Wi-Fi 常常會擋,改用一支手機開熱點最穩'];
    panel(210, 150, 860, 400, '連線失敗'); txt(T[0], 640, 240, 34, '#ffb0a0'); txt(T[1], 640, 300, fitS(T[1], 24, 800), '#fff'); if (w === 'net') txt('也要確定兩支手機連的是同一個 Wi-Fi', 640, 340, 22, '#cfc6e6'); btn('again', 300, 400, 330, 90, '再試一次', () => netReset2(), { c: '#4caf50', size: 30 }); btn('back', 650, 400, 330, 90, '返回', () => { netReset2(); closeUI(); if (!G.ui && G.scene === 'title') openUI('title'); }, { c: '#51466e', size: 28 }); return;
  }
  panel(x0, 44, W, 652, st === 'host' ? '開房間' : st === 'wait' ? '連線中' : '加入房間');
  if (st === 'wait') { txt('正在和隊友連線' + '…'.repeat(1 + (NU.t * 2 | 0) % 3), 640, 330, 40, '#ffe14d'); btn('back', 500, 440, 280, 72, '取消', back, { c: '#51466e', size: 26 }); if (NU.t > 15) netFail('net'); return; }
  const lx = x0 + 28, rx = lx + S + 26, rw = x0 + W - 26 - rx;
  if (st === 'host') {
    if (NU.qr) drawQR(NU.qr, lx, 96, S); else { pbox(lx, 96, S, S, 3, '#1a1426', OUT); txt('準備中……', lx + S / 2, 96 + S / 2, 28, '#cfc6e6'); } netStep2('1', '隊友按「加入房間」,掃左邊這張', rx, 122, rw); netStep2('2', '隊友也會出現一張,用這個鏡頭對準它', rx, 176, rw); const C = Math.min(410, rw - 226); drawCam(rx, 226, C); if (NU.msg) txt(NU.msg, rx, 226 + C + 26, fitS(NU.msg, 22, rw), '#ffb53d', 0);
    if (NU.qr) { btn('share', bx, 236, 220, 84, '傳連結', () => netCopy(netURL(NU.code), 1), { c: '#51466e', size: 26 }); btn('paste', bx, 344, 220, 84, '貼連線碼', netPaste, { c: '#51466e', size: 26 }); if (!NU.busy) scanTick(netRead); } btn('back', bx, 552, 220, 84, '返回', back, { c: '#c0455a', size: 26 });
  } else if (st === 'join') {
    drawCam(lx, 96, S); netStep2('1', '隊友按「開房間」', rx, 130, rw); netStep2('2', '用鏡頭對準隊友螢幕上的 QR 碼', rx, 194, rw); if (NU.msg) para(NU.msg, rx, 262, 23, '#ffb53d', rw, 0); if (NU.busy) txt('讀到了,準備中……', rx, 310, 26, '#6fe87a', 0); else scanTick(netRead); btn('paste', bx, 448, 220, 84, '貼連線碼', netPaste, { c: '#51466e', size: 26 }); btn('back', bx, 552, 220, 84, '返回', back, { c: '#c0455a', size: 26 });
  } else { // reply
    drawQR(NU.qr, lx, 96, S); netStep2('3', '換隊友掃這一張', rx, 130, rw); para('把這個畫面轉過去,對準隊友手機的鏡頭。連上之後會自動開始。', rx, 184, 24, '#cfc6e6', rw, 0); if (NU.msg) txt(NU.msg, rx, 320, 26, '#6fe87a', 0); btn('copy', bx, 448, 220, 84, '複製連線碼', () => netCopy(NU.code), { c: '#51466e', size: 24 }); btn('back', bx, 552, 220, 84, '返回', back, { c: '#c0455a', size: 26 }); if (NU.t > 180) netFail('net');
  }
};
// ---------- 斷線 ----------
function netLost() { if (NET) { NET.lost = 1; NET.wait = 99; } }
function netBye() { const N = NET; if (!N) return; const L = N.link; N.link = null; if (L) { L.on = {}; L.say({ k: 'bye' }); setTimeout(() => L.close(), 400); } }
P.netwait = () => { // 隊友沒有回應
  const N = NET; if (!N || !N.lost && N.wait < 1) { G.ui = null; resetUI(); return; } dim(0.5); panel(310, 190, 660, 330, N.lost ? '斷線了' : '等隊友'); txt(N.lost ? '和隊友的連線斷了' : N.away ? '隊友切到別的畫面了' : '收不到隊友的消息', 640, 268, 30, '#ffe14d'); txt(N.lost ? '進度都有存,可以自己繼續玩' : '隊友回來就會自動繼續', 640, 316, 23); btn('solo', 350, 370, 280, 84, '自己繼續玩', () => { NET.bye = 'solo'; }, { c: '#4caf50', size: 27 }); btn('quit', 650, 370, 280, 84, '回標題', () => toTitle(), { c: '#51466e', size: 27 });
};
