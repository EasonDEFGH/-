// ---------- 傷害 ----------
const alive = () => G.players.filter(p => !p.down);
const foeL = f => { const l = G.en.filter(e => !e.dead && !e.under && f(e)); return l.length ? l : G.en.filter(e => !e.dead && f(e)); }; // 挑要打誰:先挑打得到的,鑽到地下、跳到天上的最後才挑(不然招式會白放)
function nearestEnemy(x, y, r, skip) { let b = null, bd = r * r; for (const e of G.en) { if (e.dead || (skip && skip.includes(e)) || e.under) continue; const q = pw(e.x - x, 2) + pw(e.y - e.h * 0.35 - y, 2) - e.r * e.r; if (q < bd) { bd = q; b = e; } } return b; }
function nearestPlayer(x, y) { let b = null, bd = 1e12; for (const p of G.players) { if (p.down) continue; const q = pw(p.x - x, 2) + pw(p.y - y, 2); if (q < bd) { bd = q; b = p; } } return b; }
const ELC = { fire: '#ff8a2a', ice: '#9ce8ff', thunder: '#ffe14d', poison: '#8ff04a' };
// 副武器的特色(敲暈、打飛、吸過來、屬性):不管角色用哪種招式打中,說明寫的都要做到
function gearO(e, p, o, g) { o = Object.assign({}, o); if (o.np) { if (g.pull) o.kb = 0; return o; } if (g.stun) o.stun = Math.max(o.stun || 0, g.stun); if (g.el) o.el = g.el; if (g.pull || g.kb >= 250) { o.a = Math.atan2(e.y - p.y, e.x - p.x); o.kb = g.pull ? -Math.max(260, -(o.kb || 0)) : Math.max(o.kb || 0, g.kb); } return o; }
function hitEnemy(e, d, p, o = {}) { if (p && p.ai && SV !== AISV) return aiCx(() => hitEnemy(e, d, p, o)); if (OWNA.gg && !o.dot) o = gearO(e, p, o, OWNA.gg); const u = UC, w = OWNA, v = PAS; UC = null; OWNA = 0; PAS = 1; hitEnemy1(e, d, p, o); UC = u; OWNA = w; PAS = v; } // 打中時觸發的被動不算大招的一部分
function hitEnemy1(e, d, p, o) {
  if (e.dead || !p) return 0; if (SCX && TREEND.has(SCX) && !o.own) return pushOnly(e, p, o);
  const s = p.s, big = e.boss || e.elite, d0 = d, raw = o.raw; // d0:還沒算加成的傷害,再打一次要用這個(不然加成會乘兩遍)。raw:已經算好加成的傷害,直接扣
  if (!raw && s.sp.has('rage') && p.hp < s.hp * 0.5) d *= 1.35; if (!raw && big && s.sp.has('giant')) d *= 1.3; if (!raw && big && FZS.has(SCX)) d *= 1.7; /* 合體技能打菁英、頭目更痛 */ if (e.shieldT > 0) d *= 0.3; if (e.frogT > G.t) d *= 1.5; if (e.pu && e.still) d *= G.run.push.rg;
  if (!o.dot && !raw) { const q = e.hp / e.mhp; d *= 1 + ((big ? s.boss : 0) + (q < 0.3 ? s.exec : q > 0.9 ? s.first : 0) + (p.mx || p.my ? s.run : s.stand) + s.low * (1 - clamp(p.hp / s.hp, 0, 1)) + traitDmg(p) + dmg48(e, p, o)) / 100; d *= treeMul(p); d = treeDmg(e, d, p, o, big); }
  let cr = !o.nc && chance((s.crit + p.tv.c + treeCrit()) / 100); if (cr) { d *= 1 + (s.critD + (inTree() ? treeLv('tcritd') * 10 : 0)) / 100; if (s.sp.has('crit2') && chance(0.2)) d *= 2; }
  const elem = s.fire + s.ice + s.thunder + s.poison; if (!raw) d *= rand(0.9, 1.1) * (1 + elem / 400);
  if (e.freezeT > 0) d *= 1.2; if (p.ctr > G.t && !o.dot && !o.lk && !o.nc) d = dgHit(e, d, p);
  e.hp -= d; e.flash = 0.09; p.dmg += d; p.killer = 0;
  if (!o.dot) {
    if (s.life > 0) { const h = Math.min(d * s.life / 100, s.hp * 0.02); p.lsP = Math.min((p.lsP || 0) + h, s.hp * 0.06); }
    const DT = 1 + s.dot / 100, fire = s.fire + (o.el === 'fire' ? 40 : 0), ice = s.ice + (o.el === 'ice' ? 40 : 0), po = s.poison + (o.el === 'poison' ? 40 : 0);
    if (fire) { e.burn = Math.max(e.burn || 0, d * fire / 100 / 2.5 * DT); e.burnT = 2.5; e.dotP = p; }
    if (ice) { e.slowT = 1.6; if (!e.boss && chance(ice / (big ? 900 : 350))) freeze(e, 1.1); }
    if (po) { e.poi = Math.min((e.poi || 0) + d * po / 100 / 4 * DT, s.atk * 3 * DT); e.poiT = 4; e.dotP = p; }
    if (!o.np && s.thunder && chance(0.08 + s.thunder / 500)) chainZap(e.x, e.y - e.h * 0.4, p, s.atk * (0.4 + s.thunder / 100), 3, [e]);
    if (cr && s.tr.ember) { e.burn = Math.max(e.burn || 0, d * 0.3 * s.tr.ember / 2.5 * DT); e.burnT = 2.5; e.dotP = p; } if (cr && s.tr.chill) { e.slowT = 1.6; if (!e.boss && chance(0.1 * s.tr.chill)) freeze(e, 1); }
    if (o.stun && !e.boss && !e.still) e.stunT = Math.max(e.stunT || 0, o.stun * (1 - tuf() * 0.6));
    if (o.kb && !e.still) { const k = o.kb * (1 + s.kbk / 100) * (1 - tuf() * 0.55) / (e.boss ? 14 : e.heavy || e.elite ? 3 : 1); e.kx = Math.cos(o.a || 0) * k; e.ky = Math.sin(o.a || 0) * k; }
    onHit48(e, d, p, o, cr); treeHit(e, d, p, o, cr, d0); rxMark(e, p, o); dnum(e, d, cr ? '#ffd02e' : o.el ? ELC[o.el] : '#fff', cr ? 1 : 0); sfx(cr ? 'crit' : 'hit', e.x);
    if (!o.nc) { hitFx(e, o.a != null ? o.a : rand(0, TAU), cr); } if (cr || chance(0.4)) burst(e.x, e.y - e.h * 0.45, cr ? 6 : 2, cr ? ['#ffe14d', '#fff'] : '#fff', cr ? 260 : 170, cr ? 6 : 4, 0.25);
    if (!o.np && s.sp.has('double') && chance(0.18)) { o = Object.assign({}, o, { np: 1 }); hitEnemy(e, d0, p, o); }
  }
  if (p.rl.link && !o.dot && !o.lk) rlLink(e, d, p);
  if (e.hp > 0 && !big && s.sp.has('cut') && !e.still && e.hp < e.mhp * 0.12) { e.hp = 0; tagN(e.x, e.y - e.h - 14, '斬殺', '#ff6472'); }
  if (e.hp <= 0) kill(e, p); return d;
}
// 強化被動加的傷害(%)
function traitDmg(p) { const t = p.s.tr, P = p.pas; return trait48(p) + (P && P.focus ? P.focus * 12 * Math.min(1, (p.focT || 0) / 8) : 0) + (t.dodged && p.dgT > 0 ? 25 * t.dodged : 0) + (t.few && G.en.length < 8 ? 20 * t.few : 0) + (t.combo && p.cmbT > 0 ? Math.min(10, p.cmb) * 2 * t.combo : 0) + (t.dashb && p.dashB > 0 ? 20 * t.dashb : 0) + (t.full && p.hp >= p.s.hp * 0.95 ? 12 * t.full : 0) + (t.crowd ? Math.min(10, p.crowd || 0) * 2 * t.crowd : 0); }
function onCast(p, w = 1) { p.skT = 3; rlOnCast(p); treeOnCast(p, w); if (p.s.tr.cheal) heal(p, p.s.hp * 0.03 * p.s.tr.cheal * w, w < 1); }
const tuf = () => G.run ? G.run.tf : 0; // 怪物的韌性(0~1),在 60_run.js 依照表現決定
function freeze(e, t) { if (e.boss || e.still) return; if (!UC) t *= 1 - tuf() * 0.6; e.freezeT = Math.max(e.freezeT || 0, t * (e.elite ? 0.5 : 1)); }
function kill(e, p) {
  if (e.dead || !e.caught && (e.net || petDizzy(e, p))) return; e.dead = true; const R = G.run; if (!R) return; petKill(e); if (R.lord) return lordKill(e, p);
  R.kills++; for (const s of SVS()) { s.stat.kills++; s.kill[e.kind] = (s.kill[e.kind] || 0) + 1; } p.kills++; rlKill(e, p); if (e.elite && !e.quiet) { R.elK = 1; if (R.endless) relicEndless(e); } onKill48(e, p); treeKill(e, p); if (R.mods) modKill(e); if (R.def) fortKill(e); if (R.push) pushKill(e, p); if (e.boss || e.elite || e.still) PAS = 0; // 頭目、菁英、機關倒下的特效不限量
  if (e.boss) return bossDead(e, p); if (!e.elite && !e.still) { R.kn++; R.kt += Math.min(12, G.t - e.bt); }
  const c = e.def.c ? e.def.c[0] : '#fff', col = c[0] === '#' ? c : '#a5672b'; if (!e.caught) { burst(e.x, e.y - e.h * 0.4, e.heavy ? 14 : 7, [col, '#fff'], 230, e.heavy ? 10 : 7, 0.45); dieSnd(e); }
  if (!e.quiet) {
    drop(e.def.xp >= 15 || e.elite ? 'xp3' : e.def.xp > 1 ? 'xp2' : 'xp1', e.x, e.y, { v: e.def.xp * (e.elite ? 8 : 1) }); if (chance(0.22)) drop('coin', e.x, e.y); if (p.s.sp.has('rich') && chance(0.2)) drop('coin', e.x, e.y);
    const L = 1 + p.s.luck / 130; if (chance(0.007 * L * hard().heal * (1 + p.s.hdrop / 100))) drop('heal', e.x, e.y); if (chance(0.0022 * L)) drop(pick(PKS), e.x, e.y); if (chance(0.005 * L * R.lootMul)) dropItem(e.x, e.y);
    if (e.elite || e.def.loot) { dropItem(e.x, e.y, 1); if (chance(0.5)) dropItem(e.x + 30, e.y, 0); for (let i = 0; i < 6; i++) drop('coin', e.x, e.y); drop('stone', e.x, e.y); }
  }
  p.cmb = p.cmbT > 0 ? p.cmb + 1 : 1; p.cmbT = 4; if (p.s.sp.has('shell') && p.kills % 25 === 0 && p.shield < 3) { p.shield++; sfx('ice'); } if (pas(p, 'kstar') && !(p.star > 0) && (p.ksN = (p.ksN || 0) + 1) >= Math.max(25, 70 - pas(p, 'kstar') * 15)) { p.ksN = 0; p.star = 3; num(p.x, p.y - 96, '無敵!', '#ffe14d', 1); } if (p.s.tr.killcd) { const q = 0.12 * p.s.tr.killcd; for (const o of manSkill() ? [p.scd] : [p.tm]) for (const k in o) if (o[k] > 0) o[k] -= q; } if (p.s.killh) heal(p, p.s.killh, 1); if (p.s.sp.has('vamp')) heal(p, p.s.hp * 0.01, 1); if (chance((p.s.sp.has('boom') ? 0.2 : 0) + pas(p, 'kboom') * 0.07) && !e.chain) { const x = e.x, y = e.y; later(0.05, () => { boomFx(x, y, 70); eachNear(x, y, 70, q => { q.chain = 1; hitEnemy(q, p.s.atk * 1.6, p, { np: 1 }); q.chain = 0; }); }); }
  const D = e.quiet || e.caught || R.won || G.room && G.room.state !== 'active' ? '' : e.def.death; /* 過關時一起消失的不再分裂、留毒 */ if (D === 'poison') { zone({ x: e.x, y: e.y, r: 62, T: 3.5, k: 'poison', foe: 1, d: e.dmg * 0.5 }); pfx('acid', e.x, e.y); burst(e.x, e.y - 20, 8, ['#8ff04a', '#6a9a40'], 260, 8, 0.5); }
  else if (D === 'split' && !e.mini) for (const s of [-1, 1]) { const q = spawnEnemy(e.kind, e.x + s * 14, e.y, { mini: 1 }); q.kx = s * 200; } else if (D === 'ice') for (let i = 0; i < 5; i++) eshot(e.x, e.y - 14, i * TAU / 5 + 0.3, 190, e.dmg * 0.7, 'evilice', 1.1); else if (DEATHX[D]) DEATHX[D](e);
  if (R.nests != null && e.kind === 'nest') { R.nests--; boomFx(e.x, e.y - 20, 90); }
}
const heal = (p, v, quiet) => { if (p.down || p.rz > RZ - RZBOOM) return; if (fairOn()) v = lordHeal(p, v); const b = p.hp; v *= 1 + p.s.healb / 100; if (b + v > p.s.hp) overHeal(p, b + v - p.s.hp); p.hp = Math.min(p.s.hp, p.hp + v); if (p.gi) p.ghp = Math.min(p.gmhp, p.ghp + v); if (!quiet && p.hp - b >= 1) num(p.x, p.y - (p.gi ? 300 : 80), '+' + fmt(p.hp - b), '#6fe87a', 1); };
function hurt(p, d, src, how) { // how:1 碰到怪、2 踩到地上的毒,這兩種不容易算成剛好閃過
  if (p.lord) return false; if (p.ai && SV !== AISV) { const h = G.hit, r = aiCx(() => hurt(p, d, src, how)); G.hit = h; return r; }
  if (p.dgA > G.t && how !== 2 && (how !== 1 || G.t - p.dgS < 0.1)) dodged(p);
  if (p.tf || p.down || p.rz > 0 || p.inv > 0 || p.dashT > 0 || p.star > 0 || G.ui || G.run && G.run.won) return false; if (fairOn()) return lordHurt(p, d, src); if (p.gi) return gHurt(p, d, src); if (p.rd) return rdHurt(p, d, src); if (treeGuard(p, src) || rlBlock(p)) return false;
  if (chance((p.s.dodge + p.tv.d) / 100)) { p.inv = 0.35; p.dgT = 3; treeBlock(p, 0); num(p.x, p.y - 80, '閃避', '#9ce8ff', 0); return false; }
  if (p.s.sp.has('chrono') && chance(0.2)) { p.inv = 0.6; num(p.x, p.y - 80, '時光倒流!', '#c99aff', 1); ringFx(p.x, p.y - 24, 70, '#c99aff'); return false; }
  d = Math.max(1, d * 60 / (60 + Math.max(0, p.s.def)) * treeHurt(src) * (1 - Math.min(65, p.s.red + (p.s.tr.clutch && p.hp < p.s.hp * 0.3 ? 20 * p.s.tr.clutch : 0)) / 100) * (1 - Math.min(75, p.tv.r) / 100));
  if (p.shield > 0) { p.shield--; shieldBoom(p); p.dgT = 3; treeBlock(p, 1); ringFx(p.x, p.y - 30, 60, '#6fd6ff'); sfx('ice'); if ((d -= p.s.hp * (1.6 - tuf() + treeLv('shrw') * 0.25)) <= 0) { p.inv = 0.7 * (1 + p.s.invt / 100); num(p.x, p.y - 80, '擋住!', '#6fd6ff', 1); return false; } } // 怪物變得很強時,一下太重護盾擋不完
  d = treeTake(p, Math.min(d, p.s.hp * hard().cap)); p.hp -= d; p.focT = 0; p.inv = 0.55 * (1 + p.s.invt / 100); if (p.s.tr.saver && !p.svU && p.hp > 0 && p.hp < p.s.hp * 0.5) { p.svU = 1; p.shield = Math.max(p.shield, p.s.tr.saver); sfx('ice'); } p.hurtT = 0.3; num(p.x, p.y - 80, '-' + fmt(d), '#ff5a62', 1); sfx('hurt'); G.hit = 0.25; p.taken = (p.taken || 0) + d; p.lastSrc = src;
  if (p.s.refl) { ringFx(p.x, p.y - 14, 120, '#ff8a5a', 0.25, 5); eachNear(p.x, p.y - 14, 120, e => { hitEnemy(e, p.s.atk * p.s.refl / 100, p, { np: 1, a: angTo(p, e), kb: 160 }); }); }
  hurt5(p); rlHurt(p); if (p.s.sp.has('frost') && !(p.frT > G.t)) { p.frT = G.t + 5; pfx('frost', p.x, p.y, 1); eachNear(p.x, p.y, 150, e => { freeze(e, 1.4); }); ringFx(p.x, p.y - 20, 150, '#9ce8ff'); }
  if (p.hp <= 0) goDown(p); return true;
}
function goDown(p) {
  if (p.rd) rideOff(p, 1);
  if (G.run && (rlDown(p) || treeSave(p))) return;
  if (G.run && p.s.sp.has('last') && !p.lastU) { p.lastU = 1; p.hp = 1; p.inv = 3; num(p.x, p.y - 96, '不屈!', '#ffb53d', 1); pfx('rise', p.x, p.y); sfx('ult'); return; }
  p.hp = 0; const R = G.run; if (!R) { p.hp = p.s.hp; return; } if (R.lord) return lordDown(p);
  if (R.lives > 0) { R.lives--; startRevive(p, 0.6); G.es.length = 0; return; }
  if (R.def && !R.over) { p.down = true; p.rev = 0; p.bd = null; p.dfT = 8; sfx('lose'); toast('水晶會把你救回來,等一下下', '#6fe0ff', 4); return; }
  if (R.push && !R.over) { const P = R.push; p.down = true; p.rev = 0; p.dfT = 5 + pLv(P) * 0.6; P.k[1]++; sfx('lose'); vfx(() => { burst(p.x, p.y - 24, 14, ['#fff', NPC[p.i], '#ffe14d'], 300, 9, 0.5); shok(p.x, p.y, 90, ['#fff', NPC[p.i], '#fff'], 0.3, 9); }); toast('水晶會把你救回來,等一下下', '#6fe0ff', 4); return; }
  p.down = true; p.rev = 0; sfx('lose');
  if (!alive().length) endRun(false); else if (!NET) toast(HEROES[p.h].n + ' 倒地了!隊友靠近按住互動鍵救人', '#ff6472', 5);
}
const timers = []; const later = (t, fn0) => { const fn = cxF(ownF(fn0)), p = NET && !NSIM ? null : UC, c = SCX, f = c ? () => inSnd(c, fn) : fn; timers.push(p ? { t, ut: p, fn: () => inUlt(p, f) } : { t, fn: f }); };
// 大招還在進行時不能再放:大招丟出來的東西(計時、區域、子彈、夥伴)都記上是誰放的(ut),全部結束才算放完
let UC = null; function inUlt(p, fn) { const o = UC, a = G.lobs.length, b = G.allies.length; UC = p; fn(); UC = o; for (let i = a; i < G.lobs.length; i++) G.lobs[i].ut = p; for (let i = b; i < G.allies.length; i++) G.allies[i].ut = p; }
const ulting = p => !!(p.tf || p.gi) || p.ultE > G.t || timers.some(t => t.ut === p) || G.zones.some(z => z.ut === p && z.k !== 'crater' && z.k !== 'crys') || G.shots.some(b => b.ut === p && b.life > 0) || G.lobs.some(l => l.ut === p) || G.allies.some(a => a.ut === p);
const ultOk = p => p.ult <= 0 && !ulting(p);
function castUlt(p, P) { if (!ultOk(p) || p.only) return false; aimU(p, P); if (treeLv('afteru')) p.afT = 8; const s = p.star || 0; inSnd('u_' + p.h, () => inUlt(p, () => useUlt(p))); rlUlt(p); p.ultE = G.t + Math.max(0.6, p.star > s ? p.star : 0); p.ult = ultMax(p); return true; }
function chainZap(x, y, p, d, n, hit = [], r = 240, C, bas) { /* bas:這是普攻,打中要算普攻的效果 */ let px = x, py = y; const P = [x, y]; for (let i = 0; i < n; i++) { const e = nearestEnemy(px, py, r, hit); if (!e) break; const ty = e.y - e.h * 0.4; P.push(e.x, ty); hit.push(e); hitEnemy(e, d, p, { np: bas ? 0 : 1, el: 'thunder' }); px = e.x; py = ty; } if (P.length > 2) fxAdd({ k: 'zap', x, y, P, C, T: Math.min(0.42, 0.22 + P.length * 0.012) }); if (n) sfx('zap', x); }
function skyZap(e, p, d, r = 50) { const y = e.y, B = p && BOLTH[p.h]; boltFx(e.x, y, 1, B); ringFx(e.x, y, r, B ? B.P[2] : '#8fd8ff', 0.25, 5); eachNear(e.x, y - 10, r, q => { hitEnemy(q, d, p, { np: 1, el: 'thunder' }); }); const M = SCX && SCX[0] !== 'w' && SMAP[SCX]; sfx(M && M.zap !== undefined ? 'zap' : 'b_bolt', e.x); }
const isDrop = l => !l.h && l.y1 - l.y0 > 300; // 從天上掉下來的:越掉越快
function lob(x0, y0, x1, y1, T, sp, fn, h = 110, sc = 1) { G.lobs.push({ sx: SCX, x: x0, y: y0, x0, y0, x1, y1, t: 0, T, sp, fn: cxF(ownF(fn)), h, sc, z: 0 }); }
// 連線時只跟畫面有關的(vis)兩台數量不一樣:不能拿來看大招放完沒、也不能拿來數
function zone(o) { o.t = 0; o.tick = 0; o.sx = SCX; if (NET) { o.cx = NET.c; o.vis = !NSIM; } if (UC && !(NET && !NSIM)) o.ut = UC; G.zones.push(o); if (G.zones.length > 70) { if (NET) netTrim(o); else G.zones.shift(); } return o; }
function eshot(x, y, a, spd, d, sp, life = 3, r = 9, o) { if (CHE && CHE.chP) { shoot(CHE.chP, x, y, a, spd * 1.3, { d: CHE.chP.s.atk * (1 + tLv(CHE.chP, 'charm') * 0.2), sp, r: r + 3, life: life * 0.8, hit: [CHE] }); return; } if (G.es.length < 260) G.es.push(Object.assign({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, d, sp, life, r, a, rot: a }, o)); }
function tele(o) { o.t = 0; o.sx = SCX; G.tele.push(o); return o; } // 攻擊預告:s 形狀 circle/line/cone
function inTele(o, p) { if (rdFly(p)) return false; const px = p.x, py = p.y - 8, gr = p.gi ? 40 : p.rl.tiny ? 4 : p.rl.mush ? 11 : 8; if (o.s === 'circle') return Math.hypot(px - o.x, py - o.y) < o.r + gr; if (o.s === 'ring') { const q = Math.hypot(px - o.x, py - o.y); return q < o.r + gr * 0.5 && q > o.r0 - gr * 0.5; } const dx = px - o.x, dy = py - o.y, c = Math.cos(o.a), s = Math.sin(o.a), u = dx * c + dy * s, v = Math.abs(-dx * s + dy * c); if (o.s === 'line') return u > 0 && u < o.len && v < o.w / 2 + gr; return Math.hypot(dx, dy) < o.len && Math.abs(angDiff(o.a, Math.atan2(dy, dx))) < o.w; }

