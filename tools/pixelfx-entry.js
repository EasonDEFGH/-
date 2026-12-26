// 遊戲用到的 pixelfx 特效清單。重新打包的方法寫在 README。
// 重新打包後,記得在 text(t,a,n,e,s={}){ 後面補上 return; —— 特效裡不畫任何字(POW!、LOCK、OK)。
// 欄位:[模組, 選項, 開始秒, 結束秒, 每秒張數, 是否循環, 只留下面幾列(0 = 全部)]
import { createFrame, clearFrame, createFx, composite } from 'pixelfx';
import * as small from 'pixelfx/fx/explosions/small-explosion';
import * as big from 'pixelfx/fx/explosions/big-explosion';
import * as strike from 'pixelfx/fx/lightning/lightning-strike';
import * as frost from 'pixelfx/fx/ice/frost-nova';
import * as slam from 'pixelfx/fx/impacts/ground-slam';
import * as crit from 'pixelfx/fx/impacts/crit-hit';
import * as pillar from 'pixelfx/fx/fire/flame-pillar';
import * as magic from 'pixelfx/fx/arcane/magic-circle-cast';
import * as portal from 'pixelfx/fx/arcane/portal';
import * as heal from 'pixelfx/fx/holy/heal-aoe';
import * as rise from 'pixelfx/fx/holy/resurrection';
import * as hole from 'pixelfx/fx/shadow/black-hole';
import * as dark from 'pixelfx/fx/shadow/dark-explosion';
import * as poof from 'pixelfx/fx/spawn/poof';
import * as gate from 'pixelfx/fx/spawn/spawn-portal';
import * as acid from 'pixelfx/fx/nature/acid-splash';
import * as puddle from 'pixelfx/fx/nature/toxic-puddle';
import * as collect from 'pixelfx/fx/pickups/collect-burst';
import * as beam from 'pixelfx/fx/pickups/loot-beam';
import * as campfire from 'pixelfx/fx/fire/campfire';
// 下面有一部分(hack-ring、cyber-shield、glitch-burst、neon-slash、star-rating 等)來自 Leira PixelFX 的 70 特效包(MIT),放在 pixelfx 的 src/fx 裡一起打包
import * as potion from 'pixelfx/fx/alchemy/potion-shatter';
import * as geyser from 'pixelfx/fx/alchemy/toxic-geyser';
import * as smoke from 'pixelfx/fx/alchemy/smoke-bomb';
import * as crystal from 'pixelfx/fx/alchemy/crystal-growth';
import * as wave from 'pixelfx/fx/ocean/tidal-wave';
import * as nova from 'pixelfx/fx/cosmic/supernova';
import * as confetti from 'pixelfx/fx/party/confetti-cannon';
import * as hearts from 'pixelfx/fx/party/heart-burst';
import * as disco from 'pixelfx/fx/party/disco-ball';
import * as notes from 'pixelfx/fx/party/music-notes';
import * as cog from 'pixelfx/fx/steampunk/cog-explosion';
import * as lock from 'pixelfx/fx/cyber/target-lock';
import * as hand from 'pixelfx/fx/horror/grave-rise';
import * as wail from 'pixelfx/fx/horror/ghost-wail';
import * as tent from 'pixelfx/fx/shadow/shadow-tendrils';
import * as whirl from 'pixelfx/fx/water/whirlpool';
import * as inkc from 'pixelfx/fx/ocean/kraken-ink';
import * as rainbow from 'pixelfx/fx/party/rainbow-arc';
import * as sun from 'pixelfx/fx/holy/sunburst';
import * as reap from 'pixelfx/fx/melee/scythe-reap';
import * as snowf from 'pixelfx/fx/ice/snowflake-burst';
import * as tornado from 'pixelfx/fx/nature/tornado';
import * as emp from 'pixelfx/fx/scifi/emp-blast';
import * as souls from 'pixelfx/fx/horror/soul-harvest';
import * as emoji from 'pixelfx/fx/party/emoji-pop';
import * as leaf from 'pixelfx/fx/nature/leaf-storm';
import * as tesla from 'pixelfx/fx/lightning/tesla-coil';
import * as holyp from 'pixelfx/fx/holy/holy-pillar';
import * as dshield from 'pixelfx/fx/holy/divine-shield';
import * as feather from 'pixelfx/fx/holy/feather-burst';
import * as bloom from 'pixelfx/fx/nature/healing-bloom';
import * as root from 'pixelfx/fx/nature/root-snare';
import * as blizz from 'pixelfx/fx/ice/blizzard-vortex';
import * as fring from 'pixelfx/fx/fire/fire-ring';
import * as ftorn from 'pixelfx/fx/fire/fire-tornado';
import * as tstop from 'pixelfx/fx/arcane/time-stop';
import * as sfall from 'pixelfx/fx/arcane/star-fall';
import * as rune from 'pixelfx/fx/arcane/rune-circle';
import * as mana from 'pixelfx/fx/arcane/mana-burst';
import * as fwb from 'pixelfx/fx/explosions/firework-burst';
import * as pow from 'pixelfx/fx/explosions/cartoon-pow';
import * as upper from 'pixelfx/fx/melee/uppercut';
import * as claw from 'pixelfx/fx/melee/claw-swipe';
import * as spins from 'pixelfx/fx/melee/spin-slash';
import * as dagger from 'pixelfx/fx/melee/dagger-flurry';
import * as hex from 'pixelfx/fx/shadow/hex-sigil';
import * as hack from 'pixelfx/fx/cyber/hack-ring';
import * as cshield from 'pixelfx/fx/cyber/cyber-shield';
import * as glitch from 'pixelfx/fx/cyber/glitch-burst';
import * as neon from 'pixelfx/fx/cyber/neon-slash';
import * as tractor from 'pixelfx/fx/scifi/tractor-beam';
import * as chesto from 'pixelfx/fx/pickups/chest-open';
import * as egg from 'pixelfx/fx/spawn/egg-hatch';
import * as stars from 'pixelfx/fx/party/star-rating';
import * as xslash from './fx-xslash.js';
// ---- 第三批:新角色和新技能用的,都是之前沒用過的特效 ----
import * as eclipse from 'pixelfx/fx/shadow/eclipse';
import * as abyss from 'pixelfx/fx/ocean/abyss-whirlpool';
import * as wspl from 'pixelfx/fx/water/splash';
import * as wgey from 'pixelfx/fx/water/geyser';
import * as piston from 'pixelfx/fx/steampunk/piston-slam';
import * as clockp from 'pixelfx/fx/steampunk/clockwork-portal';
import * as worm from 'pixelfx/fx/cosmic/wormhole';
import * as plasx from 'pixelfx/fx/explosions/plasma-explosion';
import * as ispk from 'pixelfx/fx/ice/ice-spikes';
import * as frog from 'pixelfx/fx/critters/frog';
import * as thclap from 'pixelfx/fx/lightning/thunderclap';
import * as spore from 'pixelfx/fx/nature/spore-burst';
import * as ghosty from 'pixelfx/fx/critters/ghost';
import * as bfly from 'pixelfx/fx/critters/butterfly';
import * as fbreath from 'pixelfx/fx/fire/fire-breath';
import * as typhoon from './fx-typhoon.js';
import * as galaxy from './fx-galaxy.js';
// ---- 第四批:技能樹新招式 ----
import * as pstar from 'pixelfx/fx/pickups/power-star';
import * as tbird from 'pixelfx/fx/critters/bird';
import * as twisp from 'pixelfx/fx/critters/wisp';
import * as tcharm from 'pixelfx/fx/status/charmed';
import * as blinki from 'pixelfx/fx/arcane/blink-in';
import * as blinko from 'pixelfx/fx/arcane/blink-out';
import * as elix from 'pixelfx/fx/alchemy/elixir-swirl';
import * as parry from 'pixelfx/fx/impacts/parry';
import * as elecx from 'pixelfx/fx/lightning/electrified';
import * as halo from 'pixelfx/fx/holy/halo';
import * as thornx from 'pixelfx/fx/nature/thorns';
import * as drainx from 'pixelfx/fx/shadow/soul-drain';
import * as dslash from 'pixelfx/fx/melee/double-slash';
import * as respb from 'pixelfx/fx/spawn/respawn-beam';
// ---- 第五批:新關卡、新角色、新技能用的,也都是之前沒用過的特效 ----
import * as aorb from 'pixelfx/fx/arcane/arcane-orb';
import * as schg from 'pixelfx/fx/arcane/spell-charge';
import * as comx from 'pixelfx/fx/cosmic/comet';
import * as gwell from 'pixelfx/fx/cosmic/gravity-well';
import * as nebu from 'pixelfx/fx/cosmic/nebula-swirl';
import * as sbirth from 'pixelfx/fx/cosmic/star-birth';
import * as fskul from 'pixelfx/fx/critters/flying-skull';
import * as slimp from 'pixelfx/fx/critters/slime';
import * as fishs from 'pixelfx/fx/critters/fish-school';
import * as circ from 'pixelfx/fx/cyber/circuit-pulse';
import * as dstr from 'pixelfx/fx/cyber/data-stream';
import * as nsun from 'pixelfx/fx/cyber/laser-grid';
import * as nsign from 'pixelfx/fx/cyber/neon-sign-flicker';
import * as derez from 'pixelfx/fx/cyber/pixel-derez';
import * as impl from 'pixelfx/fx/explosions/implosion';
import * as spirit from 'pixelfx/fx/fire/spirit-flame';
import * as torch from 'pixelfx/fx/fire/torch';
import * as brazi from 'pixelfx/fx/fire/brazier';
import * as fthro from 'pixelfx/fx/fire/flamethrower';
import * as bless from 'pixelfx/fx/holy/blessing';
import * as smite from 'pixelfx/fx/holy/smite';
import * as bmoon from 'pixelfx/fx/horror/blood-moon';
import * as chainx from 'pixelfx/fx/horror/spectral-chains';
import * as icrys from 'pixelfx/fx/ice/ice-crystal';
import * as ilanc from 'pixelfx/fx/ice/ice-lance';
import * as ifall from 'pixelfx/fx/ice/icicle-fall';
import * as shblk from 'pixelfx/fx/impacts/shield-block';
import * as blite from 'pixelfx/fx/lightning/ball-lightning';
import * as plbal from 'pixelfx/fx/lightning/plasma-ball';
import * as sarc from 'pixelfx/fx/lightning/spark-arc';
import * as zhit from 'pixelfx/fx/lightning/zap-hit';
import * as espik from 'pixelfx/fx/nature/earth-spike';
import * as vwhip from 'pixelfx/fx/nature/vine-whip';
import * as biolu from 'pixelfx/fx/ocean/bioluminescence';
import * as caust from 'pixelfx/fx/ocean/caustic-light';
import * as coral from 'pixelfx/fx/ocean/coral-bubbles';
import * as dchrg from 'pixelfx/fx/ocean/depth-charge';
import * as clam from 'pixelfx/fx/ocean/pearl-shine';
import * as bpop from 'pixelfx/fx/party/balloon-pop';
import * as poppr from 'pixelfx/fx/party/party-popper';
import * as sptr from 'pixelfx/fx/party/sparkle-trail';
import * as coinsp from 'pixelfx/fx/pickups/coin-spin';
import * as cshrd from 'pixelfx/fx/pickups/crystal-shard';
import * as gemsp from 'pixelfx/fx/pickups/gem-spin';
import * as edisc from 'pixelfx/fx/projectiles/energy-disc';
import * as ecore from 'pixelfx/fx/scifi/energy-core';
import * as ffiel from 'pixelfx/fx/scifi/force-field';
import * as holo from 'pixelfx/fx/scifi/hologram';
import * as jetp from 'pixelfx/fx/scifi/jetpack';
import * as lgate from 'pixelfx/fx/scifi/laser-grid';
import * as telep from 'pixelfx/fx/scifi/teleporter-pad';
import * as warpi from 'pixelfx/fx/scifi/warp-in';
import * as warpo from 'pixelfx/fx/scifi/warp-out';
import * as sflam from 'pixelfx/fx/shadow/shadow-flames';
import * as voidx from 'pixelfx/fx/shadow/void-orb';
import * as nskul from 'pixelfx/fx/shadow/necro-skulls';
import * as shatd from 'pixelfx/fx/spawn/shatter-death';
import * as summr from 'pixelfx/fx/spawn/summon-rise';
import * as cdrop from 'pixelfx/fx/spawn/coin-drop';
import * as burnx from 'pixelfx/fx/status/burning';
import * as stunx from 'pixelfx/fx/status/stunned';
import * as slowx from 'pixelfx/fx/status/slowed';
import * as ragex from 'pixelfx/fx/status/rage';
import * as hastx from 'pixelfx/fx/status/haste';
import * as gears from 'pixelfx/fx/steampunk/gear-spin';
import * as svent from 'pixelfx/fx/steampunk/steam-vent';
import * as weldx from 'pixelfx/fx/steampunk/welding-sparks';
import * as fount from 'pixelfx/fx/water/fountain';
import * as rippl from 'pixelfx/fx/water/ripples';
import * as worb from 'pixelfx/fx/water/water-orb';
import * as wfall from 'pixelfx/fx/water/waterfall';
import * as wcras from 'pixelfx/fx/water/wave-crash';
import * as sakur from 'pixelfx/fx/weather/cherry-blossoms';
const ramp = (a, b, c, d) => ['#120c1c', a, b, c, d, '#fff4d8', '#ffffff', '#ffffff'];
export const LIST = {
  boomM: [small, { size: 1 }, 0, 1.35, 15], boomS: [small, { size: 0.65, seed: 3 }, 0, 1.05, 15], crit: [crit, {}, 0, 0.55, 20], strike: [strike, {}, 0.7, 1.8, 15],
  slam: [slam, { reach: 62 }, 0, 1.6, 15], frost: [frost, { reach: 68 }, 0.6, 2.7, 14], poof: [poof, {}, 0, 1.1, 15], collect: [collect, {}, 0, 1, 14],
  portal: [portal, {}, 0, 2.4, 12, 1], hole: [hole, {}, 0, 4, 10, 1], puddle: [puddle, { width: 32 }, 0, 4, 8, 1], acid: [acid, {}, 0.5, 1.7, 14],
  beam2: [beam, { palette: ramp('#12305e', '#1f5fae', '#3f9bf0', '#a8d8ff') }, 0, 2.4, 10, 1, 72], beam3: [beam, {}, 0, 2.4, 10, 1, 84],
  beam4: [beam, { palette: ramp('#5a2a08', '#b0600e', '#f0a024', '#ffe08a') }, 0, 2.4, 10, 1, 96], beam5: [beam, { palette: ramp('#5a0a18', '#b01c30', '#ff4a56', '#ffb0a8') }, 0, 2.4, 10, 1, 110],
  gate: [gate, {}, 0.2, 3, 12], dark: [dark, {}, 0.7, 2.8, 14], boomL: [big, {}, 0, 2.5, 14], magic: [magic, {}, 1.9, 3.6, 14], pillar: [pillar, {}, 0.8, 3.4, 14],
  heal: [heal, {}, 0.3, 2.1, 14], rise: [rise, {}, 0.8, 4.2, 12], slamL: [slam, { reach: 94, seed: 9 }, 0, 1.6, 15], camp: [campfire, {}, 0, 3, 10, 1],
};
// 只有用到的角色或頭目上場時才算,用完就釋放
const TOXIC = ['#2a6418', '#2f6e18', '#34781a', '#3c881a', '#58b01e', '#8ee02a', '#d4ff6a', '#f8ffd8'], NIGHT = ['#0a0a1a', '#161a3a', '#262e62', '#3a4690', '#5a68c0', '#8a98e6', '#c4ccff', '#f4f6ff'], ICE = ['#060c22', '#0c2a5a', '#14508c', '#2080c0', '#40b0f0', '#7ad4ff', '#c4f0ff', '#ffffff'];
export const MORE = {
  potion: [potion, { palette: TOXIC }, 0.4, 1.9, 14], geyser: [geyser, { palette: TOXIC }, 0.35, 3, 12], smoke: [smoke, { palette: NIGHT }, 0.4, 2.8, 12], wave: [wave, {}, 0.5, 3, 12], nova: [nova, {}, 0.9, 2.9, 14],
  confetti: [confetti, {}, 0.3, 3.2, 12], hearts: [hearts, {}, 0.5, 2.4, 14], disco: [disco, {}, 0, 4, 8, 1], notes: [notes, {}, 0, 3, 12, 1], cog: [cog, {}, 1, 3.2, 12], xslash: [xslash, {}, 0, 0.9, 24],
  gold: [crystal, {}, 0.2, 3.2, 12], icecry: [crystal, { palette: ICE }, 0.2, 2.8, 12], lock: [lock, {}, 0.35, 1.5, 14], hand: [hand, {}, 0.4, 3.1, 12], wail: [wail, {}, 0.2, 2.2, 12],
  tent: [tent, {}, 0.3, 2.6, 12], whirl: [whirl, {}, 0, 3, 10, 1], inkc: [inkc, {}, 0.75, 3.7, 10], rainbow: [rainbow, {}, 0.1, 3, 12], sun: [sun, {}, 0, 1.4, 12, 1], reap: [reap, {}, 0.2, 1.5, 15],
  snowf: [snowf, {}, 0, 2.8, 12], tornado: [tornado, {}, 0, 2, 12, 1], emp: [emp, {}, 0.2, 2.4, 12], souls: [souls, {}, 0.5, 3.3, 12], emoji: [emoji, {}, 0, 2.2, 12], leaf: [leaf, {}, 0, 2.4, 12],
  tesla: [tesla, {}, 0, 2.4, 12, 1], holyp: [holyp, {}, 0.45, 2.9, 12], dshield: [dshield, {}, 0, 2.4, 10, 1], feather: [feather, {}, 0, 2.2, 12], bloom: [bloom, {}, 0.1, 3.1, 12], root: [root, {}, 0.05, 1.95, 12],
  blizz: [blizz, {}, 0, 2, 12, 1], fring: [fring, {}, 0.1, 1.3, 15], ftorn: [ftorn, {}, 0, 2, 12, 1, 112], tstop: [tstop, {}, 0.05, 2.75, 10], sfall: [sfall, {}, 0, 2.1, 14], rune: [rune, {}, 0, 4, 8, 1], mana: [mana, {}, 0, 1.4, 14],
  fwb: [fwb, {}, 0.35, 2.4, 12], pow: [pow, {}, 0, 0.85, 14], upper: [upper, {}, 0, 0.55, 20], claw: [claw, {}, 0, 0.45, 20], spins: [spins, {}, 0, 0.6, 20], dagger: [dagger, {}, 0, 0.8, 18], hex: [hex, {}, 0.2, 2.95, 12],
  eclip: [eclipse, {}, 0, 4, 7, 1],
  pstar: [pstar, {}, 0, 1.6, 12, 1], tbird: [tbird, {}, 0, 2.4, 12, 1], twisp: [twisp, {}, 0, 3.2, 10, 1], tcharm: [tcharm, {}, 0, 2.4, 12, 1], blinki: [blinki, {}, 0, 1.4, 16], blinko: [blinko, {}, 0, 1.6, 16],
  elix: [elix, {}, 0, 2.4, 12, 1], parry: [parry, {}, 0, 1, 18], elecx: [elecx, {}, 0, 2, 12, 1], halo: [halo, {}, 0, 2, 12, 1], thornx: [thornx, {}, 0, 2.4, 12], drainx: [drainx, {}, 0, 3.2, 12, 1], dslash: [dslash, {}, 0, 0.8, 20], respb: [respb, {}, 0, 2.5, 12],
  abyss: [abyss, {}, 0, 3, 11, 1], wspl: [wspl, {}, 0.2, 1.7, 14], wgey: [wgey, {}, 1.35, 4.1, 13], piston: [piston, {}, 0.1, 2.2, 14], clockp: [clockp, {}, 0, 4, 8, 1],
  worm: [worm, {}, 0, 3, 10, 1], galaxy: [galaxy, {}, 0, 2.4, 12, 1], plasx: [plasx, {}, 0, 1.4, 20],
  ispk: [ispk, { reach: 34, height: 46 }, 0.1, 2.5, 14], frog: [frog, {}, 0, 2.6, 10, 1], thclap: [thclap, {}, 0.05, 0.75, 20],
  spore: [spore, {}, 0, 2.9, 12], ghosty: [ghosty, { hover: 0 }, 0, 2.4, 10, 1], bfly: [bfly, {}, 0, 3.2, 10, 1], fbreath: [fbreath, {}, 0, 1.5, 14, 1], typhoon: [typhoon, {}, 0, 1.5, 12, 1],
  hack: [hack, {}, 0, 2.4, 10, 1], cshield: [cshield, {}, 0, 2.4, 10, 1], glitch: [glitch, {}, 0, 0.75, 16], neon: [neon, {}, 0, 0.5, 20], tractor: [tractor, {}, 0, 3, 10, 1], chesto: [chesto, {}, 0.7, 3.3, 12], egg: [egg, {}, 1.55, 3, 12], stars: [stars, {}, 0.5, 2.8, 12],
  aorb: [aorb, {}, 0, 2.4, 12, 1], schg: [schg, {}, 0, 1.6, 12, 1], comx: [comx, {}, 0, 2, 12, 1], gwell: [gwell, {}, 0, 3.8, 13], nebu: [nebu, {}, 0, 6, 7, 1], sbirth: [sbirth, {}, 0.6, 3.8, 12],
  fskul: [fskul, {}, 0, 2.4, 10, 1], slimp: [slimp, {}, 0, 1.8, 12, 1], fishs: [fishs, {}, 0, 4.8, 8, 1], circ: [circ, {}, 0, 2.4, 10, 1], dstr: [dstr, {}, 0, 2.4, 10, 1], nsun: [nsun, {}, 0, 2, 10, 1],
  nsign: [nsign, {}, 0, 2.4, 10, 1], derez: [derez, {}, 0, 2, 14], impl: [impl, {}, 0, 1.65, 18], spirit: [spirit, {}, 0, 3, 10, 1], torch: [torch, {}, 0, 2, 10, 1], brazi: [brazi, {}, 0, 3, 9, 1],
  fthro: [fthro, {}, 0, 1.6, 14, 1], bless: [bless, {}, 0, 3, 10, 1], smite: [smite, {}, 0.25, 2.2, 14], bmoon: [bmoon, {}, 0, 6, 5, 1], chainx: [chainx, {}, 0.1, 2.8, 13], icrys: [icrys, {}, 0, 3, 10, 1],
  ilanc: [ilanc, {}, 0, 0.8, 14, 1], ifall: [ifall, {}, 0.3, 2.4, 14], shblk: [shblk, {}, 0, 1.1, 16], blite: [blite, {}, 0, 4, 12, 1], plbal: [plbal, {}, 0, 3, 12, 1], sarc: [sarc, {}, 0, 2, 12, 1],
  zhit: [zhit, {}, 0, 0.9, 18], espik: [espik, {}, 0, 2, 14], vwhip: [vwhip, {}, 0, 1.4, 16], biolu: [biolu, {}, 0, 4, 9, 1], caust: [caust, {}, 0, 4, 8, 1], coral: [coral, {}, 0, 4, 9, 1],
  dchrg: [dchrg, {}, 0.55, 2.7, 14], clam: [clam, {}, 0, 4, 10, 1], bpop: [bpop, {}, 1, 2.3, 14], poppr: [poppr, {}, 0.1, 2.4, 13], sptr: [sptr, {}, 0, 2.4, 12, 1], coinsp: [coinsp, {}, 0, 1.6, 12, 1],
  cshrd: [cshrd, {}, 0, 3.2, 10, 1], gemsp: [gemsp, {}, 0, 2.4, 10, 1], edisc: [edisc, {}, 0, 0.5, 16, 1], ecore: [ecore, {}, 0, 2.4, 10, 1], ffiel: [ffiel, {}, 0, 2.4, 10, 1], holo: [holo, {}, 0, 4, 9, 1],
  jetp: [jetp, {}, 0, 2, 12, 1], lgate: [lgate, {}, 0, 3, 10, 1], telep: [telep, {}, 0, 2.4, 10, 1], warpi: [warpi, {}, 0.2, 2.4, 13], warpo: [warpo, {}, 0.2, 2.3, 13], sflam: [sflam, {}, 0, 2.4, 10, 1],
  voidx: [voidx, {}, 0, 3.2, 9, 1], nskul: [nskul, {}, 0, 3, 9, 1], shatd: [shatd, {}, 0.7, 2.4, 14], summr: [summr, {}, 0.3, 3.8, 12], cdrop: [cdrop, {}, 0, 2.4, 13], burnx: [burnx, {}, 0, 1.2, 14, 1],
  stunx: [stunx, {}, 0, 2, 12, 1], slowx: [slowx, {}, 0, 2.4, 10, 1], ragex: [ragex, {}, 0, 1.2, 14, 1], hastx: [hastx, {}, 0, 1.2, 14, 1], gears: [gears, {}, 0, 2, 12, 1], svent: [svent, {}, 0, 3, 11, 1],
  weldx: [weldx, {}, 0, 2, 12, 1], fount: [fount, {}, 0, 2, 12, 1], rippl: [rippl, {}, 0, 2, 10, 1], worb: [worb, {}, 0, 3, 10, 1], wfall: [wfall, {}, 0, 2, 12, 1], wcras: [wcras, {}, 0.4, 2.6, 13],
  sakur: [sakur, {}, 0, 6, 8, 1],
};
export { createFrame, clearFrame, createFx, composite };
