// ---------- 連線:開房間、加入、掃 QR 碼 ----------
const NU = { rel: null, no: '', num: '', two: 0, off: null, ans: null, tries: 0, tl: 0, st: 'menu', link: null, code: '', qr: null, qs: null, cam: null, vid: null, camErr: '', msg: '', why: '', t: 0, busy: 0, mine: null, his: null };
const netCan = () => typeof RTCPeerConnection === 'function', NHOME = 'https://easondefgh.github.io/-/', netURL = c => (/^https?:$/.test(location.protocol) && window.top === window ? location.href.split(/[?#]/)[0] : NHOME) + (c.length > 6 ? '#j=' : '#r=') + c; // 用檔案打開的電腦,QR 碼給公開的連結,手機相機才打得開
function camOn() { // 打開鏡頭。有鏡頭權限時,瀏覽器才肯給真正的區域網路位址,比較容易連上
  if (NU.cam) return Promise.resolve(true); const M = navigator.mediaDevices; if (!M || !M.getUserMedia) { NU.camErr = '這裡不能用鏡頭'; return Promise.resolve(false); }
  return M.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(s => { if (NU.st === 'menu' || NET) { for (const t of s.getTracks()) t.stop(); return false; } NU.cam = s; NU.camErr = ''; const v = NU.vid = document.createElement('video'); v.muted = v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none'; v.srcObject = s; document.body.appendChild(v); const q = v.play(); if (q && q.catch) q.catch(() => { }); return true; }, e => { NU.camErr = e && e.name === 'NotAllowedError' ? '沒有鏡頭權限' : '打不開鏡頭'; return false; });
}
function camOff() { if (NU.cam) for (const t of NU.cam.getTracks()) t.stop(); if (NU.vid) { NU.vid.srcObject = null; NU.vid.remove(); } NU.cam = NU.vid = null; }
let scanC = null, scanT = 0, scanB = 0, scanD = null;
function scanTick(fn) { // 每秒看 8 次鏡頭裡有沒有 QR 碼
  const v = NU.vid, now = performance.now(); if (!v || v.readyState < 2 || !v.videoWidth || scanB || now - scanT < 120) return; scanT = now; const s = Math.min(v.videoWidth, v.videoHeight), N = 480; if (!scanC) { scanC = document.createElement('canvas'); scanC.width = scanC.height = N; if (typeof BarcodeDetector === 'function') try { scanD = new BarcodeDetector({ formats: ['qr_code'] }); } catch (e) { } }
  const g = scanC.getContext('2d', { willReadFrequently: true }); g.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, 0, 0, N, N); const own = () => { const r = jsQR(g.getImageData(0, 0, N, N).data, N, N, { inversionAttempts: 'dontInvert' }); if (r && r.data) fn(r.data); };
  if (!scanD || scanT % 3 < 1) return own(); scanB = 1; scanD.detect(scanC).then(L => { scanB = 0; if (L.length && L[0].rawValue) fn(L[0].rawValue); }, () => { scanB = 0; scanD = null; });
}
// ---------- 流程 ----------
function netReset2(st = 'menu') { if (NU.link && !NET) NU.link.close(); NU.link = null; if (NU.rel) NU.rel.close(); NU.rel = NU.off = NU.ans = null; NU.no = NU.num = NU.code = ''; NU.qr = NU.qs = null; NU.msg = NU.camErr = ''; NU.busy = NU.two = NU.tries = 0; NU.t = 0; NU.his = null; NU.st = st; if (st === 'menu' || st === 'fail') camOff(); }
function netFail(why) { netReset2('fail'); NU.why = why; if (G.ui !== 'net') openUI('net'); sfx('no'); }
function netHook(L) {
  NU.link = L; L.on = {
    open() { saveGame(); NU.mine = JSON.parse(JSON.stringify(SV)); L.say({ k: 'hi', v: BUILD, sv: NU.mine, opt: netOpt(OPT) }); NU.msg = '連上了,準備開始……'; },
    msg(m) { netMsg(L, m); }, lost() { if (NET && NET.link === L) netLost(); else if (NU.link !== L) return; else if (!L.host && NU.off && !NU.his && NU.tries++ < 8) netReply().catch(() => netFail('bad')); else netFail('net'); }, // 等太久,對方還沒收到回覆:重做一份
  };
}
function netMsg(L, m) {
  const N = NET; if (m.k === 'hi') { if (NU.his || N) return; if (m.v !== BUILD) { L.say({ k: 'ver' }); setTimeout(() => netFail('ver'), 200); return; } NU.his = { sv: m.sv, opt: m.opt || {} }; if (L.host) { const s = VRND() * 4294967296 | 0; L.say({ k: 'go', s }); netBegin(0, L, s); } }
  else if (m.k === 'ver') netFail('ver'); else if (m.k === 'go' && !L.host && NU.his && !N) netBegin(1, L, m.s | 0);
  else if (!N || N.link !== L) return; else if (m.k === 'c') { if (Number.isInteger(m.i) && m.i >= 0 && m.i < 65500 && typeof m.f === 'string') N.cmd[1 - N.me][m.i] = [m.f, m.a]; } else if (m.k === 'hid') N.away = m.v ? 1 : 0; else if (m.k === 'bye') { toast('隊友離開了,你可以自己繼續玩', '#ffb53d', 5); netEnd(true); }
}
function netBegin(me, L, seed) { const mine = NU.mine, his = NU.his; NU.link = null; netReset2(); try { netStart(me, L, mine, his, seed); } catch (e) { console.error(e); if (NET) netEnd(false); L.close(); netFail('bad'); } }
const netRel = (no, me) => { if (NU.rel) NU.rel.close(); return NU.rel = new NetRelay(no, me); };
function netHost() { // 開房間:等隊友掃 QR 碼或輸入房號,掃一次就連上
  netReset2('host'); if (!netCan()) return netFail('old'); if (!relCan()) return netTwo(); NU.no = String(netRnd6()); NU.qs = qrMake(netURL(NU.no)); netRel(NU.no, 'h').on = netGuest; // QR 碼只放房號,格子大比較好掃
}
async function netGuest(c, src) { // 有人要加入:做好回覆請轉接站送過去
  const q = netUnpack(c), R = NU.rel; if (!q || NET || !R || NU.st !== 'host' && NU.st !== 'wait') return; if (q.ver !== BUILD) { if (NU.ans && NU.ans.u === src) return; NU.ans = { u: src }; const T = new NetLink(true), o = await T.offer().catch(() => ''); T.close(); if (o) R.say(o, src); return; } // 版本不同:讓對方知道這裡是哪一版
  if (q.kind === 2) { if (NU.st === 'host' && NU.two) netRead(c); return; } if (NU.ans && NU.ans.u === q.u) { if (NU.ans.c) R.say(NU.ans.c, src); return; }
  const A = NU.ans = { u: q.u, c: '' }, L = new NetLink(true); if (NU.link) NU.link.close(); netHook(L); try { const a = await L.answer(q); if (NU.link !== L) return; if (!a) return netFail('addr'); A.c = a; NU.st = 'wait'; NU.t = 0; sfx('item'); R.say(a, src); } catch (e) { console.error(e); if (NU.ans === A) NU.ans = null; }
}
async function netTwo() { // 沒有網路:互掃兩次
  NU.two = 1; camOn(); if (NU.link) return; const L = new NetLink(true); netHook(L); try { const c = await L.offer(NU.no); if (NU.link !== L) return; if (!c) return netFail('addr'); NU.code = c; NU.qr = qrMake(netURL(c)); } catch (e) { console.error(e); if (NU.link === L) netFail('old'); }
}
async function netJoin(code) { netReset2('join'); if (!netCan()) return netFail('old'); if (code) return netRead(code); if (TOUCH) await camOn(); }
async function netFind(no) { // 掃到或輸入房號:請轉接站把請求送給開房間的人
  netReset2('find'); if (!netCan()) return netFail('old'); if (!relCan()) return netFail('relay'); NU.no = no; const L = new NetLink(false); netHook(L);
  netRel(no, 'g').on = c => { const q = netUnpack(c); if (!q || NU.link !== L || NU.st !== 'find') return; if (q.ver !== BUILD) return netOld(q.ver, '#r=' + no); if (q.kind !== 2) return; NU.st = 'wait'; NU.t = 0; L.accept(q).catch(e => { console.error(e); netFail('bad'); }); };
  try { const c = await L.offer(); if (NU.link !== L) return; if (!c) return netFail('addr'); NU.rel.sayTill(c, () => NU.link !== L || NU.st !== 'find'); } catch (e) { console.error(e); if (NU.link === L) netFail('old'); }
}
function netOld(v, h) { // 版本不一樣:網頁先自己重新整理一次,還是不一樣才說
  if (/^https?:$/.test(location.protocol) && window.top === window && G.scene !== 'run' && /^[0-9a-f]{6}$/.test(v) && !location.search.includes(v)) { saveGame(); location.replace(location.href.split(/[?#]/)[0] + '?v=' + v + h); } else netFail('ver');
}
async function netRead(s) { // 掃到或貼上一段連線碼
  if (NU.busy || G.ui !== 'net') return; const h = NU.st === 'host', r = !h && /(?:[#&]r=|^\s*)(\d{3})\s?(\d{3})(?!\d)/.exec(s); if (r) { sfx('item'); return netFind(r[1] + r[2]); } const q = netUnpack(String(s)); if (!q) { NU.msg = '這不是這個遊戲的連線碼'; return; } if (q.kind !== (h ? 2 : 1)) { NU.msg = h ? '這是你自己的,要掃隊友那台的' : '這是回覆用的,要掃「開房間」那台'; return; } if (q.ver !== BUILD) return h ? netFail('ver') : netOld(q.ver, '#j=' + (/MB1[\w-]+/.exec(s) || [''])[0]);
  NU.busy = 1; NU.msg = ''; sfx('item'); try { if (h) { NU.st = 'wait'; NU.t = 0; await NU.link.accept(q); return; } NU.off = q; NU.tries = 0; await netReply(); } catch (e) { console.error(e); if (NU.st !== 'menu') netFail('bad'); }
}
async function netReply() { // 互掃:做好回覆。有網路就自動送過去,送不到再讓對方掃
  const L = new NetLink(false); netHook(L); const c = await L.answer(NU.off), no = relCan() && NU.off && NU.off.no; if (NU.link !== L) return; if (!c) return netFail('addr'); NU.code = c; NU.qr = qrMake(c); NU.busy = 0; camOff(); if (NU.st !== 'reply') { NU.st = no ? 'send' : 'reply'; NU.t = 0; }
  if (no) (NU.rel || netRel(no, 'g')).sayTill(c, () => NU.link !== L || !!NU.his);
}
function netCopy(s, share) { const ok = () => toast('複製好了,傳給隊友貼上', '#6fe87a'), no = () => { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(t); t.select(); let r = false; try { r = document.execCommand('copy'); } catch (e) { } t.remove(); if (r) ok(); else toast('這裡不能複製', '#ff8a8a'); }; if (share && navigator.share) { navigator.share({ title: '怪物大亂鬥', url: s }).catch(() => { }); return; } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok, no); else no(); }
function netPaste() { let s = null; try { s = window.prompt('把隊友傳來的連線碼或連結貼在這裡'); } catch (e) { } if (s) netRead(s); }
function netFromHash() { const m = /[#&](?:j=(MB1[\w-]+)|r=(\d{6})(?!\d))/.exec(location.hash || ''); if (!m) return; try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) { } pushUI('net'); if (m[1]) netJoin(m[1]); else netFind(m[2]); }
addEventListener('hashchange', () => { if (!NET && G.scene === 'title') netFromHash(); });
document.addEventListener('visibilitychange', () => { if (NET && NET.link) NET.link.say({ k: 'hid', v: document.hidden ? 1 : 0 }); });
// ---------- 畫面 ----------
function drawQR(q, x, y, S) { // 每一格都對齊螢幕的點,邊緣才會利
  pbox(x, y, S, S, 3, '#fff', OUT); const T = X.getTransform(), s = Math.max(1, Math.floor((S - 12) * T.a / (q.n + 7))), W = s * q.n, ox = Math.round(T.e + (x + S / 2) * T.a - W / 2), oy = Math.round(T.f + (y + S / 2) * T.a - W / 2); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; for (let j = 0; j < q.n; j++) for (let i = 0; i < q.n; i++) if (q.m[j * q.n + i]) { let e = i; while (e < q.n && q.m[j * q.n + e]) e++; X.fillRect(ox + i * s, oy + j * s, (e - i) * s, s); i = e; } uiSpace();
}
function drawCam(x, y, S) { // 鏡頭畫面 + 對準框
  pbox(x, y, S, S, 3, '#1a1426', OUT); const v = NU.vid; if (v && v.readyState >= 2 && v.videoWidth) { const s = Math.min(v.videoWidth, v.videoHeight); X.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, x + 6, y + 6, S - 12, S - 12); const m = S * 0.16, l = S * 0.13, w = 6; X.fillStyle = '#ffe14d'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = a ? x + S - m : x + m, py = b ? y + S - m : y + m; X.fillRect(a ? px - l : px, b ? py - w : py, l, w); X.fillRect(a ? px - w : px, b ? py - l : py, w, l); } }
  else if (NU.camErr) para(NU.camErr + (NU.st === 'join' ? ',輸入右邊的房號就好' : ',請改用連線碼'), x + S / 2, y + S / 2 - 16, 22, '#ffb0a0', S - 40, 0.5); else txt('正在打開鏡頭……', x + S / 2, y + S / 2, 22, '#cfc6e6');
}
const netStep2 = (n, s, x, y, w) => { pbox(x, y - 21, 42, 42, 4, ACC, OUT); txt(n, x + 21, y + 1, 26, '#fff'); para(s, x + 54, y - (measure(s, 24) > w - 54 ? 14 : 0), 24, '#fff', w - 54, 0); };
P.net = () => {
  if (NET) { G.ui = null; return; } const st = NU.st, e = UE, x0 = 60 - e, W = 1160 + e * 2, back = () => { if (st === 'menu') { closeUI(); if (!G.ui && G.scene === 'title') openUI('title'); } else netReset2(); }; { const n = performance.now(); NU.t += Math.min(0.25, (n - (NU.tl || n)) / 1000); NU.tl = n; } if (G.scene === 'title') titleBg(); dim(0.55);
  if (st === 'menu') {
    panel(210, 60, 860, 600, TOUCH ? '兩支手機一起玩' : '連線一起玩'); txt(TOUCH ? '兩支手機連到同一個 Wi-Fi,或一支開熱點給另一支' : '兩台都連到同一個 Wi-Fi(手機和電腦也可以)', 640, 126, 25, '#ffe14d'); btn('host', 260, 162, 370, 170, '開房間', () => netHost(), { c: '#e0573a', size: 42, sub: '出現 QR 碼和房號' }); btn('join', 650, 162, 370, 170, '加入房間', () => netJoin(), { c: '#3a7bd0', size: 42, sub: '掃一次,或輸入房號' });
    netStep2('1', '一個人按「開房間」,電腦或手機都可以', 270, 378, 740); netStep2('2', '另一個人用手機相機掃一次,或輸入房號', 270, 434, 740); netStep2('3', '進到同一張地圖,一起打怪、救人、放合體大招', 270, 490, 740); txt(TOUCH ? '不用帳號,掃一次就連上' : '不用帳號,電腦沒有鏡頭也可以', 640, 540, 21, '#cfc6e6'); btn('back', 500, 572, 280, 62, '返回', back, { c: '#51466e', size: 24 }); return;
  }
  const bx = x0 + W - 250, S = 540; if (st === 'fail') {
    const w = NU.why, T = w === 'ver' ? ['兩台的遊戲版本不一樣', '兩台都重新整理一次,再連一次'] : w === 'old' ? ['這個瀏覽器不能連線', 'iPhone 用 Safari、Android 用 Chrome 打開'] : w === 'addr' ? ['找不到網路', '先連上 Wi-Fi,或打開手機熱點,再試一次'] : w === 'bad' ? ['連線碼讀不出來', '回上一頁重新開一次房間'] : w === 'room' ? ['找不到這個房間', '房號有沒有打錯?開房間的人要停在 QR 碼那一頁'] : w === 'relay' ? ['連不上網路', '輸入房號要有網路。沒有網路時,用互掃兩次的方式'] : ['沒有連上', '學校、餐廳的 Wi-Fi 常常會擋,改用一支手機開熱點最穩'];
    panel(210, 150, 860, 400, '連線失敗'); txt(T[0], 640, 240, 34, '#ffb0a0'); txt(T[1], 640, 300, fitS(T[1], 24, 800), '#fff'); if (w === 'net') txt('也要確定兩台連的是同一個 Wi-Fi', 640, 340, 22, '#cfc6e6'); btn('again', 300, 400, 330, 90, '再試一次', () => netReset2(), { c: '#4caf50', size: 30 }); btn('back', 650, 400, 330, 90, '返回', () => { netReset2(); closeUI(); if (!G.ui && G.scene === 'title') openUI('title'); }, { c: '#51466e', size: 28 }); return;
  }
  panel(x0, 44, W, 652, st === 'host' ? '開房間' : st === 'wait' ? '連線中' : '加入房間');
  if (st === 'wait' || st === 'send' || st === 'find') {
    const dot = '…'.repeat(1 + (NU.t * 2 | 0) % 3); if (st === 'find') txt('正在找房間 ' + noFmt(NU.no) + dot, 640, 330, 40, '#ffe14d'); else txt('正在和隊友連線' + dot, 640, 330, 40, '#ffe14d'); btn('back', 500, 440, 280, 72, '取消', back, { c: '#51466e', size: 26 });
    if (st === 'wait' && NU.t > 15) netFail('net'); else if (st === 'send' && NU.t > 6) { NU.st = 'reply'; NU.t = 0; } else if (st === 'find' && NU.rel && (NU.t > 15 || NU.rel.gone > 1)) netFail(NU.rel.up ? 'room' : 'relay'); return;
  }
  const lx = x0 + 28, rx = lx + S + 26, rw = x0 + W - 26 - rx;
  if (st === 'host') {
    const up = NU.rel && NU.rel.up, qr = NU.two ? NU.qr : up && NU.qs; if (NU.rel && NU.rel.taken) return netHost(); if (qr) drawQR(qr, lx, 96, S); else { pbox(lx, 96, S, S, 3, '#1a1426', OUT); txt('準備中……', lx + S / 2, 96 + S / 2, 28, '#cfc6e6'); } const w3 = (rw - 24) / 3, cp = () => netCopy(netURL(NU.two ? NU.code : NU.no), 1);
    if (NU.two) { // 沒有網路:互掃兩次
      netStep2('1', '隊友按「加入房間」,掃左邊這張', rx, 122, rw); netStep2('2', '隊友也會出現一張,用這個鏡頭對準它', rx, 176, rw); const C = Math.min(410, rw - 226); drawCam(rx, 226, C); if (NU.msg) txt(NU.msg, rx, 226 + C + 26, fitS(NU.msg, 22, rw), '#ffb53d', 0);
      if (NU.qr) { btn('share', bx, 236, 220, 84, '傳連結', cp, { c: '#51466e', size: 26 }); btn('paste', bx, 344, 220, 84, '貼連線碼', netPaste, { c: '#51466e', size: 26 }); if (!NU.busy) scanTick(netRead); } btn('back', bx, 552, 220, 84, '返回', back, { c: '#c0455a', size: 26 }); return;
    }
    if (!up && NU.t > 9) { netTwo(); NU.msg = '現在沒有網路,要互掃兩次'; return; }
    netStep2('1', '用手機相機掃左邊這張,掃一次就連上', rx, 122, rw); netStep2('2', '不能掃的話:按「加入房間」,輸入房號', rx, 182, rw); pbox(rx, 226, rw, 176, 4, '#1a1426', OUT); txt('房號', rx + rw / 2, 258, 26, '#cfc6e6'); txt(up ? noFmt(NU.no) : '……', rx + rw / 2, 334, 88, '#ffe14d');
    if (NU.msg) txt(NU.msg, rx + rw / 2, 446, fitS(NU.msg, 24, rw), '#ffb53d'); else txt(up ? '等隊友加入' + '…'.repeat(1 + (NU.t * 2 | 0) % 3) : '準備中……', rx + rw / 2, 446, 28, up ? '#6fe87a' : '#cfc6e6'); txt('兩台要連同一個 Wi-Fi 或手機熱點', rx + rw / 2, 494, fitS('兩台要連同一個 Wi-Fi 或手機熱點', 22, rw), '#cfc6e6');
    btn('share', rx, 552, w3, 84, '傳連結', cp, { c: '#51466e', size: 25, dis: !up }); btn('two', rx + w3 + 12, 552, w3, 84, '互掃兩次', netTwo, { c: '#51466e', size: 25, sub: '沒網路時用' }); btn('back', rx + (w3 + 12) * 2, 552, w3, 84, '返回', back, { c: '#c0455a', size: 25 });
  } else if (st === 'join') {
    if (NU.cam || NU.camErr || TOUCH) drawCam(lx, 96, S); else { pbox(lx, 96, S, S, 3, '#1a1426', OUT); btn('cam', lx + S / 2 - 150, 96 + S / 2 - 50, 300, 100, '用鏡頭掃 QR 碼', camOn, { c: '#51466e', size: 26 }); }
    const add = d => { if (NU.busy || NU.num.length > 5) return; NU.msg = ''; NU.num += d; if (NU.num.length === 6) netFind(NU.num); }, del = () => { NU.num = NU.num.slice(0, -1); }, kw = (rw - 24) / 3, n = NU.num;
    txt(NU.busy ? '讀到了,準備中……' : NU.msg || (NU.cam ? '掃隊友的 QR 碼,或輸入房號' : '輸入隊友畫面上的房號'), rx, 112, fitS(NU.msg || '掃隊友的 QR 碼,或輸入房號', 27, rw), NU.busy ? '#6fe87a' : NU.msg ? '#ffb53d' : '#fff', 0);
    pbox(rx, 136, rw, 84, 4, '#1a1426', OUT); for (let i = 0; i < 6; i++) { const cx = rx + rw / 2 + (i - 2.5) * 62 + (i > 2 ? 12 : -12); if (n[i]) txt(n[i], cx, 180, 62, '#ffe14d'); else { X.fillStyle = i === n.length ? '#ffe14d' : '#6a5f8a'; X.fillRect(cx - 18, 200, 36, 6); } }
    for (let i = 0; i < 10; i++) { const d = String((i + 1) % 10), c = i < 9 ? i % 3 : 1, r = i < 9 ? i / 3 | 0 : 3; btn('n' + d, rx + c * (kw + 12), 232 + r * 80, kw, 74, d, () => add(d), { c: '#51466e', size: 48 }); if (anyPressed(['Digit' + d, 'Numpad' + d])) { delete pressed['Digit' + d]; delete pressed['Numpad' + d]; add(d); if (NU.st !== 'join') return; } }
    btn('del', rx, 472, kw, 74, '刪除', del, { c: '#6a4a5e', size: 26 }); btn('paste', rx + (kw + 12) * 2, 472, kw, 74, '貼連線碼', netPaste, { c: '#51466e', size: 22 }); btn('back', rx, 562, rw, 74, '返回', back, { c: '#c0455a', size: 26 }); ui.want = 'n5'; if (n && pressed.Backspace) { delete pressed.Backspace; del(); } if (!NU.busy) scanTick(netRead);
  } else { // reply
    drawQR(NU.qr, lx, 96, S); netStep2('!', '回覆還沒送到,換隊友掃這一張', rx, 130, rw); para('隊友那台按「互掃兩次」,用鏡頭對準這裡;或按「複製連線碼」傳給隊友貼上。隊友回到遊戲的話也會自動連上。', rx, 184, 24, '#cfc6e6', rw, 0); if (NU.msg) txt(NU.msg, rx, 320, 26, '#6fe87a', 0); btn('copy', bx, 448, 220, 84, '複製連線碼', () => netCopy(NU.code), { c: '#51466e', size: 24 }); btn('back', bx, 552, 220, 84, '返回', back, { c: '#c0455a', size: 26 }); if (NU.t > 180) netFail('net');
  }
};
// ---------- 斷線 ----------
function netLost() { if (NET) { NET.lost = 1; NET.wait = 99; } }
function netBye() { const N = NET; if (!N) return; const L = N.link; N.link = null; if (L) { L.on = {}; L.say({ k: 'bye' }); setTimeout(() => L.close(), 400); } }
P.netwait = () => { // 隊友沒有回應
  const N = NET; if (!N || !N.lost && N.wait < 1) { G.ui = null; resetUI(); return; } dim(0.5); panel(310, 190, 660, 330, N.lost ? '斷線了' : '等隊友'); txt(N.lost ? '和隊友的連線斷了' : N.away ? '隊友切到別的畫面了' : '收不到隊友的消息', 640, 268, 30, '#ffe14d'); txt(N.lost ? '進度都有存,可以自己繼續玩' : '隊友回來就會自動繼續', 640, 316, 23); btn('solo', 350, 370, 280, 84, '自己繼續玩', () => { NET.bye = 'solo'; }, { c: '#4caf50', size: 27 }); btn('quit', 650, 370, 280, 84, '回標題', () => toTitle(), { c: '#51466e', size: 27 });
};