// ---------- 掉落物 ----------
const PKS = ['magnet', 'bomb', 'freeze', 'inv', 'gun', 'zapall', 'fast', 'shld'];
const PKN = { xp1: '經驗', xp2: '經驗', xp3: '大經驗', coin: '金幣', heal: '補血', magnet: '磁鐵', bomb: '全場炸彈', stone: '強化石', inv: '無敵星星', gun: '超級機關槍', freeze: '時間暫停', zapall: '雷電風暴', fast: '疾風鞋', shld: '泡泡護盾' };
function drop(k, x, y, o = {}) {
  if (k[0] === 'x' && G.picks.length > Q.cap * 1.5) { for (const q of G.picks) if (q.k[0] === 'x' && !q.fly) { q.v += o.v || 1; return; } }
  const a = rand(0, TAU), v = rand(40, 170); G.picks.push(Object.assign({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, z: 0, vz: 160, v: 1, t: 0 }, o));
}
function dropItem(x, y, min = 0, item) { const R = G.run, p = pick(G.players), it = item || makeItem(R.lv + (chance(0.25) ? 1 : 0), { luck: p.s.luck + R.luck, min }); G.picks.push({ k: 'item', it, x, y, vx: rand(-90, 90), vy: rand(20, 90), z: 0, vz: 260, t: 0 }); if (it.r >= 4) { sfx('legend'); banner(RAR[it.r].n + '裝備!', BASE[it.b].n, RAR[it.r].c, 1.8); } }
function bagItem(q) { q.gone = 1; if (addItem(q.it)) { G.run.items.push(q.it); toast('放進背包:' + RAR[q.it.r].n + ' ' + BASE[q.it.b].n, RAR[q.it.r].c, 2.4); } }
function bagAll() { for (const q of G.picks) if (q.k === 'item' && !q.gone) bagItem(q); G.picks = G.picks.filter(q => !q.gone); saveGame(); }
function equipPick(p, q) { if (SV.items.length >= BAGMAX) { sfx('no'); toast('背包滿了,先分解一些裝備', '#ff8a8a'); return; } bagItem(q); if (!q.it.id) return; equipItem(p.h, q.it); recalc(p, 1); sfx('item'); toast(HEROES[p.h].n + ' 換上 ' + BASE[q.it.b].n, RAR[q.it.r].c); burst(p.x, p.y - 30, 16, ['#fff', RAR[q.it.r].c], 240, 6, 0.6); }
function collect(q, p) {
  const R = G.run, mg = 1 + treeLv('magn') * 0.1; q.gone = 1; treeColl(q, p);
  if (q.k[0] === 'x') { R.xp += q.v * (1 + Math.max(...G.players.map(o => o.s.exp)) / 100); if (pas(p, 'xph') && (p.xpN = (p.xpN || 0) + 1) >= 10) { p.xpN = 0; heal(p, p.s.hp * 0.01 * pas(p, 'xph'), 1); } sfx('gem'); return; }
  if (q.k === 'coin') { const v = Math.max(1, Math.round((2 + R.lv * 1.3) * (1 + p.s.gold / 100) * rand(0.8, 1.3))); SV.coins += v; R.coins += v; p.coT = 4; sfx('coin'); coin5(p); rlCoin(p); return; }
  if (q.k === 'stone') { const v = Math.floor((1 + Math.floor(R.lv / 3)) * (1 + p.s.ston / 100) + Math.random() * 0.99) * (q.n2 || 1); SV.stones += v; R.stones += v; num(p.x, p.y - 80, '強化石 +' + v, '#9ab0ff', 0); sfx('item'); return; }
  num(p.x, p.y - 86, PKN[q.k] + '!', '#ffe14d', 1);
  if (q.k === 'heal') { heal(p, p.s.hp * 0.3 * (1 + 0.5 * (p.s.tr.food || 0))); sfx('heal'); } else if (q.k === 'magnet') { for (const o of G.picks) if (o.k !== 'item') o.fly = p; sfx('item'); }
  else if (q.k === 'bomb') { boomFx(p.x, p.y, 420); shake(16); for (const e of G.en) if (!e.dead && dist(e, p) < 760) hitEnemy(e, e.boss ? p.s.atk * 14 : e.mhp * 0.8 + p.s.atk * 4, p, { np: 1, nc: 1 }); }
  else if (q.k === 'freeze') { for (const e of G.en) { if (e.boss) e.slowT = 5; else freeze(e, 5); } G.es.length = 0; pfx('frost', p.x, p.y, 2.2); ringFx(p.x, p.y, 700, '#9ce8ff', 0.7, 16); sfx('ice'); }
  else if (q.k === 'inv') { p.star = 7 * mg; sfx('level'); } else if (q.k === 'gun') { p.gun = 9 * mg; sfx('level'); } else if (q.k === 'fast') { p.fast = 9 * mg; sfx('level'); } else if (q.k === 'shld') { p.shield = Math.max(p.shield, Math.min(4, p.shield + 2)); ringFx(p.x, p.y - 20, 90, '#6fd6ff'); sfx('ice'); }
  else if (q.k === 'zapall') { for (let i = 0; i < 16; i++) later(i * 0.08, () => { const l = foeL(e => dist(e, p) < 700); if (l.length) { const e = pick(l); skyZap(e, p, e.boss ? p.s.atk * 3 : e.mhp * 0.45 + p.s.atk * 3, 80); } }); }
}
function updatePicks(dt) {
  for (const q of G.picks) {
    if (!q.t) { const o = openAt(q.x, q.y); if (o) { q.x = o[0]; q.y = o[1]; } } q.t += dt; if (q.vz || q.z > 0) { q.z += q.vz * dt; q.vz -= 620 * dt; if (q.z <= 0) { q.z = 0; q.vz = 0; } const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt; if (!solidPx(nx, q.y)) q.x = nx; if (!solidPx(q.x, ny)) q.y = ny; }
    if (q.t < 0.35) continue;
    if (q.k === 'item') continue;
    if (!q.fly) for (const p of G.players) { if (p.down) continue; const R = 74 * (1 + p.s.pick / 100) + (p.gi ? 80 : 0); if (pw(p.x - q.x, 2) + pw(p.y - q.y, 2) < R * R) { q.fly = p; break; } }
    if (q.fly) { const p = q.fly; if (p.down) { q.fly = null; continue; } const a = Math.atan2(p.y - 16 - q.y, p.x - q.x), s = q.sp = Math.min(900, (q.sp || 160) + 1500 * dt); q.x += Math.cos(a) * s * dt; q.y += Math.sin(a) * s * dt; if (Math.hypot(p.x - q.x, p.y - 16 - q.y) < 22) collect(q, p); }
  }
  let j = 0; for (const q of G.picks) if (!q.gone) G.picks[j++] = q; G.picks.length = j;
}

