// ---------- 第 13~18 關:新怪物倒下的聲音、新頭目的叫聲 ----------
const DIEV5 = {
  kasa() { ply('wd2', 0.3, 1.2); vp('mfr', 0.4, 1.2); }, kappa() { ply('bub1', 0.35, 1.1); vp('mmo1', 0.4, 0.8); }, kitsubi() { vp('nfox', 0.5, 1.2); }, raptor() { DB(0.2); vp('nrap', 0.5, 1.05); }, trice() { DB(0.35); vp('ngrw', 0.55, 1.1); }, ptero() { vp('npte', 0.5, 1.1); },
  mole() { DB(0.2); vp('nmol', 0.55, 1.1); }, cgolem() { ply('ngsh', 0.45, 0.9); vp('ncgo', 0.45, 1.1); }, cart() { ply('mt1', 0.35, 0.8); ply('nwcl', 0.35, 1.1); }, tofu() { vp('ntof', 0.55); }, tako() { ply('nspt', 0.45, 1.1); vp('msl1', 0.35, 1.1); }, tang() { ply('nstr', 0.4, 1.3); ply('crn', 0.25, 1.3); },
  tinsol() { ply('nwcl', 0.4, 1.2); ply('mt2', 0.15, 1.3); }, wmouse() { ply('nspr', 0.4, 1.3); ply('nsqk', 0.3, 1.3); }, blocky() { ply('nblk', 0.5, 1.1); }, speaker() { ply('nbss', 0.4, 0.9); ply(any(ZP), 0.25); }, vinyl() { ply('nscx', 0.45, 1.1); }, note() { ply('nstb', 0.4, 1.3); },
};
for (const k in DIEV5) { SFX['d_' + k] = DIEV5[k]; GAPS['d_' + k] = 0.09; }
Object.assign(ROARV, {
  kyubi(v, r) { ply('nbfx', v, r, 0, 0.1); ply('nfox', v * 0.35, 0.8, 0.12); }, trex(v, r) { ply('nbtr', v, r, 0, 0.12); }, golem(v, r) { ply('nbgo', v, r); ply('ngsh', v * 0.3, 0.7, 0.12); }, bobak(v, r) { ply('nbbo', v, r); ply('npou', v * 0.25, 0.8, 0.1); }, jack(v, r) { ply('nbjk', v, r); ply('nspr', v * 0.35, 0.8); }, djking(v, r) { ply('nbdj', v, r); ply('nscx', v * 0.3, 0.8, 0.16); },
});
for (const k of ['kyubi', 'trex', 'golem', 'bobak', 'jack', 'djking']) { SFX['r_' + k] = () => ROARV[k](0.85, 1); SFX['r_' + k + '2'] = () => ROARV[k](0.95, 1.12); SFX['r_' + k + '3'] = () => ROARV[k](0.5, 1.3); SFX['r_' + k + '4'] = () => ROARV[k](0.8, 0.76); GAPS['r_' + k + '3'] = 1.2; }
Object.assign(BSIG, { kyubi: 'toriig', trex: 'mrain', golem: 'gcrys', bobak: 'icegrid', jack: 'domino', djking: 'bassdrop' });
