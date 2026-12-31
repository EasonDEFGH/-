// ---------- 連線:開房間、加入、掃 QR 碼 ----------
const NU = { rel: null, no: '', num: '', two: 0, off: null, tries: 0, tl: 0, st: 'menu', link: null, code: '', qr: null, cam: null, vid: null, camErr: '', msg: '', why: '', t: 0, busy: 0, mine: null, lob: null };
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
function nuClear(st) { if (NU.link && !NET) NU.link.close(); NU.link = null; if (NU.rel) NU.rel.close(); NU.rel = NU.off = null; NU.no = NU.num = NU.code = ''; NU.qr = null; NU.msg = NU.camErr = ''; NU.busy = NU.two = NU.tries = 0; NU.t = 0; NU.lob = null; NU.st = st; if (st === 'menu' || st === 'fail') camOff(); }
function netReset2(st = 'menu') { if (!NET) roomClose(); nuClear(st); }
function netFail(why) { netReset2('fail'); NU.why = why; if (G.ui !== 'net') openUI('net'); sfx('no'); }
const netMine = () => { saveGame(); return NU.mine = JSON.parse(JSON.stringify(SV)); };
// 加入的人:連上就把自己的存檔交給開房間的人,等他按開始
function netHook(L) {
  NU.link = L; L.on = {
    open() { NU.st = 'room'; NU.t = 0; NU.busy = 0; camOff(); if (NU.rel) { NU.rel.close(); NU.rel = null; } L.say({ k: 'hi', v: BUILD, sv: netMine(), opt: netOpt(OPT) }); sfx('win'); },
    msg(m) { if (NU.link !== L || NET) return; if (m.k === 'ver') netFail('ver'); else if (m.k === 'full') netFail('full'); else if (m.k === 'lob' && Array.isArray(m.P)) { NU.lob = { P: m.P.filter(h => HEROES[h]).slice(0, NMAX), me: m.me | 0, run: m.run ? 1 : 0 }; } else if (m.k === 'go' && m.g && Number.isInteger(m.i) && m.i >= 0 && m.i < NMAX && Array.isArray(m.g.L)) netBegin(m.i, m.g, L, m.h | 0); },
    lost() { if (NU.link !== L || NET) return; if (NU.st === 'room') { const q = NU.lob; if (q && q.run && q.me > 2 && /^\d{6}$/.test(NU.no)) netFind(roomNext(NU.no)); /* 他們還在打,換下一個人帶頭:去找新的房號 */ else netFail('gone'); } else if (NU.off && NU.tries++ < 8) netReply().catch(() => netFail('bad')); else netFail('net'); }, // 等太久,對方還沒收到回覆:重做一份
  };
}
function netBegin(me, g, L, hub) { const mine = NU.mine; NU.link = null; nuClear('menu'); try { netStart(me, g, mine); } catch (e) { console.error(e); if (NET) netEnd(false); L.close(); netFail('bad'); return; } netPlug(hub, L); NET.hub = hub; for (const j of g.L) if (j !== me && j !== hub && (g.T || j < me)) netMesh(j); }
// ---------- 開房間的人 ----------
let ROOM = null; // { no 房號, rel 轉接站, qs QR 碼, G 來敲門的人:{ id, u, src, c, L 線路, hi 存檔, h 角色, t } }
const roomNext = no => String(100000 + (+no * 7 + 346789) % 900000); // 帶頭的人離開後,下一個人開的房號:大家都算得出來,斷線的人才找得到路回來
function roomOpen(no = String(netRnd6())) { ROOM = { no, rel: null, qs: qrMake(netURL(no)), G: [], id: 0, used: new Set() }; if (relCan()) { ROOM.rel = new NetRelay(no, 'h'); ROOM.rel.on = roomGuest; } } // QR 碼只放房號,格子大比較好掃
function roomClose() { const R = ROOM; ROOM = null; if (!R) return; if (R.rel) R.rel.close(); for (const g of R.G) g.L.close(); if (R.tw) R.tw.close(); }
const roomIn = () => ROOM ? ROOM.G.filter(g => g.hi) : [];
function roomKnock(L, u, src) { // 有人來敲門
  const R = ROOM, g = { id: ++R.id, u, src, c: '', L, hi: null, h: '', t: 0, q: 0 }, off = () => { if (ROOM === R) R.G = R.G.filter(q => q !== g); if (ROOM === R) roomShow(); }; R.G.push(g);
  L.on = { open() { g.t = -1e9; }, lost() { if (g.hi && !NET) NU.msg = HEROES[g.h].n + ' 離開房間了'; off(); }, msg(m) { if (m.k !== 'hi' || g.hi || ROOM !== R) return; if (m.v !== BUILD) { L.say({ k: 'ver' }); NU.msg = '有人的遊戲版本不一樣,請他重新整理'; setTimeout(() => { L.close(); off(); }, 400); return; } let s; try { s = netSave(m.sv); } catch (e) { L.close(); off(); return; } if ((NET ? NET.L.length : 1) + roomIn().length >= NMAX) { L.say({ k: 'full' }); setTimeout(() => { L.close(); off(); }, 400); return; } g.hi = { sv: m.sv, opt: m.opt || {} }; g.h = s.p[0]; NU.msg = ''; sfx('win'); roomShow(); } }; return g;
}
function roomShow() { // 告訴房間裡的人:現在有誰
  const N = NET, I = roomIn(), P = (N ? N.L.map(i => N.sv[i].p[0]) : [SV.p[0]]).concat(I.map(g => g.h)), k = P.length - I.length; I.forEach((g, i) => g.L.say({ k: 'lob', P, me: k + i, run: N && G.scene === 'run' ? 1 : 0 }));
}
async function roomGuest(c, src) { // 轉接站送來的:有人要加入,做好回覆送回去
  const q = netUnpack(c), R = ROOM; if (!q || !R || !R.rel) return; if (q.ver !== BUILD) { if (R.used.has(src)) return; R.used.add(src); const T = new NetLink(true), o = await T.offer().catch(() => ''); T.close(); if (o && ROOM === R) R.rel.say(o, src); return; } // 版本不同:讓對方知道這裡是哪一版
  if (q.kind === 2) { if (NU.two) twoAnswer(q); return; } const old = R.G.find(g => g.u === q.u); if (old) { if (old.c) R.rel.say(old.c, src); return; } if (R.used.has(q.u) || R.G.length > 7) return;
  const L = new NetLink(true), g = roomKnock(L, q.u, src); try { const a = await L.answer(q); if (ROOM !== R) return L.close(); if (!a) { L.close(); R.G = R.G.filter(o => o !== g); NU.msg = '找不到網路,先連上 Wi-Fi 或手機熱點'; return; } g.c = a; sfx('item'); R.rel.say(a, src); } catch (e) { console.error(e); L.close(); R.G = R.G.filter(o => o !== g); }
}
function roomStart() { // 人到齊了,開始
  const I = roomIn().slice(0, NMAX - 1), R = ROOM; if (!I.length || NET) return; const my = netMine(), g = { s: VRND() * 4294967296 | 0, L: [0, ...I.map((q, i) => i + 1)], sv: [Object.assign({}, my, { shop: null }), ...I.map(q => q.hi.sv)], opt: [netOpt(OPT), ...I.map(q => q.hi.opt)], no: R.no }; I.forEach((q, i) => q.L.say({ k: 'go', i: i + 1, h: 0, g })); R.G = R.G.filter(q => !I.includes(q)); if (R.tw) { R.tw.close(); R.tw = null; }
  nuClear('menu'); try { netStart(0, g, my); } catch (e) { console.error(e); if (NET) netEnd(false); for (const q of I) q.L.close(); netFail('bad'); return; } I.forEach((q, i) => netPlug(i + 1, q.L)); NET.hub = 0;
}
function roomTick(raw) { // 連線之後:帶頭的人讓房間一直開著,在基地的時候放人進來
  const N = NET, R = ROOM; if (!netBoss()) return; if (!R) { if (N.T > 90) roomOpen(N.no && !N.nk ? roomNext(N.no) : undefined); return; } if (R.rel && R.rel.taken) { N.nk = 1; roomClose(); return; } if (R.rel && R.rel.up && N.no !== R.no) { N.no = R.no; netTell({ k: 'room', no: R.no }); }
  const run = G.scene !== 'base' || !!G.play; if (R.run !== run) { R.run = run; roomShow(); } for (const g of R.G) { if ((g.t += raw) > 20) { g.L.close(); R.G = R.G.filter(q => q !== g); return; } if (!g.hi || g.q) continue; if (run || N.ask) { if (!g.b) { g.b = 1; toast(HEROES[g.h].n + ' 想加入,回基地就會進來', '#6fd6ff', 4); } continue; } const u = R.G.filter(q => q.q).map(q => q.i), i = [0, 1, 2, 3].find(i => !N.L.includes(i) && !u.includes(i)); if (i === undefined) continue; g.q = 1; g.i = i; netSay('add', { i, u: g.id, s: VRND() * 4294967296 | 0, sv: g.hi.sv, opt: g.hi.opt }); }
}
function netWelcome(a, T, P, S) { // 新的人進來了:把現在的樣子全部交給他。S 是空的:這次沒進來,等下一次
  const N = NET, R = ROOM, g = R && R.G.find(q => q.id === a.u); if (!g || !netBoss()) return; if (!S) { g.q = 0; return; } R.G = R.G.filter(q => q !== g); R.used.add(g.u); const L = g.L; if (L.dead) return; L.say({ k: 'go', i: a.i, h: N.me, g: { s: a.s, T, P, L: N.L, sv: S, opt: N.opt, cn: N.cn, gen: N.gen, no: N.no } }); for (const j of N.L) if (j !== a.i) for (let i = N.cn[j]; i < N.cr[j]; i++) { const c = N.cmd[j][i]; if (c) L.say({ k: 'c', p: j, g: N.gen[j], i, f: c[0], a: c[1] }); } netPlug(a.i, L); roomShow();
}
// ---------- 每兩個人之間接一條線 ----------
function netPlug(j, L) { const N = NET, o = N.K[j]; if (o && !o.dead) { L.close(); return; } N.K[j] = L; L.s = j; L.on = { msg: m => netMsg(L, m) }; if (N.ms[j] === L) N.ms[j] = null; }
async function netMesh(j) { const N = NET, L = N.ms[j] = new NetLink(false); L.on.open = () => { if (NET === N) netPlug(j, L); else L.close(); }; setTimeout(() => { if (N.ms[j] === L) { L.close(); N.ms[j] = null; } }, 20000); try { const c = await L.offer(), K = NET === N && (netLk(N.hub) || N.K.find(K => K && !K.dead && K.mask >> j & 1)); if (c && K) K.say({ k: 'sig', f: N.me, t: j, c }); } catch (e) { L.close(); } } // 請帶頭的人幫忙轉交連線資料
async function netSig(m, V) { const N = NET, q = typeof m.c === 'string' && netUnpack(m.c), f = m.f; if (!q || !q.sdp || !N.L.includes(f) || f === N.me) return; try { if (q.kind === 2) { if (N.ms[f]) await N.ms[f].accept(q); return; } const L = N.ms[f] = new NetLink(true); L.on.open = () => { if (NET === N) netPlug(f, L); else L.close(); }; const c = await L.answer(q); if (c && NET === N) V.say({ k: 'sig', f: N.me, t: f, c }); } catch (e) { console.error(e); } }
function netMend(raw) { // 三個人以上:跟誰的線沒接上或斷了,過一陣子再接(平常由別人轉送,不會停)
  const N = NET; if (N.L.length < 3) return; for (const j of N.L) if (j !== N.me) { if (netLk(j) || N.ms[j]) N.mw[j] = 0; else if (j < N.me && N.mt[j] < 5 && (N.mw[j] += raw) > 25) { N.mw[j] = 0; N.mt[j]++; netMesh(j); } }
}
function netMsg(L, m) { // 連線之後收到的事
  const N = NET, s = L.s, J = Array.isArray(m.J) ? m.J.filter(j => N && N.L.includes(j)) : [], p = m.p; if (!N || N.K[s] !== L) return; if (m.k === 'c') netCmdIn(m, L);
  else if (m.k === 'hid') { if (p !== N.me && N.L.includes(p) && m.n > N.an[p]) { N.an[p] = m.n; N.away[p] = m.v ? 1 : 0; netTell(m, L); } } else if (m.k === 'bye') { if (p !== N.me && N.L.includes(p) && !N.byes[p]) { N.byes[p] = 1; netTell(m, L); if (N.K[p]) { N.K[p].close(); N.K[p] = null; } } }
  else if (m.k === 'room') { if (/^\d{6}$/.test(m.no) && N.no !== m.no) { N.no = m.no; netTell(m, L); } } else if (m.k === 'sig') { if (m.t === N.me) netSig(m, L); else { const K = netLk(m.t); if (K && K !== L) K.say(m); } }
  else if (m.k === 'drop') { const Q = J.filter(j => j !== N.me); if (Q.length) netDrop(Q); } else if (m.k === 'cut') { if (m.J.includes(N.me)) { L.close(); N.K[s] = null; } else { netCut(J); L.say({ k: 'cutok', g: N.got }); } } else if (m.k === 'cutok') { if (N.dq && Array.isArray(m.g)) N.dq.ok[s] = m.g; }
}
// ---------- 連上的方法 ----------
function netHost() { // 開房間:大家都掃同一張 QR 碼,或輸入房號
  netReset2('host'); if (!netCan()) return netFail('old'); roomOpen(); if (!ROOM.rel) netTwo();
}
async function netTwo() { // 沒有網路:互掃兩次,一次連一個人
  const R = ROOM; NU.two = 1; camOn(); if (!R || R.tw) return; const L = R.tw = new NetLink(true); NU.code = ''; NU.qr = null; L.on = { lost() { if (ROOM === R && R.tw === L) { R.tw = null; netTwo(); } } }; try { const c = await L.offer(R.no); if (R.tw !== L) return; if (!c) return netFail('addr'); NU.code = c; NU.qr = qrMake(netURL(c)); } catch (e) { console.error(e); if (R.tw === L) netFail('old'); }
}
async function twoAnswer(q) { const R = ROOM, L = R && R.tw; if (!L || R.used.has(q.u)) return; R.used.add(q.u); R.tw = null; const g = roomKnock(L, q.u, ''); NU.msg = '讀到了,連線中……'; try { await L.accept(q); } catch (e) { console.error(e); L.close(); R.G = R.G.filter(o => o !== g); NU.msg = '沒有連上,請他重新掃一次'; } netTwo(); }
async function netJoin(code) { netReset2('join'); if (!netCan()) return netFail('old'); if (code) return netRead(code); if (TOUCH) await camOn(); }
async function netFind(no) { // 掃到或輸入房號:請轉接站把請求送給開房間的人
  netReset2('find'); if (!netCan()) return netFail('old'); if (!relCan()) return netFail('relay'); NU.no = no; const L = new NetLink(false); netHook(L); const R = NU.rel = new NetRelay(no, 'g');
  R.on = c => { const q = netUnpack(c); if (!q || NU.link !== L || NU.st !== 'find') return; if (q.ver !== BUILD) return netOld(q.ver, '#r=' + no); if (q.kind !== 2) return; NU.st = 'wait'; NU.t = 0; L.accept(q).catch(e => { console.error(e); netFail('bad'); }); };
  try { const c = await L.offer(); if (NU.link !== L) return; if (!c) return netFail('addr'); R.sayTill(c, () => NU.link !== L || NU.st !== 'find'); } catch (e) { console.error(e); if (NU.link === L) netFail('old'); }
}
function netOld(v, h) { // 版本不一樣:網頁先自己重新整理一次,還是不一樣才說
  if (/^https?:$/.test(location.protocol) && window.top === window && G.scene !== 'run' && /^[0-9a-f]{6}$/.test(v) && !location.search.includes(v)) { saveGame(); location.replace(location.href.split(/[?#]/)[0] + '?v=' + v + h); } else netFail('ver');
}
async function netRead(s) { // 掃到或貼上一段連線碼
  if (NU.busy || G.ui !== 'net') return; const h = NU.st === 'host', r = !h && /(?:[#&]r=|^\s*)(\d{3})\s?(\d{3})(?!\d)/.exec(s); if (r) { sfx('item'); return netFind(r[1] + r[2]); } const q = netUnpack(String(s)); if (!q) { NU.msg = '這不是這個遊戲的連線碼'; return; } if (h && ROOM && ROOM.used.has(q.u)) return; if (q.kind !== (h ? 2 : 1)) { NU.msg = h ? '這是你自己的,要掃隊友那台的' : '這是回覆用的,要掃「開房間」那台'; return; } if (q.ver !== BUILD) { if (h) NU.msg = '他的遊戲版本不一樣,請他重新整理'; else netOld(q.ver, '#j=' + (/MB1[\w-]+/.exec(s) || [''])[0]); return; }
  NU.msg = ''; sfx('item'); if (h) return twoAnswer(q); NU.busy = 1; try { NU.off = q; NU.tries = 0; await netReply(); } catch (e) { console.error(e); if (NU.st !== 'menu') netFail('bad'); }
}
async function netReply() { // 互掃:做好回覆。有網路就自動送過去,送不到再讓對方掃
  const L = new NetLink(false); netHook(L); const c = await L.answer(NU.off), no = relCan() && NU.off && NU.off.no; if (NU.link !== L) return; if (!c) return netFail('addr'); NU.code = c; NU.qr = qrMake(c); NU.busy = 0; camOff(); if (NU.st !== 'reply') { NU.st = no ? 'send' : 'reply'; NU.t = 0; }
  if (no) (NU.rel || (NU.rel = new NetRelay(no, 'g'))).sayTill(c, () => NU.link !== L || NU.st === 'room');
}
function netCopy(s, share) { const ok = () => toast('複製好了,傳給隊友貼上', '#6fe87a'), no = () => { const t = document.createElement('textarea'); t.value = s; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; document.body.appendChild(t); t.select(); let r = false; try { r = document.execCommand('copy'); } catch (e) { } t.remove(); if (r) ok(); else toast('這裡不能複製', '#ff8a8a'); }; if (share && navigator.share) { navigator.share({ title: '怪物大亂鬥', url: s }).catch(() => { }); return; } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok, no); else no(); }
function netPaste() { let s = null; try { s = window.prompt('把隊友傳來的連線碼或連結貼在這裡'); } catch (e) { } if (s) netRead(s); }
function netFromHash() { if (NET) return; const m = /[#&](?:j=(MB1[\w-]+)|r=(\d{6})(?!\d))/.exec(location.hash || ''); if (!m) return; try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) { } pushUI('net'); if (m[1]) netJoin(m[1]); else netFind(m[2]); }
addEventListener('hashchange', () => { if (!NET && G.scene === 'title') netFromHash(); });
addEventListener('pagehide', () => { const N = NET; if (N) { netTell({ k: 'bye', p: N.me }); for (const K of N.K) if (K) K.close(); } else if (ROOM) roomClose(); else if (NU.link) NU.link.close(); }); // 關掉網頁:馬上告訴大家
let wkL = null, wkB = 0; // 連線的時候不要讓手機自己鎖螢幕(等朋友掃 QR 碼時沒有人碰螢幕);切出去的時候瀏覽器會自己放掉,回來再要一次
function wakeTick() {
  const on = !document.hidden && !!(NET || G.ui === 'net' && NU.st !== 'menu' && NU.st !== 'fail'); if (on === !!wkL || wkB > performance.now() || !navigator.wakeLock) return;
  if (!on) { const L = wkL; wkL = null; L.release().catch(() => { }); return; } wkB = performance.now() + 5000; try { navigator.wakeLock.request('screen').then(L => { wkL = L; wkB = 0; L.addEventListener('release', () => { if (wkL === L) wkL = null; }); }, () => { }); } catch (e) { }
}
document.addEventListener('visibilitychange', () => { const N = NET; if (N) netTell({ k: 'hid', p: N.me, n: N.hn = (N.hn || 0) + 1, v: document.hidden ? 1 : 0 }); });
// ---------- 畫面 ----------
function drawQR(q, x, y, S) { // 每一格都對齊螢幕的點,邊緣才會利
  pbox(x, y, S, S, 3, '#fff', OUT); const T = X.getTransform(), s = Math.max(1, Math.floor((S - 12) * T.a / (q.n + 7))), W = s * q.n, ox = Math.round(T.e + (x + S / 2) * T.a - W / 2), oy = Math.round(T.f + (y + S / 2) * T.a - W / 2); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; for (let j = 0; j < q.n; j++) for (let i = 0; i < q.n; i++) if (q.m[j * q.n + i]) { let e = i; while (e < q.n && q.m[j * q.n + e]) e++; X.fillRect(ox + i * s, oy + j * s, (e - i) * s, s); i = e; } uiSpace();
}
function drawCam(x, y, S) { // 鏡頭畫面 + 對準框
  pbox(x, y, S, S, 3, '#1a1426', OUT); const v = NU.vid; if (v && v.readyState >= 2 && v.videoWidth) { const s = Math.min(v.videoWidth, v.videoHeight); X.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, x + 6, y + 6, S - 12, S - 12); const m = S * 0.16, l = S * 0.13, w = 6; X.fillStyle = '#ffe14d'; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = a ? x + S - m : x + m, py = b ? y + S - m : y + m; X.fillRect(a ? px - l : px, b ? py - w : py, l, w); X.fillRect(a ? px - w : px, b ? py - l : py, w, l); } }
  else if (NU.camErr) para(NU.camErr + (NU.st === 'join' ? ',輸入右邊的房號就好' : ',請改用連線碼'), x + S / 2, y + S / 2 - 16, 22, '#ffb0a0', S - 40, 0.5); else txt('正在打開鏡頭……', x + S / 2, y + S / 2, 22, '#cfc6e6');
}
const netStep2 = (n, s, x, y, w) => { pbox(x, y - 21, 42, 42, 4, ACC, OUT); txt(n, x + 21, y + 1, 26, '#fff'); para(s, x + 54, y - (measure(s, 24) > w - 54 ? 14 : 0), 24, '#fff', w - 54, 0); };
function netFace(x, y, s, i, h, c, down) { // 一個人的頭像,框是他的顏色
  h = h || NET.sv[i].p[0]; X.lineWidth = 4; X.strokeStyle = c || NPC[i]; rr(X, x - s, y - s, s * 2, s * 2, 10, down ? '#6a2438' : '#51466e'); X.save(); X.beginPath(); X.rect(x - s + 3, y - s + 3, s * 2 - 6, s * 2 - 6); X.clip(); ds(heroSpr(h, 0, down ? 2 : 0), x, y + s * 1.46, s / 31); X.restore(); X.strokeStyle = OUT; X.lineWidth = 3;
}
function netRow(P, me, x, y, w, h) { // 四個位子:誰進來了
  const g = 10, b = (w - g * 3) / 4; for (let i = 0; i < NMAX; i++) { const u = x + i * (b + g), c = u + b / 2, k = P[i]; pbox(u, y, b, h, 4, k ? '#3a3052' : '#241c34', OUT); if (k) { const s = Math.min(b / 2 - 12, h / 2 - 22); netFace(c, y + s + 9, s, i, k, NPC[i]); txt(i === me ? '我' : HEROES[k].n, c, y + h - 19, fitS(HEROES[k].n, 20, b - 10), i === me ? '#ffe14d' : '#fff'); } else { txt('+', c, y + h / 2 - 12, 44, '#6a5f8a'); txt('空位', c, y + h - 19, 18, '#8a82a5'); } }
}
const roomFaces = () => [SV.p[0], ...roomIn().map(g => g.h)].slice(0, NMAX);
P.net = () => {
  if (NET) { G.ui = null; return; } const st = NU.st, e = UE, x0 = 60 - e, W = 1160 + e * 2, back = () => { if (st === 'menu') { closeUI(); if (!G.ui && G.scene === 'title') openUI('title'); } else netReset2(); }; { const n = performance.now(); NU.t += Math.min(0.25, (n - (NU.tl || n)) / 1000); NU.tl = n; } if (G.scene === 'title') titleBg(); dim(0.55);
  if (st === 'menu') {
    panel(210, 60, 860, 600, '連線一起玩'); txt('最多 4 個人,手機和電腦都可以,連到同一個 Wi-Fi 就好', 640, 126, 25, '#ffe14d'); btn('host', 260, 162, 370, 170, '開房間', () => netHost(), { c: '#e0573a', size: 42, sub: '出現 QR 碼和房號' }); btn('join', 650, 162, 370, 170, '加入房間', () => netJoin(), { c: '#3a7bd0', size: 42, sub: '掃一次,或輸入房號' });
    netStep2('1', '一個人按「開房間」,電腦或手機都可以', 270, 378, 740); netStep2('2', '其他人都掃同一張 QR 碼,掃一次就好,或輸入房號', 270, 434, 740); netStep2('3', '人到齊按「開始」,在同一張地圖打怪、救人、放合體大招', 270, 490, 740); txt('沒有 Wi-Fi 的話,一支手機開熱點給其他人連', 640, 540, 21, '#cfc6e6'); btn('back', 500, 572, 280, 62, '返回', back, { c: '#51466e', size: 24 }); return;
  }
  const bx = x0 + W - 250, S = 540; if (st === 'fail') {
    const w = NU.why, T = w === 'ver' ? ['大家的遊戲版本不一樣', '全部重新整理一次,再連一次'] : w === 'old' ? ['這個瀏覽器不能連線', 'iPhone 用 Safari、Android 用 Chrome 打開'] : w === 'addr' ? ['找不到網路', '先連上 Wi-Fi,或打開手機熱點,再試一次'] : w === 'bad' ? ['連線碼讀不出來', '回上一頁重新開一次房間'] : w === 'room' ? ['找不到這個房間', '房號有沒有打錯?開房間的人還在遊戲裡嗎?'] : w === 'relay' ? ['連不上網路', '輸入房號要有網路。沒有網路時,用互掃兩次的方式'] : w === 'full' ? ['房間滿了', '一個房間最多 4 個人'] : w === 'gone' ? ['房間關掉了', '開房間的人離開了,請他再開一次'] : ['沒有連上', '學校、餐廳的 Wi-Fi 常常會擋,改用一支手機開熱點最穩'];
    panel(210, 150, 860, 400, '連線失敗'); txt(T[0], 640, 240, 34, '#ffb0a0'); txt(T[1], 640, 300, fitS(T[1], 24, 800), '#fff'); if (w === 'net') txt('也要確定兩台連的是同一個 Wi-Fi', 640, 340, 22, '#cfc6e6'); btn('again', 300, 400, 330, 90, '再試一次', () => netReset2(), { c: '#4caf50', size: 30 }); btn('back', 650, 400, 330, 90, '返回', () => { netReset2(); closeUI(); if (!G.ui && G.scene === 'title') openUI('title'); }, { c: '#51466e', size: 28 }); return;
  }
  panel(x0, 44, W, 652, st === 'host' ? '開房間' : st === 'room' ? '房間' : st === 'wait' ? '連線中' : '加入房間');
  if (st === 'room') { // 我進到別人的房間了,等他按開始
    const L = NU.lob, dot = '…'.repeat(1 + (NU.t * 2 | 0) % 3), run = L && L.run, s = run ? '他們正在打關卡,一回基地你就會進去' : L ? '等開房間的人按「開始」' + dot : '準備中' + dot; txt(L ? '進到房間了!現在有 ' + L.P.length + ' 個人' : '連上了!', 640, 150, 36, '#6fe87a'); netRow(L ? L.P : [SV.p[0]], L ? L.me : 0, 640 - 380, 210, 760, 220); txt(s, 640, 480, fitS(s, 30, W - 80), '#ffe14d'); btn('back', 500, 560, 280, 80, '離開房間', back, { c: '#c0455a', size: 26 }); return;
  }
  if (st === 'wait' || st === 'send' || st === 'find') {
    const dot = '…'.repeat(1 + (NU.t * 2 | 0) % 3); if (st === 'find') { txt('正在找房間 ' + noFmt(NU.no) + dot, 640, 300, 40, '#ffe14d'); if (NU.t > 7) { txt('還沒找到,再等一下……', 640, 356, 24, '#fff'); txt('開房間的人要停在遊戲畫面上,房號也要對', 640, 392, 22, '#cfc6e6'); } } else txt('正在連線' + dot, 640, 330, 40, '#ffe14d'); btn('back', 500, 440, 280, 72, '取消', back, { c: '#51466e', size: 26 });
    if (st === 'wait' && NU.t > 15) netFail('net'); else if (st === 'send' && NU.t > 6) { NU.st = 'reply'; NU.t = 0; } else if (st === 'find' && NU.rel && NU.t > (NU.rel.up ? 45 : 15)) netFail(NU.rel.up ? 'room' : 'relay'); return;
  }
  const lx = x0 + 28, rx = lx + S + 26, rw = x0 + W - 26 - rx;
  if (st === 'host') {
    const R = ROOM; if (!R) return netFail('bad'); const up = R.rel && R.rel.up, qr = NU.two ? NU.qr : up && R.qs, F = roomFaces(), n = F.length; if (R.rel && R.rel.taken && n < 2) return netHost(); for (const g of R.G) if (!g.hi && (g.t += Math.min(0.1, G.t0 - (R.t0 || G.t0))) > 15) { g.L.close(); R.G = R.G.filter(q => q !== g); NU.msg = '有人沒連上,請他再掃一次'; break; } R.t0 = G.t0; if (qr) drawQR(qr, lx, 96, S); else { pbox(lx, 96, S, S, 3, '#1a1426', OUT); txt('準備中……', lx + S / 2, 96 + S / 2, 28, '#cfc6e6'); } const w3 = (rw - 24) / 3, cp = () => netCopy(netURL(NU.two ? NU.code : R.no), 1), sec = n > 1 ? '開始(' + n + ' 個人)' : '開始', con = R.G.some(g => !g.hi);
    if (NU.two) { // 沒有網路:互掃兩次,一次連一個人
      netStep2('1', '隊友按「加入房間」,掃左邊這張', rx, 122, rw); netStep2('2', '隊友也會出現一張,用這個鏡頭對準它', rx, 176, rw); const C = Math.min(410, rw - 226); drawCam(rx, 226, C); const s = n > 1 ? '已經有 ' + n + ' 個人,下一個人也一樣掃' : NU.msg; if (s) txt(s, rx, 226 + C + 26, fitS(s, 22, C), n > 1 ? '#6fe87a' : '#ffb53d', 0);
      if (NU.qr) { btn('share', bx, 228, 220, 72, '傳連結', cp, { now: 1, c: '#51466e', size: 25 }); btn('paste', bx, 316, 220, 72, '貼連線碼', netPaste, { c: '#51466e', size: 25 }); scanTick(netRead); } btn('start', bx, 404, 220, 110, sec, roomStart, { c: '#4caf50', size: n > 1 ? 23 : 28, dis: n < 2, why: '還沒有人加入' }); btn('back', bx, 560, 220, 76, '返回', back, { c: '#c0455a', size: 26 }); return;
    }
    if (!up && NU.t > 9 && n < 2) { netTwo(); NU.msg = '現在沒有網路,要互掃兩次'; return; }
    const s1 = '大家用手機相機掃左邊這張,掃一次就好', s2 = '不能掃的話:按「加入房間」,輸入房號'; txt(s1, rx, 112, fitS(s1, 25, rw), '#fff', 0); txt(s2, rx, 146, fitS(s2, 22, rw), '#cfc6e6', 0); pbox(rx, 170, rw, 108, 4, '#1a1426', OUT); txt('房號', rx + 52, 226, 26, '#cfc6e6'); txt(up ? noFmt(R.no) : '……', rx + rw / 2 + 36, 226, Math.min(82, rw * 0.15), '#ffe14d');
    netRow(F, 0, rx, 292, rw, 150); const s3 = NU.msg || (con ? '有人正在連線' + '…'.repeat(1 + (NU.t * 2 | 0) % 3) : n > 3 ? '人到齊了!' : n > 1 ? '可以開始了,也可以再等其他人' : up ? '等隊友加入' + '…'.repeat(1 + (NU.t * 2 | 0) % 3) : '準備中……'); txt(s3, rx + rw / 2, 466, fitS(s3, 24, rw), NU.msg ? '#ffb53d' : up ? '#6fe87a' : '#cfc6e6'); btn('start', rx, 488, rw, 76, sec, roomStart, { c: '#4caf50', size: 32, dis: n < 2, why: '還沒有人加入' });
    btn('share', rx, 578, w3, 66, '傳連結', cp, { now: 1, c: '#51466e', size: 24, dis: !up }); btn('two', rx + w3 + 12, 578, w3, 66, '互掃兩次', netTwo, { c: '#51466e', size: 24, sub: '沒網路時用' }); btn('back', rx + (w3 + 12) * 2, 578, w3, 66, '返回', back, { c: '#c0455a', size: 24 });
  } else if (st === 'join') {
    if (NU.cam || NU.camErr || TOUCH) drawCam(lx, 96, S); else { pbox(lx, 96, S, S, 3, '#1a1426', OUT); btn('cam', lx + S / 2 - 150, 96 + S / 2 - 50, 300, 100, '用鏡頭掃 QR 碼', camOn, { c: '#51466e', size: 26 }); }
    const add = d => { if (NU.busy || NU.num.length > 5) return; NU.msg = ''; NU.num += d; if (NU.num.length === 6) netFind(NU.num); }, del = () => { NU.num = NU.num.slice(0, -1); }, kw = (rw - 24) / 3, n = NU.num;
    txt(NU.busy ? '讀到了,準備中……' : NU.msg || (NU.cam ? '掃隊友的 QR 碼,或輸入房號' : '輸入隊友畫面上的房號'), rx, 112, fitS(NU.msg || '掃隊友的 QR 碼,或輸入房號', 27, rw), NU.busy ? '#6fe87a' : NU.msg ? '#ffb53d' : '#fff', 0);
    pbox(rx, 136, rw, 84, 4, '#1a1426', OUT); for (let i = 0; i < 6; i++) { const cx = rx + rw / 2 + (i - 2.5) * 62 + (i > 2 ? 12 : -12); if (n[i]) txt(n[i], cx, 180, 62, '#ffe14d'); else { X.fillStyle = i === n.length ? '#ffe14d' : '#6a5f8a'; X.fillRect(cx - 18, 200, 36, 6); } }
    for (let i = 0; i < 10; i++) { const d = String((i + 1) % 10), c = i < 9 ? i % 3 : 1, r = i < 9 ? i / 3 | 0 : 3; btn('n' + d, rx + c * (kw + 12), 232 + r * 80, kw, 74, d, () => add(d), { c: '#51466e', size: 48 }); if (anyPressed(['Digit' + d, 'Numpad' + d])) { delete pressed['Digit' + d]; delete pressed['Numpad' + d]; add(d); if (NU.st !== 'join') return; } }
    btn('del', rx, 472, kw, 74, '刪除', del, { c: '#6a4a5e', size: 26 }); btn('paste', rx + (kw + 12) * 2, 472, kw, 74, '貼連線碼', netPaste, { c: '#51466e', size: 22 }); btn('back', rx, 562, rw, 74, '返回', back, { c: '#c0455a', size: 26 }); ui.want = 'n5'; if (n && pressed.Backspace) { delete pressed.Backspace; del(); } if (!NU.busy) scanTick(netRead);
  } else { // reply
    drawQR(NU.qr, lx, 96, S); netStep2('!', '回覆還沒送到,換隊友掃這一張', rx, 130, rw); para('隊友那台按「互掃兩次」,用鏡頭對準這裡;或按「複製連線碼」傳給隊友貼上。隊友回到遊戲的話也會自動連上。', rx, 184, 24, '#cfc6e6', rw, 0); if (NU.msg) txt(NU.msg, rx, 320, 26, '#6fe87a', 0); btn('copy', bx, 448, 220, 84, '複製連線碼', () => netCopy(NU.code), { now: 1, c: '#51466e', size: 24 }); btn('back', bx, 552, 220, 84, '返回', back, { c: '#c0455a', size: 26 }); if (NU.t > 180) netFail('net');
  }
};
P.netroom = () => { // 連線之後:再找人加入
  const N = NET; if (!N) { G.ui = null; return; } const e = UE, x0 = 60 - e, W = 1160 + e * 2, S = 540, lx = x0 + 28, rx = lx + S + 26, rw = x0 + W - 26 - rx, n = N.L.length, ok = N.no && n < NMAX; dim(0.55); panel(x0, 44, W, 652, '邀請隊友'); if (N.qn !== N.no) { N.qn = N.no; N.qs = N.no ? qrMake(netURL(N.no)) : null; }
  if (ok && N.qs) drawQR(N.qs, lx, 96, S); else { pbox(lx, 96, S, S, 3, '#1a1426', OUT); para(n >= NMAX ? '人滿了!一個房間最多 4 個人' : '現在沒有網路,不能再加人', lx + S / 2, 96 + S / 2 - 16, 28, '#cfc6e6', S - 60, 0.5); }
  const full = n >= NMAX, s1 = full ? '人到齊了,一起出發!' : '朋友用手機相機掃左邊這張就會進來', s2 = full ? '有人離開的話,可以再用房號進來' : '或是按「加入房間」,輸入房號'; txt(s1, rx, 116, fitS(s1, 26, rw), '#fff', 0); txt(s2, rx, 152, fitS(s2, 23, rw), '#cfc6e6', 0); pbox(rx, 180, rw, 116, 4, '#1a1426', OUT); txt('房號', rx + 52, 240, 26, '#cfc6e6'); txt(N.no ? noFmt(N.no) : '……', rx + rw / 2 + 36, 240, Math.min(82, rw * 0.15), '#ffe14d'); netRow(N.L.map(i => N.sv[i].p[0]), N.L.indexOf(N.me), rx, 314, rw, 160); const s = '大家在基地的時候才進得來'; txt(s, rx + rw / 2, 502, fitS(s, 23, rw), '#ffe9a8'); const w2 = (rw - 14) / 2; btn('share', rx, 548, w2, 88, '傳連結', () => netCopy(netURL(N.no), 1), { now: 1, c: '#3a7bd0', size: 27, dis: !ok }); btn('back', rx + w2 + 14, 548, w2, 88, '返回', closeUI, { c: '#51466e', size: 27 });
};
// ---------- 斷線 ----------
function netBye() { const N = NET; if (!N) return; netTell({ k: 'bye', p: N.me }); for (const K of N.K) if (K) { K.on = {}; K.byed = 1; setTimeout(() => K.close(), 400); } }
P.netwait = () => { // 隊友沒有回應
  const N = NET; if (!N || !N.lost && N.wait < 1) { G.ui = null; resetUI(); return; } const W = netWho(), many = N.L.length > 2 && !N.lost && W.length < N.L.length - 1, nm = many || N.L.length > 2 && !N.lost ? W.map(i => HEROES[N.sv[i].p[0]].n).join('、') : '隊友', re = N.lost && N.L.length > 2 && N.no && relCan(); dim(0.5); panel(310, 190, 660, 330, N.lost ? '斷線了' : '等隊友'); const s = N.lost ? '和隊友的連線斷了' : nm + (W.some(i => N.away[i]) ? '切到別的畫面了' : '沒有回應'); txt(s, 640, 268, fitS(s, 30, 610), '#ffe14d'); txt(N.lost ? '進度都有存,可以自己繼續玩' : (many ? '他' : '隊友') + '回來就會自動繼續', 640, 316, 23);
  btn('solo', 350, 370, 280, 84, many ? '不等了,繼續玩' : '自己繼續玩', () => { if (many) { netDrop(W); G.ui = null; resetUI(); N.wait = 1.1; } else NET.bye = 'solo'; }, { c: '#4caf50', size: 27 }); btn('quit', 650, 370, 280, 84, re ? '重新加入' : '回標題', () => { if (re) N.re = netBoss() ? roomNext(N.no) : N.no; toTitle(); }, { c: re ? '#3a7bd0' : '#51466e', size: 27 });
};