// ---------- 玩家 ----------
function makePlayer(i, h) { const p = { i, h, x: 0, y: 0, r: 14, rl: {}, run: {}, sk: {}, tm: {}, scd: {}, on: {}, vol: {}, aimS: {}, hold: null, mx: 0, my: 0, face: 1, walk: 0, aim: 0, cd: 0, dashT: 0, dashCd: 0, inv: 0, ult: 6, star: 0, gun: 0, air: 0, shield: 0, dmg: 0, kills: 0, down: false, rev: 0, slow: 0, orb: 0, tr: [], rz: 0, wg: 0, tb: {}, tt: {}, tcd: {}, zb: {}, ton: {}, tv: tv0(), lk: lk0() }; p.side = { get x() { return p.x; }, get y() { return p.y; }, get face() { return p.face; }, aim: 0 }; recalc(p); p.hp = p.s.hp; return p; }
/* k:換裝備時血量照比例算,脫下再穿回去不會補血 */ function recalc(p, k) { const o = p.s ? p.s.hp : 0; p.s = heroStats(p.h, p.run); if (p.grow) p.s.hp *= 1 + p.grow; if (p.rl.glass) p.s.hp *= 0.5; if (p.rl.mush) p.s.hp *= 1.25; const w = itemById(SV.eq[p.h].weapon), b0 = p.fxw; p.wid2 = w ? w.b : null; p.fxw = [FXWPN[p.wid2] ? p.wid2 : '', ...[...p.s.sp].filter(q => FXSPC[q])].join(); if (b0 !== undefined && b0 !== p.fxw) needFx(); /* 途中換上有專屬特效的裝備,特效要馬上準備 */ ownW(p); if (o) p.hp = k ? p.hp * p.s.hp / o : Math.min(p.s.hp, p.hp + Math.max(0, p.s.hp - o)); }
const ultMax = p => 22 * (1 - p.s.cdr / 100), areaMul = p => 1 + p.s.area / 100;
function updatePlayer(p, dt) {
  if (p.lord) return lordIn(p, dt);
  const K = keyMap(p);
  for (const k of ['inv', 'star', 'gun', 'hurtT', 'slow', 'dashCd', 'swT', 'cmbT', 'dashB', 'wg', 'fast', 'dgT']) if (p[k] > 0) p[k] -= dt; tick48(p, dt); tickTree(p, dt); rlTick(p, dt); if (p.rz > 0) { reviveAnim(p, dt); return; }
  let mx = (anyKey(K.right) ? 1 : 0) - (anyKey(K.left) ? 1 : 0), my = (anyKey(K.down) ? 1 : 0) - (anyKey(K.up) ? 1 : 0); if (p.bot) { mx = p.bot.x; my = p.bot.y; } p.wx = mx; p.wy = my; if (p.rootT > G.t) mx = my = 0; if (mx && my) { mx *= 0.7071; my *= 0.7071; }
  if (NET || p.i === 0 && !p.bot) { const j = NET ? NET.mv[p.i] : joyDir(); if (j) { p.wx = j[0]; p.wy = j[1]; if (!(p.rootT > G.t)) [mx, my] = j; } } // wx、wy:玩家想往哪走(定住時也算)
  if (G.play) { playMove(p, dt, mx, my, K); return; }
  if (p.down) { reviveTick(p, dt); return; } if (p.fish) { fishTick(p, dt, K, mx, my); return; }
  if (p.tf || p.gi) { updateGiant(p, dt, K, mx, my); return; } if (p.rd) { rideTick(p, dt, K, mx, my); return; }
  if (p.s.tr.crowd && (p.crT = (p.crT || 0) - dt) <= 0) { p.crT = 0.25; p.crowd = 0; eachNear(p.x, p.y - 14, 180, () => { p.crowd++; }); }
  p.focT = (p.focT || 0) + dt; p.mx = mx; p.my = my; { const f = Math.min(1, dt * 3.5), x = p.gx || 0, y = p.gy || 0; p.gx = x + ((mx || 0) - x) * f; p.gy = y + ((my || 0) - y) * f; } // gx、gy:最近往哪邊走(怪物用來包抄)
  if (mx) p.face = mx > 0 ? 1 : -1;
  const spd = 212 * (1 + (p.s.mspd + p.tv.s + (p.hrT > 0 ? 12 * (p.s.tr.hitrun || 0) : 0)) / 100) * (p.fast > 0 ? 1.45 : 1) * (p.slow > 0 ? 0.55 : 1) * (G.scene === 'run' ? calmSpd() : 1) * (p.car ? 0.84 : 1) * (p.rl.tiny ? 1.2 : 1); const moving = mx || my;
  if (p.air > 0) { p.air -= dt; moveEnt(p, p.avx * dt, p.avy * dt, p.r, 1); if (p.air <= 0 && p.thr) mateLand(p); else if (p.air <= 0) { ringFx(p.x, p.y, 90, '#fff'); eachNear(p.x, p.y, 90, e => { hitEnemy(e, p.s.atk * 2, p, { a: angTo(p, e), kb: 300, np: 1 }); }); sfx('crate'); if (G.scene !== 'run') hitProps(p.x, p.y, 40, p); } }
  else if (p.dashT > 0) { p.dashT -= dt; if (p.dashT <= 0 && p.s.sp.has('burst')) { pfx('slam', p.x, p.y); ringFx(p.x, p.y, 110, '#ffe0a0', 0.3, 6); eachNear(p.x, p.y - 14, 110, e => { hitEnemy(e, p.s.atk * 2, p, { np: 1, a: angTo(p, e), kb: 420 }); }); } moveEnt(p, p.dx * 660 * dt, p.dy * 660 * dt, p.r); if (Q.glow || chance(0.5)) p.tr.push({ x: p.x, y: p.y, t: 0.22 }); if (p.s.dashd) eachNear(p.x, p.y - 14, 30, e => { if (!hitGap(e, 'dashH', p, 0.22)) { hitEnemy(e, p.s.atk * (1.5 + p.s.dashd), p, { a: Math.atan2(p.dy, p.dx), kb: 420, np: 1 }); } }); hitProps(p.x, p.y - 10, 8, p); }
  else { if (moving) { moveEnt(p, mx * spd * dt, my * spd * dt, p.r); p.walk += dt * spd / 21; } else p.walk = 0; }
  p.tr = p.tr.filter(o => (o.t -= dt) > 0);
  if ((anyPressed(K.dash) || p.botDash) && p.dashCd <= 0 && p.air <= 0 && !(p.rootT > G.t)) { const l = Math.hypot(mx, my); p.dx = l ? mx / l : p.face; p.dy = l ? my / l : 0; p.dashT = 0.2; p.dashB = 2.2; p.dashId = Math.random(); if (p.s.sp.has('mine') && G.run) { const x = p.x, y = p.y; lob(x, y - 20, x, y, 0.45, 'bomb', () => explode(x, y, 105, p.s.atk * 3, p), 40, 0.7); } p.dashCd = 1.5 * (p.fast > 0 ? 0.5 : 1) * (1 - 0.15 * p.s.dashd) * (p.s.sp.has('swift') ? 0.65 : 1) * (1 - p.s.dcd / 100); rlDash(p); dgStart(p); p.inv = Math.max(p.inv, 0.28); sfx('dash'); burst(p.x, p.y, 7, ['#fff', '#d5dae3'], 120, 8, 0.35); }
  if (p.s.regen) p.hp = Math.min(p.s.hp, p.hp + p.s.regen * dt); if (p.lsP > 0) { const h = Math.min(p.lsP, p.s.hp * 0.05 * dt); p.lsP -= h; p.hp = Math.min(p.s.hp, p.hp + h); }
  // 互動:找最近的東西
  p.near = null; let bd = 1e9;
  for (const o of G.props) if (o.use && !(o.can && !o.can(o, p))) { const d = Math.hypot(o.x - p.x, o.y - p.y) - o.r; if (d < 34 && d < bd) { bd = d; p.near = o; } }
  p.dzE = null; if (G.scene === 'run') { let b = 250; for (const e of G.en) if (e.dz > 0 && !e.net && !e.dead) { const d = dist(p, e); if (d < b) { b = d; p.dzE = e; } } if (p.dzE) p.near = null; }
  p.nearItem = null; if (G.scene === 'run' && !p.dzE) for (const q of G.picks) if (q.k === 'item' && !q.gone && q.t > 0.4) { const d = Math.hypot(q.x - p.x, q.y - p.y) - 12; if (d < 40 && d < bd) { bd = d; p.nearItem = q; p.near = null; } }
  const fh = G.run && G.run.def && fortHand(p, K); if (fh) { /* 守城:在蓋東西 */ } else if ((anyPressed(K.act) || p.botAct) && p.mt !== 'save') { if (p.dzE) petThrow(p, p.dzE); else if (p.nearItem) equipPick(p, p.nearItem); else if (p.near) p.near.use(p, p.near); }
  if (G.scene === 'run') { if (p.ult > 0) p.ult -= dt; if (p.botUlt) castUlt(p); }
  if (p.gone || p.rd) return; /* 剛騎上坐騎的那一格不能再放大招 */ if (G.scene === 'run') castInput(p, K, dt, fh); attack(p, dt, K); if (G.scene === 'run') updateSkills(p, dt);
}
function reviveTick(p, dt) { if (p.out) return; let on = false; for (const q of G.players) if (q !== p && !q.down && dist(p, q) < (q.gi ? 130 : 70) && (anyKey(keyMap(q).act) || q.botAct)) { on = true; p.rev += dt / 2; q.rvT = 0.15; } if (!on) p.rev = Math.max(0, p.rev - dt * 0.4); if (p.rev >= 1) reviveP(p, 0.5); }
function reviveP(p, f) { startRevive(p, f, 1); }

