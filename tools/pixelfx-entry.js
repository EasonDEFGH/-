// 遊戲用到的 pixelfx 特效清單。重新打包的方法寫在 README。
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
export { createFrame, clearFrame, createFx, composite };
