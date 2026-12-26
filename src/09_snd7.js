// ---------- 第三批通用技能的聲音:每一招用自己的東西發出的聲音 ----------
Object.assign(SFX, {
  k_plba() { ply('nplh', 0.55, 1, 0, 0.1); ply('norb', 0.2, 1.3); }, k_plbz() { ply('nblz', 0.26, 1.35 * up()); }, k_plbe() { ply('nblz', 0.5, 0.8); ply('bmS2', 0.5, 0.95, 0.02); ply('nplh', 0.3, 0.7); },
  k_grav() { ply('nlft', 0.6, 1, 0, 0.12); }, k_grve() { ply('bmL', 0.55, 0.92); ply('sub', 0.35); ply('ndrB', 0.35, 0.7, 0.01); },
  k_dcth() { ply('whs2', 0.35, 0.8); }, k_dcsp() { ply(any(SP), 0.45, 0.9); ply('npl', 0.35, 0.7); }, k_dche() { ply('ndpc', 0.7); ply('bmS1', 0.3, 0.85, 0.02); },
  k_clmo() { ply('nclm', 0.5, 0.9, 0, 0.1); }, k_clms() { ply('njaw', 0.55, 0.7); ply('ndrB', 0.5, 0.85); ply('nge3', 0.22, 1.2, 0.05); },
  k_holo() { ply('nhlg', 0.5, 1, 0, 0.1); }, k_holp() { ply('nhlg', 0.16, 1.7 * up()); }, k_hole5() { ply('ngpx', 0.4, 0.7); ply('bmM', 0.45, 1.1); ply('nhlg', 0.3, 0.6); },
  k_wfal() { ply('nwfl', 0.55, 1, 0, 0.1); }, k_wfap() { ply(any(SP), 0.24, 1.1 * up()); },
  k_foun() { ply('nfnt', 0.5, 1, 0, 0.12); ply('nge1', 0.18, 1.1, 0.1); }, k_foup() { ply('npl', 0.2, 1.3 * up()); }, k_foue() { ply(any(SP), 0.2, 1.3); }, k_fouc() { ply('nge2', 0.22, 1.5); },
  k_schn() { ply('nchs', 0.55, 1, 0, 0.12); ply('nskl', 0.16, 0.8); }, k_schp() { ply('nchs', 0.2, 1.35 * up()); }, k_sche() { ply('nchs', 0.5, 0.75); ply('bmS1', 0.55, 0.9, 0.03); ply('nskl', 0.2, 1.1); },
  k_aorb() { ply('norb', 0.5, 1, 0, 0.12); }, k_aorp() { ply('norb', 0.13, 2 * up()); }, k_aore() { ply('norb', 0.35, 0.65); ply('bmM', 0.42, 1.05, 0.02); },
  k_fsku() { ply('nskl', 0.5, 1, 0, 0.1); ply('nflm', 0.25, 0.9); }, k_fskp() { ply('nflm', 0.24, 1.4 * up()); }, k_fskb() { ply('njaw', 0.35, 1.25 * up()); }, k_fske() { ply('njaw', 0.3, 1.2); ply('bmS1', 0.42, 1.15); },
  k_lgat() { ply('nlsg', 0.45, 1); }, k_lgap() { ply('nlsg', 0.14, 1.8 * up()); ply('ht4', 0.2, 1.3); },
  k_blit() { ply('nblz', 0.45, 1.1); }, k_blip() { ply('nblz', 0.3, 1.5 * up()); ply('nbnc', 0.16, 1.4); },
  k_popr() { ply('nccn', 0.5, 0.95); ply('npop5', 0.4, 0.9); ply('npbl', 0.3, 1, 0.06); },
  k_icry() { ply('nict', 0.45, 0.85, 0, 0.12); ply('nge3', 0.2, 0.9); }, k_icrp() { ply('nict', 0.2, 1.45 * up()); }, k_icre() { ply('ngsh', 0.5, 0.85); ply('nict', 0.4, 0.7); ply('bmS2', 0.3, 1.1); },
  k_slim() { ply('nsli', 0.5, 1); }, k_slij() { ply('nsli', 0.2, 1.4 * up()); }, k_slip() { ply('nsli', 0.4, 0.75); ply(any(SP), 0.3, 0.7); ply('ndrB', 0.2, 1); },
  k_edis() { ply('ndsk', 0.45, 1); }, k_edip() { ply('ndsk', 0.26, 1.3 * up()); ply('ht4', 0.16, 1.5); },
});
for (const s of ['plbal kstart=k_plba zap=k_plbz kend=k_plbe hit=h_zap', 'gwell kstart=k_grav kend=k_grve hit=h_soft', 'dchrg kstart=k_dcth kland=k_dcsp kend=k_dche hit=h_splat', 'clam kstart=k_clmo kend=k_clms hit=h_soft', 'holo kstart=k_holo kpul=k_holp kend=k_hole5 hit=h_zap', 'wfall kstart=k_wfal kpul=k_wfap hit=h_splat', 'fount kstart=k_foun kpul=k_foup kend=k_foue kcoin=k_fouc hit=h_splat heal=0', 'schn kstart=k_schn kpul=k_schp kend=k_sche hit=h_soft',
  'aorb kstart=k_aorb kpul=k_aorp kend=k_aore hit=h_soft', 'fskul kstart=k_fsku kpul=k_fskp kbit=k_fskb kend=k_fske hit=h_soft boom=0', 'lgate kstart=k_lgat kpul=k_lgap hit=h_zap', 'blite kstart=k_blit kpul=k_blip zap=k_plbz hit=h_zap', 'poppr kstart=k_popr hit=h_soft', 'icrys kstart=k_icry kpul=k_icrp kend=k_icre hit=h_ice', 'slimp kstart=k_slim kjmp=k_slij kpul=k_slip hit=h_splat', 'edisc kstart=k_edis kpul=k_edip hit=h_soft']) { const i = s.indexOf(' '); mapS('s_' + s.slice(0, i), s.slice(i + 1)); }