// ---------- 武器攻擊 ----------
const MLR = { swing: 1, spin: 1, thrust: 1, claw3: 1, lbite: 1 };
function seeFoe(x, y, r, S) { // 房間裡有牆的時候,先打看得到的;都看不到才打最近的
  const t = nearestEnemy(x, y, r, S); if (!t || !navOn || sight(x, y + 10, t.x, t.y - 6)) return t; const skip = S ? S.concat(t) : [t];
  for (let i = 0; i < 9; i++) { const e = nearestEnemy(x, y, r, skip); if (!e) break; if (sight(x, y + 10, e.x, e.y - 6)) return e; skip.push(e); } return t;
}
function attack(p, dt, K) {
  const man = manAtk(), ms = man && mouse.down && !G.ui && G.players.length === 1, on = !man || ms || p.botAtk || anyKey(K.atk);
  p.cd -= dt; const W = p.W, am = areaMul(p), melee = W.k === '近戰', R = W.r * am + (melee ? 24 : 0);
  let t = G.en.length ? seeFoe(p.x, p.y - 20, Math.max(R, 60, W.also ? W.also.r * 0.8 : 0)) : null; let tx = t && t.x, ty = t && t.y - t.h * 0.4;
  if (!t) { let bd = pw(Math.min(G.scene === 'base' ? 200 : 120, W.r * am * (W.pat === 'nova' ? 0.7 : 1) + 14), 2); for (const o of G.props) if (o.brk && o.k !== 'barrel' || o.k === 'dummy') { const q = pw(o.x - p.x, 2) + pw(o.y + 4 - p.y, 2); if (q < bd) { bd = q; t = o; tx = o.x; ty = o.y - 22; } } }
  p.aimT = t && t.hp !== undefined && !t.brk && !t.lab ? t : null;
  if (t) { p.aim = Math.atan2(ty - (p.y - 22), tx - p.x); if (!p.mx || p.aimT) p.face = Math.cos(p.aim) >= 0 ? 1 : -1; } else { const a = p.mx || p.my ? Math.atan2(p.my, p.mx) : p.face > 0 ? 0 : Math.PI; p.aim += angDiff(p.aim, a) * Math.min(1, dt * 10); }
  // 手動:往滑鼠指的地方打(丟東西的就落在那裡)
  if (man && on && (ms || !t)) { const m = mouseW(); if (ms) { p.aim = Math.atan2(m.y - (p.y - 22), m.x - p.x); p.face = Math.cos(p.aim) >= 0 ? 1 : -1; } const f = ms ? clamp(Math.hypot(m.x - p.x, m.y - p.y + 22), 30, Math.max(60, R)) : Math.max(60, Math.min(R, 200)); t = p; tx = p.x + Math.cos(p.aim) * f; ty = p.y - 22 + Math.sin(p.aim) * f; }
  if (p.gun > 0) { p.gt = (p.gt || 0) - dt; const g = ms || p.aimT || !on ? null : seeFoe(p.x, p.y - 20, 560); if (g) { p.aim = Math.atan2(g.y - g.h * 0.4 - p.y + 22, g.x - p.x); p.face = g.x < p.x ? -1 : 1; } /* 子彈飛得遠:近戰的角色也能打遠處的敵人 */ if ((t || g) && on && p.gt <= 0) { p.gt = 0.06; const a = p.aim + rand(-0.12, 0.12); shoot(p, p.x, p.y - 22, a, 950, { d: p.s.atk * 0.8, sp: 'bullet', r: 7, life: 0.7, pierce: 1 }); sfx('shoot'); } }
  p.cd2 = (p.cd2 == null ? 0.8 : p.cd2) - dt;
  if (p.cd > 0 || !t || !on || p.air > 0 || p.aimT && !ms && MLR[W.pat] && melee && Math.hypot(t.x - p.x, t.y - t.h * 0.35 - p.y + 22) > Math.max(W.r, W.also ? W.also.r : 0) * am + t.r - 2) return; // 近戰:真的打得到才揮,不對空揮
  p.cd = Math.max(p.cd, -dt) + W.cd / (1 + (p.s.aspd + treeAspd(p)) / 100); const mul = (man ? 1.2 : 1) * (1 + p.s.basic / 100), hot = p.aimT || man; if (hot) rlAtk(p, W, tx, ty, mul); fire(p, W, p, tx, ty, mul * (hot ? atk48(p) * treeAtk(p, tx, ty) : 1)); if (p.W2 && p.cd2 <= 0) gearHit(p, tx, ty, man); if (p.s.dbl && hot && chance(p.s.dbl / 100)) later(0.09, () => { if (!p.down) fire(p, W, p, tx, ty, mul); }); // 手動普攻傷害多 20%
}
function shoot(p, x, y, a, spd, o) { const H = SHD[o.sp]; if (H) o = Object.assign({}, H, o); if (UC) o.ut = UC; if (OWNA) o.ow = OWNA; o.sx = SCX; if (G.shots.length < 320) { const b = Object.assign({ p, x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, a, rot: a, r: 9, life: 1, L0: o.life || 1, pierce: 0, bounce: 0, hit: [], sc: 1, spin: 0, kb: 90 }, o); rlShoot(p, b); G.shots.push(b); } }
function fire(p, W, o, tx, ty, mul) { if (W.also && !(W.also.ev && (p.evN = (p.evN || 0) + 1) % W.also.ev)) fire(p, W.also, o, tx, ty, mul); const w = OWNA; OWNA = o === p || o === p.side ? W.gg ? W : 1 : 0; inSnd(W.sk || null, () => fire1(p, W, o, tx, ty, mul)); OWNA = w; } // o:攻擊發出的位置(玩家、分身或夥伴)
function fire1(p, W, o, tx, ty, mul) {
  const s = p.s, x = o.x, y = o.y - 22, a = Math.atan2(ty - y, tx - x), am = areaMul(p), d = s.atk * W.d * mul, M = s.multi; o.swT = o.swD = Math.min(0.2, W.cd * 0.6); o.swA = a; o.swS = -(o.swS || 1); o.swH = 2.6; const sl = HUE[p.h] || W.sl;
  const pr = { stun: W.stun, kb: W.kb };
  if (W.pat === 'swing' || W.pat === 'spin') {
    const r = W.r * am, arc = W.pat === 'spin' ? TAU : Math.min(TAU, W.arc * (1 + M * 0.3)), D = d * (1 + M * 0.15); o.swH = Math.max(1.6, arc); o.swT = o.swD = clamp(W.cd * 0.75, 0.16, 0.26); slashFx({ x, y, a, r, arc, T: o.swT, s: o.swS, c: sl, o, m: W.fx === 'claw' ? 1 : 0 });
    eachNear(x, y, r, e => { const q = Math.atan2(e.y - e.h * 0.35 - y, e.x - x); if (arc >= TAU || Math.abs(angDiff(a, q)) < arc / 2 + 0.25 || Math.hypot(e.x - x, e.y - y) < e.r + 16) { hitEnemy(e, D, p, { a: q, kb: W.kb, stun: W.stun, el: W.el }); if (W.hl) heal(p, p.s.hp * W.hl, 1); } }); hitProps(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.5, p);
    for (const b of G.es) if (Math.hypot(b.x - x, b.y - y) < r && Math.abs(angDiff(a, Math.atan2(b.y - y, b.x - x))) < arc / 2 && !b.big) { b.life = 0; burst(b.x, b.y, 3, '#fff', 120, 4, 0.2); }
    sfx('swing'); if (W.aft) AFT[W.aft](x, y, a, r);
  } else if (W.pat === 'thrust') {
    const L = W.r * am, w = W.w * am * (1 + M * 0.3); fxAdd(W.wh ? { k: 'whip', x, y, a, r: L, s: o.swS, T: 0.24 } : { k: 'thrust', x, y, a, r: L, w, T: clamp(W.cd * 0.7, 0.14, 0.22), c: sl }); const c = Math.cos(a), q = Math.sin(a); eachNear(x + c * L / 2, y + q * L / 2, L / 2 + 20, e => { const dx = e.x - x, dy = e.y - e.h * 0.35 - y, u = dx * c + dy * q, v = Math.abs(-dx * q + dy * c); if (u > -10 && u < L + e.r && v < w / 2 + e.r) hitEnemy(e, d * (1 + M * 0.15), p, { a, kb: W.kb, stun: W.stun, el: W.el }); }); for (let i = 40; i < L + 40; i += 40) hitProps(x + c * Math.min(i, L), y + q * Math.min(i, L), 14, p); sfx('swing'); if (W.aft) AFT[W.aft](x, y, a, L);
  } else if (W.pat === 'slam') {
    const r = W.r * am * (1 + M * 0.12), cx = x + Math.cos(a) * 50, cy = o.y + Math.sin(a) * 42; o.swT = o.swD = 0.24; slashFx({ x, y, a, r: Math.min(r, 96 * am), arc: 2.6, T: 0.24, s: o.swS, c: sl, o }); later(0.1, () => { pfx('slam', cx, cy); ringFx(cx, cy, r, '#ffe0a0', 0.3, 6); burst(cx, cy, 12, W.aft === 'mochi' ? ['#fff', '#ffd8e6'] : ['#c8b090', '#8a7a68'], 260, 9, 0.4); eachNear(cx, cy, r, e => { hitEnemy(e, d, p, { a: Math.atan2(e.y - cy, e.x - cx), kb: W.kb, stun: W.stun, el: W.el }); }); hitProps(cx, cy, r * 0.8, p); sfx('boom'); if (W.aft) AFT[W.aft](cx, cy, a, r, p); });
  } else if (W.pat === 'shot' || W.pat === 'boom') {
    const n = (W.n2 || 1) + M, D = Math.max(70, Math.hypot(tx - x, ty - y)), bm = W.pat === 'boom', bf = W.bounce && !W.pierce; let sp = Math.max(W.sp || 0, 0.16); let sh = 0; if (!bm && !W.home && !W.ring) [sp, sh] = fanO(p, n, W, sp, W.sz || 9, D); const ba = 0.42 * (1 + s.rng / 100) * (W.gg && W.gg.far ? 1.2 : 1); sfx(W.splash ? 'fire' : 'shoot'); // ba:迴旋鏢飛多久才回頭(射程越大飛越遠)。bf:靠彈跳打人的球,穿透就當成多彈一次
    for (let i = 0; i < n; i++) { const q = a + (W.ring ? i * TAU / n : n > 1 ? (i - (n - 1) / 2 + sh) * Math.min(sp, 2.6 / n) : 0) + (W.sp && !W.n2 ? rand(-W.sp, W.sp) : 0); shoot(p, x + Math.cos(q) * 20, y + Math.sin(q) * 14, q, W.spd, { d, sp: W.spr, r: (W.sz || 9) * Math.sqrt(am), sc: (W.sc || 1) * Math.sqrt(am), spin: W.spin || 0, life: W.r * 1.25 / W.spd * (W.drag ? 1.7 : 1), pierce: bf ? 0 : (W.pierce || 0) + s.pierce, bounce: (W.bounce || 0) + (s.ric || 0) + (bf ? s.pierce : 0), kb: W.kb || 90, stun: W.stun, splash: W.splash ? W.splash * am : 0, gx: W.gx, home: W.home, boom: bm, ba, cv: bm && n > 1 && !W.ring ? curveB(q - a, W.spd, D, ba) : 0, ct: Math.abs(q - a) * 2, o, drag: W.drag, wave: W.wave, up: W.upright || W.up, el: W.el, hl: W.hl, main: 1 }); }
  } else if (W.pat === 'lob') {
    for (let i = 0; i < M + (W.n2 || 1); i++) { const ex = tx + (i ? rand(-90, 90) : 0), ey = ty + 16 + (i ? rand(-90, 90) : 0), r = W.splash * am; lob(x, y, ex, ey, 0.5, W.spr, () => { if (W.pool === 'net') netFall(ex, ey, r, d, p); else if (W.pool === 'acid') acidBurst(ex, ey, r, d, p, 1); else if (W.pool === 'paint') paintAt(ex, ey, r, d * 0.2, d * 0.8, p, pick(PAINT), 1); else if (W.pool === 'poison') { zone({ x: ex, y: ey, r, T: 3.2, k: 'poison', d: d * 0.55, p }); eachNear(ex, ey, r, e => { hitEnemy(e, d, p, { el: 'poison' }); }); gooFx(ex, ey, r / 118); sfx('crate'); } else if (W.pool === 'thorn') thornAt(ex, ey, r, d, p); else if (W.pool === 'snow') snowAt(ex, ey, r, d, p); else if (W.pool === 'hole') zone({ x: ex, y: ey, r: 150 * am, T: 2.0, k: 'hole', d: d * 0.75, p }); else explode(ex, ey, r, d, p, { kb: W.kb, fx: W.gx }); if (W.pool) hitProps(ex, ey, r * 0.7, p); }, 110, W.spr === 'bomb' ? 0.8 : 1); }
  } else if (W.pat === 'chain') { const u = x + Math.cos(a) * 30, v = y + Math.sin(a) * 30, q = !nearestEnemy(u, v, W.r * am) && nearProp(x, y, Math.min(200, W.r * am), a); if (q) { fxAdd({ k: 'zap', x: u, y: v, P: [u, v, q.x, q.y - 20], C: ZHUE[p.h], T: 0.26 }); sfx('zap', x); hitProps(q.x, q.y - 18, 8, p); } else chainZap(u, v, p, d, W.n2 + M * 2, [], W.r * am, ZHUE[p.h], 1); } // 沒有怪的時候劈箱子和假人
  else if (W.pat === 'peel') { for (let i = 0; i <= M; i++) { const ex = tx + rand(-26, 26) * (i + 1), ey = ty + 16 + rand(-20, 20) * (i + 1); lob(x, y, ex, ey, 0.35, 'banana', () => peel(ex, ey, d, p), 60, 0.8); } }
  else if (W.pat === 'meteor') { for (let i = 0; i <= M; i++) meteor(tx + (i ? rand(-110, 110) : 0), ty + 16 + (i ? rand(-110, 110) : 0), W.splash * am, d, p); }
  else if (W.pat === 'beam') { const n = M + (W.n2 || 1), [sp, sh] = fanO(p, n, W, 0.22, W.w * am / 2, Math.hypot(tx - x, ty - y)); for (let i = 0; i < n; i++) beam(p, x, y, a + (i - (n - 1) / 2 + sh) * sp, W.r * 1.2, W.w * am, d, W.own && W.c || hueC(p) || W.c || '#ff3d6e', W.el); sfx('zap'); }
  else fireOwn(p, W, o, x, y, a, tx, ty, d, M, am);
}
function beam(p, x, y, a, L, w, d, c, el) { const cs = Math.cos(a), sn = Math.sin(a); let q = 20; while (q < L && !solidPx(x + cs * q, y + sn * q)) q += 20; L = q; fxAdd({ k: 'beam', x, y, a, r: L, w, c, T: 0.22 }); for (const e of G.en) { if (e.dead || e.under) continue; const dx = e.x - x, dy = e.y - e.h * 0.35 - y, u = dx * cs + dy * sn; if (u > 0 && u < L + e.r && Math.abs(-dx * sn + dy * cs) < w / 2 + e.r) hitEnemy(e, d, p, { a, kb: 60, el }); } for (let i = 40; i < L; i += 60) hitProps(x + cs * i, y + sn * i, 12, p); }
function meteor(x, y, r, d, p) { tele({ s: 'circle', x, y, r, T: 0.55, own: 1, c: '#ffb53d' }); G.lobs.push({ sx: SCX, x: x + 280, y: y - 720, x0: x + 280, y0: y - 720, x1: x, y1: y, t: 0, T: 0.55, sp: 'rockb', h: 0, sc: 1.4, z: 0, fn: ownF(() => explode(x, y, r, d, p, { el: 'fire', kb: 240 })) }); }
const peel = (x, y, d, p) => zone({ x, y, r: 24, T: 9, k: 'peel', d, p });
function updateShots(dt) {
  for (const b of G.shots) {
    if (NET) netCx(b.p.i); SCX = b.sx || null; OWNA = b.ow || 0; b.life -= dt; if (b.tk) b.tk(b, dt); if (b.boom) { b.age = (b.age || 0) + dt; const o = b.o; if (b.cv && b.ct > 0 && !b.ret) { const w = Math.min(b.ct, Math.abs(b.cv) * dt) * Math.sign(b.cv), cs = Math.cos(w), sn = Math.sin(w), vx = b.vx; b.vx = vx * cs - b.vy * sn; b.vy = vx * sn + b.vy * cs; b.ct -= Math.abs(w); } if (b.age > (b.ba || 0.42) && !b.ret) { b.ret = 1; b.hit = []; b.life = 2; } if (b.ret) { b.rs = (b.rs || 0) + dt; const v = Math.hypot(b.vx, b.vy) || 1, q = Math.min(1, dt * 10) * (620 / v - 1) + 1; b.vx *= q; b.vy *= q; steer(b, Math.atan2(o.y - 22 - b.y, o.x - b.x), 10 + b.rs * 34, dt); if (Math.hypot(o.x - b.x, o.y - 22 - b.y) < 22) b.life = 0; } }
    if (b.re && (b.rt = (b.rt || b.re) - dt) <= 0) { b.rt = b.re; b.hit = []; } if (b.ink && c60(0.6)) part(b.x + rand(-20, 20), b.y + rand(-14, 14), 0, 0, 0.45, 13, pick(['#26233a', '#4a4570', '#8fd0ff'])); if (b.home) { if (!(b.ht > 0)) { b.ht = 0.12; b.tg = seeFoe(b.x, b.y, b.hr || 330, b.hit) || b.main && !b.p.aimT && nearProp(b.x, b.y, 170); } b.ht -= dt; if (b.tg && !b.tg.dead && !b.tg.gone) { const a = steer(b, Math.atan2(b.tg.y - b.tg.h * 0.4 - b.y, b.tg.x - b.x), b.home * 1.15, dt); if (!b.spin) b.rot = a; } }
    if (b.drag) { b.vx *= 1 - b.drag * dt; b.vy *= 1 - b.drag * dt; }
    let mx = b.vx * dt, my = b.vy * dt; if (b.wave) { const w = Math.cos(b.life * 18) * 160 * dt; mx += -Math.sin(b.a) * w; my += Math.cos(b.a) * w; }
    b.x += mx; b.y += my; trk(b); if (b.spin) b.rot += b.spin * dt;
    if (solidPx(b.x, b.y + 12) && !b.boom) { if (b.wb > 0) rlWall(b, mx, my); else if (b.bounce > 0) { b.bounce--; b.x -= mx; b.y -= my; if (solidPx(b.x + mx, b.y + 12)) b.vx *= -1; else b.vy *= -1; sfx('bounce', b.x); } else { if (b.splash) splash(b); b.life = 0; burst(b.x, b.y, 3, '#fff', 100, 4, 0.2); continue; } }
    if (b.life <= 0) { if (b.splash) splash(b); continue; }
    if (b.sp === 'fireball' && c60(0.7)) part(b.x, b.y, rand(-20, 20), rand(-20, 20), 0.3, 9, pick(['#ff8a2a', '#ffe14d']));
    let done = false; eachNear(b.x, b.y, b.r + (b.ret ? 16 : b.home ? 2 : 0), e => {
      if (b.hit.includes(e)) return; b.hit.push(e); hitEnemy(e, b.d, b.p, { a: Math.atan2(b.vy, b.vx), kb: b.kb, np: !b.main, el: b.el, stun: b.stun, lk: b.lk }); if (b.on) b.on(e, b); if (b.main && pas(b.p, 'split') && !b.boom && chance(pas(b.p, 'split') * 0.25)) splitShot(b, e); if (b.hl) heal(b.p, b.p.s.hp * b.hl, 1);
      if (b.splash) { const r = b.splash, sn = b.sn || 0; splash(b); if (b.main && sn < (b.sb || 0) + (b.p.s.ric || 0)) { b.sn = sn + 1; b.splash = r; b.d *= 0.7; if (b.d0) b.d0 *= 0.7; rebound(b); return true; } done = true; return true; } // 會炸的子彈:炸完還能彈,就去炸下一個(每彈一次弱一點)
      if (b.boom) return; if (b.pierce > 0) { b.pierce--; return; }
      if (b.bounce > 0) { b.bounce--; rebound(b); return true; }
      done = true; return true;
    });
    if (done) { b.life = 0; continue; }
    for (const o of G.props) if (propHit(o) && propIn(o, b.x, b.y, b.r)) { hitProps(b.x, b.y, b.r, b.p); if (!b.boom && b.pierce < 5) { if (b.splash) splash(b); b.life = 0; } break; }
  }
  if (NET) netCx(0); SCX = null; OWNA = 0; G.shots = G.shots.filter(b => b.life > 0 || tailEnd(b));
  const sb = G.es.length ? (1 - 0.12 * Math.max(...G.players.map(p => pas(p, 'slowb')))) * treeSlow() * foeSlow() : 1;
  for (const b of G.es) {
    b.life -= dt * sb; if (b.up) { b.up(b, dt * sb); if (b.life <= 0) continue; } if (b.hom) { const q = nearestPlayer(b.x, b.y); if (q) { const v = Math.hypot(b.vx, b.vy), c = Math.atan2(b.vy, b.vx), a = c + clamp(angDiff(c, Math.atan2(q.y - 22 - b.y, q.x - b.x)), -b.hom * dt * sb, b.hom * dt * sb); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; } } b.x += b.vx * dt * sb; b.y += b.vy * dt * sb; if (b.spin) b.rot += b.spin * dt; if (solidPx(b.x, b.y + 10)) { if (b.bn > 0) { b.bn--; const mx = b.vx * dt, my = b.vy * dt; b.x -= mx; b.y -= my; if (solidPx(b.x + mx * 2, b.y + 10)) b.vx *= -1; else b.vy *= -1; if (b.rf) b.rot = Math.atan2(b.vy, b.vx); sfx('bounce', b.x); continue; } b.life = 0; burst(b.x, b.y, 4, '#fff', 120, 5, 0.25); continue; }
    for (const p of G.players) if (!p.down && p.air <= 0 && Math.hypot(p.x - b.x, p.y - 22 - b.y) < b.r + (p.gi ? 55 : p.rl.tiny ? 6 : p.rl.mush ? 17 : 13)) { if (p.dashT > 0) { dodged(p); if (b.life <= 0) break; continue; } if (treeBounce(p, b)) break; if (b.sp === 'webb') { p.slow = 2.2 * (1 - tLv(p, 'slowr') * 0.15); num(p.x, p.y - 90, '被黏住了!', '#f0eeff', 0); } hurt(p, b.d, '飛行物'); if (!b.big) { b.life = 0; break; } }
  }
  G.es = G.es.filter(b => b.life > 0);
  for (const l of G.lobs) { l.t += dt; const k = Math.min(1, l.t / l.T), q = isDrop(l) ? pw(k, 1.35) : k; l.x = lerp(l.x0, l.x1, q); l.y = lerp(l.y0, l.y1, q); l.z = Math.sin(k * Math.PI) * l.h; if (k >= 1) { l.done = 1; SCX = l.sx || null; if (l.ut) inUlt(l.ut, l.fn); else l.fn(); SCX = null; } } G.lobs = G.lobs.filter(l => !l.done);
}
// 一次好幾發怎麼散開,回傳 [每發差幾度, 整排移半格]。雙數發:敵人遠就收窄一點,才不會剛好從兩邊飛過去;加了一發變成單數:輪流往左右移半格,打中的才不會比少一發的時候少
function fanO(p, n, W, sp, sz, D) { const b = W.n0 || W.n2 || 1, sh = n % 2 && n > b ? (p.fnN = -(p.fnN || 0.5)) : 0; if (n > b && b > 2) sp *= b / n; /* 多出來的擠在原本的寬度裡 */ return [n % 2 && !sh ? sp : Math.min(sp, 2 * (sz + 8) / Math.max(70, D)), sh]; }
const curveB = (o, v, D, ba = 0.42) => -2 * Math.sin(o) * v / clamp(D, 130, v * ba * 0.95); // 一次丟好幾個迴旋鏢:往兩邊繞弧線,在目標那裡交會
function rebound(b) { const n = nearestEnemy(b.x, b.y, 260, b.hit), v = Math.hypot(b.vx, b.vy), a = n ? Math.atan2(n.y - n.h * 0.4 - b.y, n.x - b.x) : rand(0, TAU); b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v; b.life += 0.3; if (b.hit.length > 6) b.hit.shift(); sfx('bounce', b.x); } // 彈去打下一個
function splash(b) { const r = b.splash; b.splash = 0; const c = b.sp === 'snowball' ? ['#fff', '#b0ecff'] : b.sp === 'tomato' ? ['#e8323e', '#ff7a7a'] : b.sp === 'scoop' ? ['#ffa8d0', '#fff4d8', '#fff'] : b.sp === 'foamb' ? ['#a8d8f0', '#e4f6ff', '#fff'] : SPLC[b.sp] || null; const pc = SPOP[b.sp], gx = b.gx || SPBLAST[b.sp]; if (gx) blast(gx, b.x, b.y, r); else if (pc) { if (pc === 'crown') { crown(b.x, b.y + 16, r * 0.82, 0.5); shok(b.x, b.y + 6, r * 1.1, ['#2f8fe0', '#c4f0ff', '#fff'], 0.28, 12); } else popX(b.x, b.y, r * 1.12, pc, 1); sfx('splat', b.x); } else if (c) { burst(b.x, b.y, 12, c, 240, 8, 0.35); splatFx(b.x, b.y, rand(0, TAU), r * 0.92, TAU, { snowball: 'snow', globeb: 'snow', foamb: 'foam' }[b.sp] || (FLU[b.sp] ? b.sp : 'snow'), { T: 0.38 }); if (!SHD[b.sp] || !SHD[b.sp].nd) ringFx(b.x, b.y, r, c[1], 0.2, 5); sfx(b.sp === 'snowball' || b.sp === 'scoop' || b.sp === 'globeb' ? 'snowp' : 'splat', b.x); } else { boomFx(b.x, b.y, r); sfx('b_bomb'); } eachNear(b.x, b.y, r, e => { if (!b.hit.includes(e)) hitEnemy(e, b.d * 0.7, b.p, { a: Math.atan2(e.y - b.y, e.x - b.x), kb: b.kb, np: 1, el: b.el }); }); hitProps(b.x, b.y, r * 0.8, b.p); }
const rec60 = z => z.t * 60 - (z.hn || 0) > 0.5 ? z.hn = (z.hn || 0) + 1 : 0; // 每秒最多記 60 個點:更新快的螢幕,尾巴才不會變短
const inPool = (z, p) => Math.hypot(p.x - z.x, (p.y - z.y) / (z.k === 'web' ? 0.72 : 0.8)) < z.r * 0.95 * Math.min(1, z.t * 5, (z.T - z.t) * 2 + 0.1) + (p.gi ? 40 : 0); // 地上的毒液、火:跟畫出來的一樣扁,快消失時一起變小
function updateZones(dt) {
  for (const z of G.zones) {
    if (z.cut) continue; if (NET) netCx(z.cx); SCX = z.sx || null; z.t += dt; z.tick -= dt; const hit = z.tick <= 0; if (hit) z.tick = z.iv || 0.4; if (z.vis) { if (z.up) vfx(() => z.up(z, hit, dt)); continue; } if (z.up) { if (z.ut) inUlt(z.ut, () => z.up(z, hit, dt)); else z.up(z, hit, dt); continue; }
    if (z.foe) { if (hit) for (const p of G.players) if (!p.down && p.air <= 0 && !rdFly(p) && inPool(z, p)) { hurt(p, z.d, z.k === 'ink' ? '墨汁' : z.k === 'fire' ? '火焰' : '毒液', 2); if (z.k === 'web' || z.k === 'ink') p.slow = 0.8 * (1 - tLv(p, 'slowr') * 0.15); } if (z.k === 'fire' && c60(0.3)) part(z.x + rand(-z.r, z.r) * 0.7, z.y + rand(-z.r, z.r) * 0.5, 0, -90, 0.5, 9, pick(['#ff8a2a', '#ffe14d'])); continue; }
    if (z.k === 'peel') { eachNear(z.x, z.y - 8, z.r, e => { if (e.fly && !e.boss) return; z.T = 0; if (!e.boss) { e.stunT = 1.1; e.slip = 1.1; } hitEnemy(e, z.d, z.p, { np: 1, a: rand(0, TAU), kb: 200 }); sfx('slip'); return true; }); continue; }
    if (z.k === 'hole') { if (z.act && z.t > z.act) continue; eachNear(z.x, z.y - 10, z.r, e => { if (e.boss || e.still) return; const a = Math.atan2(z.y - e.y, z.x - e.x), f = (e.heavy ? 130 : 300) * dt; if (dist(e, z) > 14) { e.x += Math.cos(a) * f; e.y += Math.sin(a) * f; } }); if (c60(0.5)) { const a = rand(0, TAU); part(z.x + Math.cos(a) * z.r * 0.8, z.y + Math.sin(a) * z.r * 0.8, -Math.cos(a) * 260, -Math.sin(a) * 260, 0.4, 6, z.wat ? '#e8faff' : '#c99aff'); } }
    if (z.k === 'torn') { const nx = z.x + z.vx * dt, ny = z.y + z.vy * dt; if (solidPx(nx, z.y)) z.vx *= -1; else z.x = nx; if (solidPx(z.x, ny)) z.vy *= -1; else z.y = ny; eachNear(z.x, z.y - 10, z.r * 1.5, e => { if (e.boss || e.still) return; const a = Math.atan2(z.y - e.y, z.x - e.x) + 0.5, f = (e.heavy ? 110 : 270) * dt; if (dist(e, z) > 16) { e.x += Math.cos(a) * f; e.y += Math.sin(a) * f; } }); }
    if (z.k === 'fire' && c60(0.35)) part(z.x + rand(-z.r, z.r) * 0.6, z.y + rand(-z.r, z.r) * 0.4, 0, -80, 0.45, 8, pick(['#ff8a2a', '#ffe14d'])); if (z.k === 'poison' && c60(0.15)) part(z.x + rand(-z.r, z.r) * 0.6, z.y + rand(-z.r, z.r) * 0.4, 0, -40, 0.7, 7, '#b8ff8a');
    if (hit) eachNear(z.x, z.y - 8, z.r, e => { if (z.k === 'paint') e.slowT = 1; hitEnemy(e, z.d * 0.4, z.p, { np: 1, el: z.k === 'fire' || z.k === 'poison' ? z.k : '', nc: 1 }); });
  }
  SCX = null; G.zones = G.zones.filter(z => z.t < z.T && !z.cut);
  if (NET) netCx(0); for (const o of G.tele) { if (o.by && o.by.dead) { o.done = 1; continue; } o.t += o.own ? dt : dt * foeSlow(); if (o.follow) { o.x = o.follow.x; o.y = o.follow.y; } if (o.t >= o.T) { o.done = 1; if (!o.own) { if (o.d) for (const p of G.players) if (!p.down && p.air <= 0 && (inTele(o, p) ? (hurt(p, o.d, o.src || '重擊'), 1) : dgTele(o, p))); if (o.fn) inSnd(o.sx, () => o.fn(o)); } } } G.tele = G.tele.filter(o => !o.done);
}

