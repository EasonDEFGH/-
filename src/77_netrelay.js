// ---------- 轉接站:掃一次就連上 ----------
// 兩台要直接對連,得先交換一次位址。這裡請 PeerJS 的公開轉接站(專門給網頁對連用的)幫忙帶這一來一回,電腦沒有鏡頭也能連。
// 連上以後兩台直接對連,遊戲內容不會經過它。轉接站不通的時候,就改成互掃兩次
const NRS = { url: 'wss://0.peerjs.com/peerjs', stun: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] };
const netRnd6 = () => 100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000, relCan = () => typeof WebSocket === 'function' && typeof crypto === 'object', noFmt = s => s.slice(0, 3) + ' ' + s.slice(3);
class NetRelay { // me:'h' 開房間的,'g' 加入的
  constructor(no, me) { const b = 'mbl7qk' + no; this.no = no; this.id = b + (me === 'h' ? 'h' : 'g' + netRnd6()); this.to = b + 'h'; this.tk = 'k' + netRnd6() + netRnd6(); this.cid = 'dc_' + netRnd6() + netRnd6(); this.on = null; this.up = this.dead = this.gone = this.taken = 0; this.tm = 0; this.go(); this.hb = setInterval(() => this.put({ type: 'HEARTBEAT' }), 5000); }
  go() { // 斷了會自己重連
    if (this.dead) return; let w; try { w = this.ws = new WebSocket(NRS.url + '?key=peerjs&id=' + this.id + '&token=' + this.tk + '&version=1.5.4'); } catch (e) { return; }
    w.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (!m || this.dead) return; if (m.type === 'OPEN') this.up = 1; else if (m.type === 'ID-TAKEN') this.taken = 1; else if (m.type === 'EXPIRE') this.gone++; else if (m.type === 'OFFER' || m.type === 'ANSWER') { const s = m.payload && m.payload.sdp && m.payload.sdp.sdp; if (typeof s === 'string' && s.length < 9000 && typeof m.src === 'string' && this.on) { const c = netPack(s, m.type === 'OFFER' ? 1 : 2); if (c) this.on(c, m.src); } } };
    w.onclose = () => { this.up = 0; if (!this.dead) setTimeout(() => this.go(), 2000); };
  }
  put(m) { if (this.up && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
  say(c, to = this.to) { const q = netUnpack(c); if (!q || !q.sdp) return; const o = q.kind === 1; this.put({ type: o ? 'OFFER' : 'ANSWER', payload: { sdp: { type: o ? 'offer' : 'answer', sdp: q.sdp }, type: 'data', connectionId: this.cid, ...o ? { label: this.cid, reliable: true, serialization: 'json' } : {} }, dst: to }); }
  sayTill(c, done) { let w = 1500; const go = () => { if (this.dead || done()) return; if (this.up) { this.say(c); w = Math.min(4000, w * 1.5); } this.tm = setTimeout(go, this.up ? w : 150); }; go(); } // 一直送到有回應
  close() { this.dead = 1; this.on = null; clearTimeout(this.tm); clearInterval(this.hb); if (this.ws) this.ws.close(); }
}