Object.assign(GAPS, { k_plbz: 0.16, k_holp: 0.4, k_wfap: 0.35, k_foup: 0.22, k_foue: 0.1, k_schp: 0.3, k_aorp: 0.12, k_fskp: 0.06, k_fske: 0.07, k_fskb: 0.06, k_lgap: 0.09, k_blip: 0.07, k_popr: 0.06, k_icrp: 0.2, k_slij: 0.1, k_slip: 0.09, k_edip: 0.07, k_dche: 0.08 });

// ---------- 新武器、新傳說能力的聲音 ----------
Object.assign(SFX, {
  g5fox() { ply('nflm', 0.24, 1.35 * up()); ply('nge2', 0.08, 0.8); }, g5gst() { ply('nwnd', 0.26, 1.5 * up()); ply('whs2', 0.18, 1.2); }, g5qk() { ply('bmS1', 0.32, 0.88 * up()); ply('ndrB', 0.3, 0.8); }, g5cry() { ply('nict', 0.26, 1.3 * up()); },
  g5bbq() { ply('nszl', 0.34, 1.15 * up()); }, g5box() { ply('nspr', 0.32, 1.1 * up()); ply('ndrB', 0.42, 1, 0.12); }, g5str() { ply('nsqk', 0.3, 1.05 * up()); ply('nge2', 0.09, 1.2, 0.03); }, g5rb() { ply('whs2', 0.2, 1.5 * up()); ply('nge1', 0.1, 1.2); },
  g5ray() { ply('nge3', 0.2, 1.3 * up()); ply('nlsg', 0.12, 1.6); }, g5rap() { ply('nrap', 0.26, 1.45 * up()); ply('ncrk', 0.2, 1.2); }, g5bas() { ply('nbss', 0.34, 1 * up()); }, b_sauc() { ply(any(SP), 0.36, 0.9 * up()); ply('nszl', 0.2, 1.3); },
  y5fld() { ply('nhlg', 0.3, 0.8, 0, 0.1); ply('norb', 0.2, 1.2); }, y5amb() { ply('nict', 0.18, 1.6 * up()); }, y5spr() { ply('nge1', 0.16, 1.35, 0, 0.12); }, y5voi() { ply('norb', 0.32, 0.6, 0, 0.12); ply('nlft', 0.25, 0.7); }, y5voe() { ply('bmM', 0.4, 0.95); ply('norb', 0.2, 0.5); },
  y5lav() { ply('nflm', 0.22, 0.7); ply('ndrB', 0.25, 0.6); }, y5lae() { ply('bmL', 0.42, 1); ply('nflm', 0.35, 0.8); }, y5diz() { ply('nge2', 0.13, 1.4 * up()); ply('nspr', 0.12, 1.4); }, y5slo() { ply('nclp', 0.35, 0.8); ply('nlft', 0.3, 0.6, 0, 0.12); },
  y5coi() { ply('nge1', 0.12, 1.8 * up()); ply('whs2', 0.12, 1.5); }, y5gem() { ply('nge3', 0.26, 1, 0, 0.12); }, y5gm2() { ply('nict', 0.16, 1.5 * up()); },
});
Object.assign(GAPS, { g5fox: 0.09, g5gst: 0.09, g5qk: 0.12, g5cry: 0.09, g5bbq: 0.12, g5box: 0.12, g5str: 0.12, g5rb: 0.09, g5ray: 0.12, g5rap: 0.2, g5bas: 0.16, b_sauc: 0.08, y5diz: 0.2, y5coi: 0.1, y5gm2: 0.06, y5lae: 0.1 });
// 音量:量過實際大小後調的
Object.assign(TRIM, { b_sauc: 1.17, g5bas: 0.52, g5box: 0.55, g5cry: 1.07, g5gst: 0.67, g5qk: 0.62, g5rap: 0.75, g5ray: 1.45, g5rb: 1.38, g5str: 1.07, k_aorb: 1.07, k_aorp: 1.3, k_blip: 1.3, k_blit: 1.09, k_clmo: 0.72, k_clms: 0.65, k_dche: 0.56, k_dcsp: 1.16, k_dcth: 1.22, k_edip: 1.3, k_edis: 1.21, k_fouc: 1.7, k_foue: 1.3, k_foun: 1.24, k_foup: 1.3, k_fskb: 1.52, k_fskp: 1.3, k_fsku: 0.92, k_grav: 0.71, k_grve: 0.4, k_hole5: 0.8, k_holo: 1.24, k_holp: 1.3, k_icre: 0.74, k_icrp: 1.3, k_lgap: 1.3, k_lgat: 1.45, k_plba: 1.11, k_plbe: 0.89, k_plbz: 1.3, k_popr: 0.54, k_sche: 0.72, k_schp: 1.3, k_slij: 1.3, k_slip: 1.06, k_wfal: 0.83, k_wfap: 1.3, y5amb: 1.62, y5coi: 1.7, y5diz: 1.7, y5gem: 1.24, y5gm2: 1.66, y5lae: 0.6, y5lav: 0.59, y5slo: 0.7, y5spr: 1.7, y5voe: 0.71, y5voi: 0.7 });