// ---------- 升級技能 ----------
const aimA = (p, e) => Math.atan2(e.y - (e.h || 0) * 0.35 - p.y + 22, e.x - p.x); // 從手的高度瞄準身體中間
function updateSkills(p, dt) {
  const am = areaMul(p), cy = p.y - 22; let man = false; const near = (r, P) => P || seeFoe(p.x, cy, r) || (man ? { x: p.x + Math.cos(p.aim) * 200, y: p.y + Math.sin(p.aim) * 200, h: 0 } : null), T = (k, cd) => { if (man && CAST[k].n) { if (!(p.vol[k] > 0) || (p.tm[k] -= dt) > 0) return false; p.vol[k]--; p.tm[k] = CAST[k].iv; return true; } p.tm[k] = (p.tm[k] || 0.6) - dt; if (p.tm[k] <= 0) { p.tm[k] = cd / (1 + p.s.aspd / 250) * (1 - p.s.cdr / 150); if (cd >= 1.3 && k[0] !== '_') onCast(p, cd / 9); if (pas(p, 'skx') && k[0] !== '_' && cd >= 1.3 && chance(pas(p, 'skx') * 0.1)) p.tm[k] = 0.35; if (k[0] !== '_') p.tm[k] = rlCast(p, k, p.tm[k], cd) * (p.only ? 0.4 : 1); return true; } return false; };
  const tgt = (r = 460, P) => { if (P) { const l = foeL(e => Math.hypot(e.x - P.x, e.y - P.y) < 130); return l.length && chance(0.7) ? pick(l) : { x: P.x + rand(-70, 70), y: P.y + rand(-55, 55), h: 0 }; } const l = foeL(e => dist(e, p) < r); return l.length ? pick(l) : null; };
  p.orb += dt * (p.sk.orbit > 5 ? 4.6 : 3.1);
  for (const k in p.sk) {
    if (onlyNo(p, k)) continue; SCX = 's_' + k; const l = p.sk[k], S = l > 5; man = isMan(p, k); if (man && (CAST[k].n ? !(p.vol[k] > 0) : !(p.on[k] > 0))) continue; const A = p.s.atk * (man && CAST[k].m || 1) * (1 + p.s.skd / 100) * (SUMA.includes(k) ? 1 + p.s.summ / 100 : 1), P = man && p.aimS[k];
    if (k === 'orbit') { const n = S ? 6 : 1 + l, R = 92 * am, gl = p.rl.glass ? 2 : 1; for (let i = 0; i < n; i++) { const a = p.orb + i * TAU / n, x = p.x + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.85; eachNear(x, y, 15, e => { if (!hitGap(e, 'orbT', p, S ? 0.26 : 0.38)) { hitEnemy(e, A * gl * (0.75 + l * 0.17), p, { np: 1, a: angTo(p, e), kb: 170 }); } }); for (const b of G.es) if (!b.big && Math.hypot(b.x - x, b.y - y) < 20) b.life = 0; } }
    else if (k === 'zap') { if (T(k, S ? 1.3 : 2.4)) for (let i = 0; i < l + 1 + (S ? 3 : 0); i++) later(i * 0.07, () => { const e = tgt(460, P); if (e) skyZap(e, p, A * (1.3 + l * 0.25), 52 * am); }); }
    else if (k === 'bomb') { if (T(k, 3)) for (let i = 0; i < Math.ceil(l / 2) + (S ? 1 : 0); i++) { const e = tgt(400, P); if (e) { const x = e.x, y = e.y; lob(p.x, cy, x, y, 0.55, 'bomb', () => explode(x, y, (S ? 150 : 95) * am, A * (1.8 + l * 0.35), p), 130, 0.7); } } }
    else if (k === 'peel') { if (T(k, S ? 1.5 : 2.6)) for (let i = 0, n = S ? 4 : Math.ceil(l / 2); i < n; i++) { const a = rand(0, TAU), x = p.x + Math.cos(a) * 80, y = p.y + Math.sin(a) * 70; if (!solidPx(x, y)) lob(p.x, cy, x, y, 0.3, 'banana', () => peel(x, y, A * (1.5 + l * 0.35), p), 50, 0.8); } }
    else if (k === 'star') { const e = T(k, S ? 1.4 : 2.6) && near(420, P); if (e) { const n = 4 + l * 2, a = aimA(p, e); for (let i = 0; i < n; i++) shoot(p, p.x, cy, a + i * TAU / n, 560, { d: A * (0.7 + l * 0.1), sp: 'shuriken', sc: 0.6, spin: 20, life: 0.75, pierce: S ? 3 : 1 }); sfx('swing'); } }
    else if (k === 'trail') { if ((man || p.mx || p.my) && T(k, 0.24)) zone({ x: p.x, y: p.y, r: (S ? 40 : 27) * am, T: S ? 3 : 2, k: 'fire', d: A * (1 + l * 0.4), p }); }
    else if (k === 'frost') { if (T(k, S ? 3 : 4.6)) { const r = (120 + l * 16) * am; pfx('frost', p.x, p.y, r / 150); ringFx(p.x, p.y - 10, r, '#9ce8ff', 0.45, 10); burst(p.x, cy, 10, ['#9ce8ff', '#fff'], r * 3, 7, 0.45); eachNear(p.x, p.y - 10, r, e => { freeze(e, 0.8 + l * 0.2); hitEnemy(e, A * (0.9 + l * 0.2), p, { np: 1, el: 'ice' }); }); sfx('ice'); } }
    else if (k === 'cloud') { if (T(k, 0.5)) eachNear(p.x, p.y - 10, (80 + l * 14) * am, e => { hitEnemy(e, A * (0.2 + l * 0.06) * (S ? 1.7 : 1), p, { np: 1, el: 'poison', nc: 1 }); }); }
    else if (k === 'boom') { if (T(k, S ? 1.3 : 2.2)) { const e = near(420, P); if (e) for (let i = 0, n = Math.ceil(l / 2) + (S ? 2 : 0); i < n; i++) shoot(p, p.x, cy, angTo(p, e) + (i - (n - 1) / 2) * (S ? TAU / n : 0.4), 560, { d: A * (0.9 + l * 0.15), sp: 'boomerang', r: 18, spin: 16, boom: 1, o: p, life: 3 }); } }
    else if (k === 'drone') { const n = S ? 4 : l > 3 ? 2 : 1; if (T(k, S ? 0.2 : 0.42)) { const i = (p.dn = ((p.dn || 0) + 1) % n), a = G.t * 1.6 + i * TAU / n, x = p.x + Math.cos(a) * 52, y = p.y - 66 + Math.sin(a) * 16, e = seeFoe(x, y, 420); if (e) { shoot(p, x, y, Math.atan2(e.y - e.h * 0.4 - y, e.x - x), 820, { d: A * (0.5 + l * 0.1), sp: 'bullet', r: 6, life: 0.6 }); sfx('shoot'); } } }
    else if (k === 'meteor') { if (T(k, S ? 2.8 : 4)) for (let i = 0, n = S ? 6 : Math.ceil(l / 2) + 1; i < n; i++) later(i * 0.12, () => { const e = tgt(460, P); if (e) meteor(e.x, e.y, 84 * am, A * (2 + l * 0.35), p); }); }
    else if (k === 'beam') { if (T(k, S ? 1.6 : 2.6)) { const e = near(520, P); if (e) { const a = Math.atan2(e.y - e.h * 0.4 - cy, e.x - p.x), n = S ? 4 : l > 2 ? 2 : 1; for (let i = 0; i < n; i++) beam(p, p.x, cy, a + i * TAU / n, 600, (18 + l * 3) * am, A * (1.5 + l * 0.3), '#6fe0ff'); sfx('zap'); } } }
    else if (k === 'shield') { if (p.shield < (S ? 2 : 1) && T(k, 16 - l * 1.6)) { p.shield++; sfx('ice'); } }
    else if (k === 'bowl') { if (T(k, S ? 2.2 : 3.4)) { const e = near(520, P); if (e) sfx('cast'); if (e) for (let i = 0, n = Math.ceil(l / 2) + (S ? 2 : 0); i < n; i++) shoot(p, p.x, cy + 8, angTo(p, e) + (i - (n - 1) / 2) * 0.35, 400, { d: A * (1.4 + l * 0.25), sp: 'bowling', r: 22 * am, sc: am, spin: 7, pierce: 99, life: 1.8, kb: 280, bounce: S ? 2 : 0 }); } }
    else if (SK2[k]) SK2[k](p, { T, tgt, near, A: A * balK(k, l), l, S, P, am, man, cy, dt });
  }
  SCX = null; man = false; if (p.s.sp.has('fall') && T('_f', 5)) { const e = tgt(); if (e) meteor(e.x, e.y, 105 * am, p.s.atk * 5, p); } if (p.s.sp.has('zap') && T('_z', 6)) for (let i = 0; i < 3; i++) { const e = tgt(); if (e) skyZap(e, p, p.s.atk * 3, 70); } if (p.s.sp.has('guard') && p.shield < 1 && T('_g', 12)) p.shield = 1; special48(p, T, tgt, am);
}
// 普攻的子彈用不用得到「穿透、彈跳、分裂」:進化前後都用得到才會出現,才不會白選(沒有副武器也不會出現副手精通)
const BULP = { pierce: 'shot drive wicon books gems pxls pearl', ric: 'shot drive gems pxls pearl twin', split: 'shot drive wicon books gems pxls pearl twin scut dwave' };
const bulUse = (W, k) => !!W && (BULP[k].split(' ').includes(W.pat) && !(k === 'pierce' && (W.splash || W.pierce > 50)) || bulUse(W.also, k));
// 對這個人有用的升級卡才發:沒有夥伴就不發「好夥伴」,不會燒也不會毒就不發「餘毒」,屬性已經到上限的也不發
const SUMA = 'drone h_wolf h_vampire h_electric h_jewel h_bee'.split(' '), SUMK = SUMA.concat('cat h_archer h_florist h_dino snowman slimp h_magician h_tamer whelp h_wukong'.split(' ')), SUMH = ['ninja', 'engineer'];
const DOTK = 'fring missile trail fskul meteor shroom firebl cloud whelp f_firet f_shfir f_blimp'.split(' '), DOTH = 'nurse scientist bee firework taoist witch medusa smith weather dragoon hooper chef delivery calli soccer dino golf racer clown mage barber tamer florist steam robot'.split(' ');
const STCAP = { crit: ['crit', 100], dodge: ['dodge', 55], cdr: ['cdr', 60], red: ['red', 40], life: ['life', 12], dbl: ['dbl', 45] };
function cardUse(p, k) {
  const s = p.s, C = STCAP[k], sk = l => l.some(q => p.sk[q]), ts = l => treeSlots(p).some(q => l.includes(q));
  return C ? s[C[0]] < C[1] : BULP[k] ? bulUse(WPN[p.wid], k) && bulUse(WPN[ownId(p.h, 1)], k) : k === 'sidek' ? !!p.wid2 :
    k === 'ally' ? SUMH.includes(p.h) || sk(SUMK) || G.allies.some(a => a.p === p) || ts(['clone']) || ['fairyk', 'army', 'ally2'].some(q => tLv(p, q) > 0) :
    k === 'dot' ? !!(s.fire || s.poison || s.tr.ember || tLv(p, 'tburn')) || DOTH.includes(p.h) || sk(DOTK) || ts(['totem', 'fissure', 'phoenix']) : true;
}
function skillPool(p) { const act = Object.keys(p.sk); return Object.keys(SKILLS).filter(k => { const S = SKILLS[k], l = S.act ? p.sk[k] || 0 : p.pas && p.pas[k] || 0; return l < S.max && !(S.h && S.h !== p.h) && (S.fz ? fzOk(p, k) : !(S.act && !l && (act.length >= maxAct() || fzHad(p, k)))) && cardUse(p, k); }); }
function skillChoices(p) {
  const act = Object.keys(p.sk), o = skillPool(p), out = [];
  const F = o.filter(k => SKILLS[k].fz), M = o.filter(k => fzHint(p, k)), N = M.filter(k => p.sk[k]), g = F.length ? F : N.length ? N : M; let at = -1; if (g.length && (F.length || chance(0.75))) { const k = pick(g); out.push(k); o.splice(o.indexOf(k), 1); at = randi(0, 2 + treeLv('choice')); } // 留一格給合體:可以合體的 > 還沒滿的那一半 > 還沒學的那一半
  while (out.length < 3 + treeLv('choice') && o.length) { const k = weighted(o, k => (SKILLS[k].act ? (p.sk[k] ? 2.8 : 1.8) : 0.85) * (act.length === 0 && SKILLS[k].act ? 1.6 : 1) * (k === 'own' ? 9 : 1) * (fzHint(p, k) ? 1.5 : 1) * (SKILLS[k].h ? 2.2 : 1)); out.push(k); o.splice(o.indexOf(k), 1); } if (at > 0) out.splice(Math.min(at, out.length - 1), 0, out.shift()); return out;
}
function takeSkill(p, k) { const S = SKILLS[k]; p.pas = p.pas || {}; if (S.fz) { if (fzOk(p, k)) fuse(p, k); return; } if (S.act) { p.sk[k] = (p.sk[k] || 0) + 1; needFx(); if (p.sk[k] === 6) banner(S.sup, S.n + ' 升到滿級!', '#ff8ad5', 1.8); } else { p.pas[k] = (p.pas[k] || 0) + 1; for (const q of [S.st, S.st2]) if (q) p.run[q[0]] = (p.run[q[0]] || 0) + q[1]; recalc(p); if (k === 'hp') heal(p, p.s.hp * 0.2); if (k === 'own' && p.pas.own >= OWNMAX) { banner('進化!' + p.W.n, p.W.t, '#ffe14d', 2.6); sfx('legend'); pfx('rise', p.x, p.y); ringFx(p.x, p.y, 200, '#ffe14d', 0.5, 12); } } }

// ---------- 大招 ----------
function useUlt(p) {
  const A = p.s.atk * (1 + (p.pas && p.pas.ult || 0) * 0.15) * (1 + p.s.ultd / 100), am = areaMul(p); if (p.s.sp.has('echo')) { p.scd = {}; if (!manSkill()) for (const k in p.tm) if (k[0] !== '_') p.tm[k] = 0; } if (p.s.tr.ushield) p.shield = Math.max(p.shield, p.s.tr.ushield); p.inv = Math.max(p.inv, 0.8); if (!GHERO[p.h]) { sfx('ult'); drama(p); powerUp(p); }
  if (ULT[p.h]) ULT[p.h](p, A, am);
  else if (p.h === 'mage') { pfx('magic', p.x, p.y + 4); for (let i = 0; i < 24; i++) later(i * 0.09, () => { const l = foeL(e => dist(e, p) < 640); if (l.length) skyZap(pick(l), p, A * 3.4, 80 * am); }); }
}
const p2 = a => { pfx('frost', a.x, a.y, 0.8); sfx('ice'); eachNear(a.x, a.y, 120, e => { freeze(e, 1.2); hitEnemy(e, a.p.s.atk * 3 * a.mul, a.p, { np: 1, el: 'ice' }); }); return true; }; // 雪人融化時凍住附近敵人
function updateAllies(dt) {
  petSync(); for (const a of G.allies) {
    if (NET) netCx(a.p ? a.p.i : 0); if (a.k === 'pet') { petTick(a, dt); continue; } if (a.t != null && (a.t -= dt / (1 + treeLv('allyt') * 0.12)) <= 0) { a.gone = 1; if (a.k === 'snow' && p2(a)) continue; if (a.k === 'turret') { pfx('cog', a.x, a.y + 6); shake(6); sfx('boom'); eachNear(a.x, a.y, 130, e => { hitEnemy(e, a.p.s.atk * 4, a.p, { np: 1, a: angTo(a, e), kb: 300 }); }); continue; } pfx('poof', a.x, a.y) || burst(a.x, a.y - 20, 8, ['#d5dae3', '#fff'], 150, 11, 0.5); continue; } const still = a.k === 'turret' || a.k === 'snow' || a.k === 'sun'; if (a.swT > 0) a.swT -= dt; a.cd -= dt; const p = a.p, W = WPN[a.wid], e = seeFoe(a.x, a.y - 20, still ? 460 : 380);
    if (!still) { let tx = p.x - p.face * 54, ty = p.y + 22, sp = 230; if (e && dist(e, p) < 340) { const w = W.k === '近戰' ? W.r * 0.6 : Math.min(200, W.r * 0.8), d = dist(a, e); if (d > w) { tx = e.x; ty = e.y; } else { tx = a.x; ty = a.y; } } if (dist(a, p) > 420) { a.x = p.x; a.y = p.y; } const d = Math.hypot(tx - a.x, ty - a.y); if (d > 14) { moveEnt(a, (tx - a.x) / d * sp * dt, (ty - a.y) / d * sp * dt, 13); a.walk += dt * 10; a.face = tx > a.x ? 1 : -1; } else a.walk = 0; }
    if (e) { a.face = e.x > a.x ? 1 : -1; a.aim = Math.atan2(e.y - e.h * 0.4 - a.y + 22, e.x - a.x); const rng = W.k === '近戰' ? W.r + e.r : W.r; if (a.cd <= 0 && dist(a, e) < rng) { a.cd = W.cd * (a.k === 'comp' ? 1.3 : 1); fire(p, W, a, e.x, e.y - e.h * 0.4, a.mul * (1 + p.s.summ / 100)); } }
  }
  if (NET) netCx(0); if (G.allies.some(a => a.gone)) G.allies = G.allies.filter(a => !a.gone);
}

// ---------- 敵人 ----------
function spawnEnemy(kind, x, y, o = {}) {
  const d = EN[kind], R = G.run, lv = R ? R.lv : 1, hd = hard(), el = o.elite || !o.mini && !o.smB && !d.still && d.dmg && R && !(R.t < 45 && !R.feR) && (R.feR || chance(hd.elite + (hasMod('elite') ? 0.1 : 0))), e = { kind, def: d, x, y, r: d.r, h: d.r * 2.6, spd: d.spd * rand(0.95, 1.22) * (R ? R.spdMul * (1 + R.tf * 0.35) : 1) * hd.spd, dmg: d.dmg * enemyDmgMul(lv) * hd.dmg * (R ? R.mk : 1), fly: d.fly, heavy: d.heavy, still: d.still, z: 0, kx: 0, ky: 0, flash: 0, t: rand(0, 5), st: 0, cd: rand(0.8, 2.4), ac: 0, face: 1, sc: 1, ld: Math.random() * hd.lead, bt: G.t }; // ld:往玩家前方幾秒的位置包抄、bt:什麼時候出現的
  e.hp = d.hp * enemyHpMul(lv) * (R ? R.hpMul * R.hk : 1) * hd.hp; if (el) { if (R) R.feR = 0; e.elite = pick(['巨大', '疾速', '鐵壁', '召喚']); e.hp *= 9 * (e.elite === '巨大' ? 1.4 : 1); e.sc = e.elite === '巨大' ? 1.9 : 1.55; e.r *= e.sc * 0.92; e.h *= e.sc; e.dmg *= 1.4; e.spd *= e.elite === '疾速' ? 1.55 : 0.92; } if (o.mini) { e.mini = 1; e.sc = 0.62; e.r *= 0.65; e.h *= 0.65; e.hp *= 0.35; e.spd *= 1.25; }
  e.mhp = e.hp; if (o.smB) e.smB = o.smB; if (R && R.mods) modFoe(e); G.en.push(e); return e; // smB:被哪一隻叫出來的(一隻最多叫 8 隻,叫出來的不會再叫)
}
function queueSpawn(kind, x, y, o) { G.spawns.push({ kind, x, y, t: 0.7, o }); }
function enemyShoot(e, p) { const D = Math.hypot(p.x - e.x, p.y - e.y) / 235 * 200 * (e.ld > 0.3 ? 0.85 : 0), a = Math.atan2(p.y + (p.gy || 0) * D - 20 - (e.y - e.h * 0.4), p.x + (p.gx || 0) * D - e.x); eshot(e.x, e.y - e.h * 0.4, a, 235, e.dmg, e.def.shot, 2.6, 9, { spin: e.def.shot === 'bone' ? 11 : 0 }); }
function updateEnemies(dt) {
  for (const s of G.spawns) { s.t -= dt; if (s.t <= 0) { spawnEnemy(s.kind, s.x, s.y, s.o); burst(s.x, s.y - 10, 6, ['#8a7aa8', '#5a4a78'], 140, 9, 0.35); } } G.spawns = G.spawns.filter(s => s.t > 0); const A = G.room && G.room.state === 'active' ? G.room : null; navOn = !!(A && A.walls);
  for (const e of G.en) {
    if (e.dead) continue; if (A) { e.x = clamp(e.x, A.x + 20, A.x + A.pw - 20); e.y = clamp(e.y, A.y + 13, A.y + A.ph - 11); if (!e.boss && solidPx(e.x, e.y)) { const u = A.cx - e.x, v = A.cy - e.y, l = Math.hypot(u, v) || 1; e.x += u / l * 9; e.y += v / l * 9; } } // 打架時怪物一定在房間裡,不會卡在牆裡或門外
    e.t += dt; if (e.dz > 0) { dizzyTick(e, dt); continue; } if (e.stx) treeFoe(e, dt); if (e.bub && e.bub < G.t) e.bub = e.z = 0; if (e.flash > 0) e.flash -= dt; if (e.slowT > 0) e.slowT -= dt; if (e.stunT > 0) e.stunT -= dt; if (e.slip > 0) e.slip -= dt; if (e.ac > 0) e.ac -= dt; if (e.shieldT > 0) e.shieldT -= dt;
    if (e.burnT > 0) { e.burnT -= dt; dot(e, e.burn * dt); if (c60(0.12)) part(e.x + rand(-e.r, e.r), e.y - rand(0, e.h), 0, -70, 0.35, 7, pick(['#ff8a2a', '#ffe14d'])); } else e.burn = 0; if (e.dead) continue;
    if (e.poiT > 0) { e.poiT -= dt; dot(e, e.poi * dt); if (c60(0.06)) part(e.x + rand(-e.r, e.r), e.y - rand(0, e.h), 0, -50, 0.5, 6, '#8ff04a'); } else e.poi = 0; if (e.dead) continue;
    if (caged(e)) e.kx = e.ky = 0; if (e.kx || e.ky) { if (moveEnt(e, e.kx * dt, e.ky * dt, Math.min(e.r, 24), e.fly) && e.kp && Math.abs(e.kx) + Math.abs(e.ky) > 130) { treeSmash(e); if (e.dead) continue; } const f = Math.max(0, 1 - 7 * dt); e.kx *= f; e.ky *= f; if (Math.abs(e.kx) + Math.abs(e.ky) < 8) e.kx = e.ky = 0; }
    if (e.freezeT > 0) { e.freezeT -= dt; continue; } if (e.stunT > 0) continue; if (e.pu) { pStep(e, dt); continue; }
    if (e.boss) { bossAI(e, dt * (e.slowT > 0 ? 0.8 : 1)); contact(e); continue; }
    const p = e.decoy = (G.run && G.run.def ? fortAim(e) : goalAim(e)) || treeLure(e) || nearestPlayer(e.x, e.y); if (!p) continue; if (e.chT > G.t) { CHE = e; aiStep(e, p, dt); CHE = null; } else { aiStep(e, p, dt); contact(e); }
  }
  // 敵人互相推開
  for (const e of G.en) { if (e.dead || e.still || e.boss || caged(e)) continue; let c = 0; const k = Math.floor(e.x / GC) + Math.floor(e.y / GC) * 4096, a = grid.get(k); if (a) for (const q of a) { if (q === e || q.dead || q.fly !== e.fly) continue; const dx = e.x - q.x, dy = e.y - q.y, R = (e.r + q.r) * 0.82, m = dx * dx + dy * dy; if (m < R * R && m > 0.01) { const d = Math.sqrt(m), f = (R - d) * 0.24 * (e.heavy ? 0.4 : 1); const nx = e.x + dx / d * f, ny = e.y + dy / d * f, b = Math.min(e.r, 24) * 0.8; if (!solidPx(nx - b, ny - b * 0.6) && !solidPx(nx + b, ny - b * 0.6) && !solidPx(nx - b, ny + b * 0.5) && !solidPx(nx + b, ny + b * 0.5)) { e.x = nx; e.y = ny; } if (++c > 5) break; } } }
  let j = 0; for (const e of G.en) if (!e.dead) G.en[j++] = e; G.en.length = j;
}
function dot(e, d) { e.hp -= d; if (e.dotP) e.dotP.dmg += d; if (e.hp <= 0) kill(e, e.dotP || G.players[0]); }
function contact(e) { if (e.dead || !e.dmg || e.ac > 0 || e.air > 0 || e.under || e.kind === 'bomber') return; for (const p of G.players) if (!p.down && p.air <= 0 && !rlSafe(e, p) && !(rdFly(p) && !e.fly) && Math.hypot(p.x - e.x, (p.y - e.y) * 1.15) < e.r * 0.8 + (p.gi ? 62 : p.r)) { if (hurt(p, e.dmg * (e.wkT > G.t ? 1 - treeTm('tduel') * 0.08 : 1), e.boss ? BOSS[e.kind].n : e.def.n, 1)) { e.ac = 0.7; if (p.s.thorn) hitEnemy(e, p.s.atk * p.s.thorn * 1.2, p, { np: 1, a: angTo(p, e), kb: 260 }); } } }
function aiStep(e, p, dt) {
  let d = Math.hypot(p.x - e.x, p.y - e.y) || 1; const ai = e.def.ai, k = e.ld && d > 80 ? Math.min(e.ld * 212, (d - 80) * 0.9) : 0, dx = p.x + (k && p.gx || 0) * k - e.x, dy = p.y + (k && p.gy || 0) * k - e.y, D = Math.hypot(dx, dy) || 1, S = e.spd * (e.slowT > 0 ? 0.6 : 1); let ux = dx / D, uy = dy / D; if ((navOn || e.nvF > G.t) && navDir(e, p)) { ux = NV.x; uy = NV.y; d = Math.max(d, NV.d * TILE + 200); } let vx = ux * S, vy = uy * S; e.cd -= dt * hard().act * (1 + tuf() * 0.5);
  if (Math.abs(dx) > 6) e.face = dx > 0 ? 1 : -1;
  if (e.elite === '召喚' && (e.sm = (e.sm || 3) - dt) <= 0) { e.sm = 6; if (G.room.state === 'active' && G.en.length < Q.cap && G.en.filter(q => q.smB === e && !q.dead).length < 6) for (let i = 0; i < 3; i++) queueSpawn(e.kind, e.x + rand(-60, 60), e.y + rand(-50, 50), { smB: e }); } if (e.elite === '鐵壁' && (e.sm = (e.sm || 2) - dt) <= 0) { e.sm = 6; e.shieldT = 2.2; }
  if (ai === 'none') return; if (ai === 'shade') return shadeAI(e, p, dt); if (ai === 'nest') { if (e.cd <= 0) { const ez = clamp(((e.nsT = (e.nsT || 0) + 1.7) - 50) / 70, 0, 1); /* 太久沒打掉:巢穴會自己變弱 */ if (ez && !G.tower) e.hp = Math.min(e.hp, e.mhp * (1 - 0.75 * ez)); e.cd = 1.7 * (1 + ez); if (G.en.length < Q.cap * (0.8 - 0.45 * ez)) { const a = rand(0, TAU); spawnEnemy(pick(G.map.th.en), e.x + Math.cos(a) * 44, e.y + Math.sin(a) * 34); } } return; }
  if (ai === 'fly') { const w = Math.sin(e.t * 5) * S * 0.75; vx += -uy * w; vy += ux * w; }
  else if (ai === 'leap') { if (e.st > 0) { e.st -= dt; vx = vy = 0; if (e.st <= 0) { e.lp = 0.42; e.lx = ux * 430; e.ly = uy * 430; } } else if (e.lp > 0) { e.lp -= dt; vx = e.lx; vy = e.ly; } else if (d < 210 && e.cd <= 0) { e.cd = rand(2.2, 3.4); e.st = 0.4; } }
  else if (ai === 'shoot') { if (d < 230) { vx *= -0.55; vy *= -0.55; } else if (d < 330) { vx = -uy * S * 0.5; vy = ux * S * 0.5; } if (e.st > 0) { e.st -= dt; vx = vy = 0; if (e.st <= 0) enemyShoot(e, p); } else if (e.cd <= 0 && d < 430) { e.cd = rand(2.4, 3.6); e.st = 0.45; } }
  else if (ai === 'ghost') { e.alpha = 0.3 + 0.7 * clamp(Math.sin(e.t * 1.6) * 1.6 + 0.6, 0, 1); if (e.alpha < 0.5) { vx *= 1.35; vy *= 1.35; } }
  else if (ai === 'hop') { const q = (e.t * 1.7) % 1; e.z = Math.sin(q * Math.PI) * 15; const f = q < 0.72 ? 1.4 : 0.1; vx *= f; vy *= f; }
  else if (ai === 'bomb') { if (e.st > 0) { e.st -= dt; vx = vy = 0; e.flash = Math.sin(e.st * 34) > 0 ? 0.05 : 0; if (e.st <= 0) { e.quiet = 0; const x = e.x, y = e.y, D = e.dmg; boomFx(x, y, 96); for (const q of G.players) if (q.air <= 0 && Math.hypot(q.x - x, q.y - y) < 92) hurt(q, D, '炸彈怪'); eachNear(x, y, 92, q => { if (q !== e) hitEnemy(q, 40 * enemyHpMul(G.run.lv), G.players[0], { np: 1, a: Math.atan2(q.y - y, q.x - x), kb: 300 }); }); hitProps(x, y, 80, G.players[0]); if (G.run.def) fortBoom(x, y, 60, 90); kill(e, G.players[0]); return; } } else if (d < 62) { e.st = 0.75; sfx('warn'); } }
  else if (ai === 'charge') { if (e.st > 0) { e.st -= dt; vx = vy = 0; if (e.st <= 0) e.lp = 0.55; } else if (e.lp > 0) { e.lp -= dt; vx = e.lx * 400; vy = e.ly * 400; } else if (d < 280 && e.cd <= 0) { e.cd = rand(3.5, 5); e.st = 0.65; e.lx = ux; e.ly = uy; tele({ s: 'line', x: e.x, y: e.y, a: Math.atan2(dy, dx), len: 230, w: 46, T: 0.65 }); } }
  else if (AI2[ai]) { const v = AI2[ai](e, p, dt, { d, ux, uy, S }); if (!v) return; vx = v[0]; vy = v[1]; }
  if ((e.lgT = (e.lgT || 0) + dt) > 2.4) { if (e.lgX != null && !e.def.still && d > (e.def.shot || AI2[ai] ? 440 : 190) && Math.hypot(e.x - e.lgX, e.y - e.lgY) < S * 0.9) { if (e.nvF > G.t) e.ovr = G.t + 1.2; e.nvF = G.t + 4; } e.lgT = 0; e.lgX = e.x; e.lgY = e.y; } // 走很久還在附近:被樹和箱子圍住了,照繞路地圖走出來;還是出不來就從上面跨過去(ovr)
  if (e.jd > 0 && !(e.lp > 0) && !(e.st > 0)) { e.jd -= dt; vx = Math.cos(e.ja) * S; vy = Math.sin(e.ja) * S; }
  if ((e.jt = (e.jt || 0) + dt) > 0.7) { if (e.jw > 0.4 && d > 70 && Math.hypot(e.x - e.jx, e.y - e.jy) < S * 0.18) { e.jd = rand(0.4, 0.8); e.ja = rand(0, TAU); } e.jx = e.x; e.jy = e.y; e.jt = e.jw = 0; } // 被牆和東西夾住沒前進:先往別的方向走一下
  const w = moveEnt(e, vx * dt, vy * dt, Math.min(e.r, 24), e.fly || e.ovr > G.t); if (w) e.jw = (e.jw || 0) + dt; if (w && !e.fly && !(e.lp > 0)) { const s = e.sd || (e.sd = chance(0.5) ? 1 : -1); moveEnt(e, -uy * s * S * dt * 0.8, ux * s * S * dt * 0.8, Math.min(e.r, 24)); if (chance(0.01)) e.sd = -s; }
}

// ---------- 頭目 ----------
function spawnBoss(id, x, y, hpM = 1) {
  const d = BOSS[id], R = G.run, lv = R.lv, e = { kind: id, def: d, boss: 1, x, y, r: d.r, h: 130, spd: d.spd, dmg: d.dmg * enemyDmgMul(lv) * hard().bdmg * bossMk(R.mk), z: 0, kx: 0, ky: 0, flash: 0, t: 0, ac: 0, face: 1, sc: 1, st: 'intro', tm: 1.6, mi: 0, ph: 1 };
  e.hp = e.mhp = d.hp * enemyHpMul(lv) * R.hpMul * Math.pow(R.hk, 0.75) * coopBoss() * hpM * 1.3 * hard().boss; G.en.push(e); G.boss = e; pfx('gate', x, y + 10); music('boss'); roarSnd(e); shake(14); banner(d.n, d.d, d.c, 2.6); return e;
}
function bossAI(e, dt) {
  const p = e.pl ? lordTgt(e) || e.pl : G.run.def && fortAim(e) || nearestPlayer(e.x, e.y); if (!p) return; const d = e.def, D = dist(e, p), a = angTo(e, p); e.tm -= dt; if (Math.abs(p.x - e.x) > 8 && e.st !== 'charge') e.face = p.x > e.x ? 1 : -1;
  if (e.ph === 1 && e.hp < e.mhp * 0.5) { e.ph = 2; e.sig = 1; roarSnd(e, 2); shake(12); banner(d.n + '生氣了!', e.pl ? '招式變得更快更強!' : '使出絕招了,小心紅色區域', '#ff6472', 1.8); ringFx(e.x, e.y, 260, '#ff6472', 0.6, 12); e.shieldT = 1.2; if (!e.pl) drop('heal', e.x, e.y); }
  const fast = (e.ph === 2 ? 0.74 : 1) * hard().fast * (1 - tuf() * 0.15), dm = e.dmg; if (e.pl && lordAI(e, dt, fast)) return;
  if (e.st === 'intro') { if (e.tm <= 0) { e.st = 'walk'; e.tm = 0.8; } return; }
  if (e.st === 'walk') { if (D > 60) moveEnt(e, Math.cos(a) * d.spd * dt / fast, Math.sin(a) * d.spd * dt / fast, 40); if (e.tm <= 0) { startMove(e, pickMove(e, D), p, fast); } return; }
  if (e.st === 'charge') { if (e.tm > 0) { const w = moveEnt(e, Math.cos(e.ca) * 640 * dt, Math.sin(e.ca) * 640 * dt, 40, 1); hitProps(e.x, e.y - 20, 50, G.players[0]); if (w) { e.tm = 0; shake(10); sfx('boom'); burst(e.x, e.y, 16, '#c8b090', 260, 10, 0.5); } if (c60(0.5)) part(e.x, e.y, rand(-60, 60), rand(-60, 0), 0.4, 12, '#c8b090'); } else rest(e, fast); return; }
  if (e.st === 'jump') { e.air = Math.max(0, e.tm); const k = 1 - clamp(e.tm / e.jT, 0, 1); e.x = lerp(e.jx, e.tx, k); e.y = lerp(e.jy, e.ty, k); e.z = Math.sin(k * Math.PI) * 260; if (e.tm <= 0) { e.z = 0; e.air = 0; shake(14); sfx('boom'); pfx('slamL', e.x, e.y); burst(e.x, e.y, 14, '#c8b090', 380, 10, 0.6); for (let i = 0; i < 10; i++) eshot(e.x, e.y - 20, i * TAU / 10, 210, dm * 0.6, d.shot || 'evil', 2); rest(e, fast); } return; }
  if (e.st === 'spiral') { if (e.tm <= 0) return rest(e, fast); if ((e.sT -= dt) <= 0) { e.sT = 0.12 * fast; e.sa += 0.36; const n = e.ph === 2 ? 4 : 3; for (let i = 0; i < n; i++) eshot(e.x, e.y - 50, e.sa + i * TAU / n, 185, dm * 0.6, d.shot || 'evil', 3.5); sfx('shoot'); } return; }
  if (e.st === 'breath') { if (e.tm <= 0) return rest(e, fast); e.sa += angDiff(e.sa, a) * dt * 0.9; if ((e.sT -= dt) <= 0) { e.sT = 0.07; for (let i = 0; i < 2; i++) { const q = e.sa + rand(-0.3, 0.3); eshot(e.x + Math.cos(q) * 50, e.y - 70 + Math.sin(q) * 30, q, rand(320, 420), dm * 0.55, 'fireball', 1.15, 11); } if (chance(0.3)) sfx('fire'); } return; }
  if (BS2[e.st]) BS2[e.st](e, dt, dm); if (e.tm <= 0) rest(e, fast);
}
function rest(e, fast) { e.st = 'walk'; e.tm = rand(1.0, 1.5) * fast; }
function startMove(e, m, p, fast) {
  const d = e.def, dm = e.dmg, a = angTo(e, p), T = 0.85 * fast; e.st = m; sfx('warn');
  if (m === 'charge') { e.st = 'wait'; e.tm = 9; tele({ s: 'line', x: e.x, y: e.y, a, len: 620, w: 100, T, fn: () => { if (e.dead) return; e.st = 'charge'; e.ca = a; e.tm = 0.85; roarSnd(e, 3); } }); }
  else if (m === 'slam') { e.tm = T + 0.75; tele({ s: 'circle', x: e.x, y: e.y, r: 170, T, d: dm * 1.2, src: d.n, fn: o => { if (e.kind === 'frost') for (const [x, y] of [[-130, 30], [130, 30], [0, 90]]) pfx('icecry', o.x + x, o.y + y); boomFx(o.x, o.y, 150, ['#c8b090', '#fff']); } }); if (e.ph === 2) later(T, () => { if (!e.dead) for (let i = 0; i < 14; i++) eshot(e.x, e.y - 20, i * TAU / 14, 240, dm * 0.6, d.shot || 'evil', 2.4); }); }
  else if (m === 'summon') { e.tm = 1; const n = Math.min(e.ph === 2 ? 9 : 6, Q.cap - G.en.length); for (let i = 0; i < n; i++) { const q = i * TAU / n, x = e.x + Math.cos(q) * 130, y = e.y + Math.sin(q) * 110; if (!solidPx(x, y)) { queueSpawn(d.sum, x, y); if (i % 2 === 0 && e.kind === 'zking') pfx('hand', x, y + 6); } } if (e.kind === 'pking') pfx('wail', e.x, e.y - 70); pfx('gate', e.x, e.y + 10); ringFx(e.x, e.y, 150, '#b04dff', 0.6, 8); num(e.x, e.y - 170, '召喚!', '#d9a8ff', 1); }
  else if (m === 'ring') { e.tm = 1.7; for (let w = 0; w < (e.ph === 2 ? 4 : 3); w++) later(0.35 + w * 0.42 * fast, () => { if (e.dead) return; const n = 14; for (let i = 0; i < n; i++) eshot(e.x, e.y - 40, (i + w * 0.5) * TAU / n, 200, dm * 0.6, d.shot || 'evil', 3.4); sfx('shoot'); }); }
  else if (m === 'spiral') { e.tm = 2.3; e.sT = 0.35; e.sa = a; }
  else if (m === 'jump') { e.jT = 0.95 * fast; e.tm = e.jT; e.jx = e.x; e.jy = e.y; const r = G.room, m2 = 90; e.tx = clamp(p.x, r.x + m2, r.x + r.pw - m2); e.ty = clamp(p.y, r.y + m2, r.y + r.ph - m2); tele({ s: 'circle', x: e.tx, y: e.ty, r: 125, T: e.jT, d: dm * 1.3, src: d.n }); }
  else if (m === 'lobs') { e.tm = 1.8; const n = e.ph === 2 ? 9 : 6; for (let i = 0; i < n; i++) later(i * 0.15, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; const x = q.x + rand(-150, 150) * (i ? 1 : 0), y = q.y + rand(-120, 120) * (i ? 1 : 0); tele({ s: 'circle', x, y, r: 74, T: 0.95, d: dm, src: d.n }); lob(e.x, e.y - 90, x, y, 0.95, d.lob || 'pumpb', () => { blast(DROPBL[d.lob], x, y, 74); if (e.ph === 2) zone({ x, y, r: 42, T: 2.5, k: 'fire', foe: 1, d: dm * 0.4 }); }, 190); }); }
  else if (m === 'webs') { e.tm = 1.6; for (let w = 0; w < (e.ph === 2 ? 4 : 3); w++) later(0.3 + w * 0.38, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; const b = angTo(e, q); for (let i = -2; i <= 2; i++) eshot(e.x, e.y - 30, b + i * 0.24, 290, dm * 0.55, 'webb', 2.4, 11); sfx('shoot'); }); }
  else if (m === 'lines') { e.tm = T + 0.8; const n = e.ph === 2 ? 7 : 5; for (let i = 0; i < n; i++) tele({ s: 'line', x: e.x, y: e.y, a: a + (i - (n - 1) / 2) * (e.ph === 2 ? 0.55 : 0.42), len: 520, w: 46, T, d: dm * 1.05, src: '冰刺', fn: o => { for (let q = 60; q < 520; q += 46) fxAdd({ k: 'ice', x: o.x + Math.cos(o.a) * q, y: o.y + Math.sin(o.a) * q, T: 0.45 }); sfx('ice'); } }); }
  else if (m === 'snowroll') { e.tm = 1.7; for (let w = 0; w < (e.ph === 2 ? 3 : 2); w++) later(0.4 + w * 0.5, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; eshot(e.x, e.y - 30, angTo(e, q), 300, dm, 'iceball', 3.2, 30, { big: 1, spin: 7 }); sfx('bounce'); }); }
  else if (MV2[m]) MV2[m](e, p, fast, d, dm);
  else if (m === 'breath') { e.st = 'wait'; e.tm = 9; tele({ s: 'cone', x: e.x, y: e.y, a, len: 400, w: 0.42, T, fn: () => { if (e.dead) return; e.st = 'breath'; e.sa = a; e.sT = 0; e.tm = e.ph === 2 ? 2.3 : 1.7; roarSnd(e, 3); } }); }
  else if (m === 'meteors') { e.tm = 2.2; const n = e.ph === 2 ? 13 : 8; for (let i = 0; i < n; i++) later(i * 0.14, () => { const q = nearestPlayer(e.x, e.y); if (e.dead || !q) return; const x = q.x + rand(-230, 230) * (i % 3 ? 1 : 0.15), y = q.y + rand(-180, 180) * (i % 3 ? 1 : 0.15); tele({ s: 'circle', x, y, r: 72, T: 0.95, d: dm, src: '隕石' }); G.lobs.push({ sx: SCX, x: x + 280, y: y - 720, x0: x + 280, y0: y - 720, x1: x, y1: y, t: 0, T: 0.95, sp: 'rockb', h: 0, sc: 1.4, z: 0, fn: () => { boomFx(x, y, 72); } }); }); }
}
function bossDead(e, p) {
  const R = G.run; for (const q of G.players) q.inv = Math.max(q.inv, 2); /* 頭目倒下的瞬間不會被剩下的小怪換掉 */ statUp('boss'); G.boss = null; G.es.length = 0; G.tele.length = 0; G.zones = G.zones.filter(z => !z.foe); shake(18); later(0.95, () => { boomFx(e.x, e.y, 200); if (BOSSEND[e.kind]) for (const x of BOSSEND[e.kind] === 'emp' ? [0] : [-70, 70]) pfx(BOSSEND[e.kind], e.x + x, e.y + 14, 1, 0, x > 0 ? 1 : 0); }); for (let i = 0; i < 7; i++) later(i * 0.13, () => boomFx(e.x + rand(-70, 70), e.y - rand(0, 110), 80)); banner('打倒' + e.def.n + '!', '', '#ffe14d', 3); roarSnd(e, 4); later(0.7, () => sfx('win'));
  for (const q of G.en) if (!q.dead && !q.boss) { q.quiet = 1; later(rand(0.1, 0.8), () => kill(q, p)); } G.spawns.length = 0;
  for (let i = 0; i < 26; i++) drop('coin', e.x, e.y); for (let i = 0; i < 6; i++) drop('xp3', e.x, e.y, { v: 6 }); for (let i = 0; i < 3; i++) drop('stone', e.x, e.y); drop('heal', e.x, e.y);
  dropItem(e.x - 60, e.y + 30, R.diff >= 1 ? 3 : 2); dropItem(e.x, e.y + 50, 1); dropItem(e.x + 60, e.y + 30, 1); if (p.s.sp.has('elite')) dropItem(e.x, e.y - 30, 1); if (R.tower) later(1.6, () => { if (G.room && G.room.state === 'active') { clearRoom(G.room); music('base'); } }); else if (!R.endless && !R.def) { R.won = true; R.pend = 0; runClear(R); saveGame(); later(1.6, () => { const r = G.room; if (r) { r.state = 'clear'; setDoors(r, false); addProp('portal', r.cx, r.cy, { solid: 1 }); toast('傳送門出現了!先撿完東西再離開', '#d9a8ff', 5); music('base'); } }); }
}
