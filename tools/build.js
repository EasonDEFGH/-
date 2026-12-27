// 把 src/ 裡的程式合併成一個可離線玩的 HTML 檔:node tools/build.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'src');
const js = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort()
  .map(f => '// ===== ' + f + ' =====\n' + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (js.includes('</script')) throw new Error('程式碼裡不能出現 </script');
new Function(js); // 先檢查語法,有錯就停下
// 像素字庫只放遊戲用到的字;新增文字後少了哪些字會在這裡列出來(重跑 tools/font.py 就會補上)
const have = new Set(new Function(fs.readFileSync(path.join(src, '08_font.js'), 'utf8') + ';return FNT.cs')());
const miss = new Set(fs.readdirSync(src).filter(f => /\.js$/.test(f) && !/^0[568]_/.test(f)).flatMap(f => [...fs.readFileSync(path.join(src, f), 'utf8')]).filter(c => c > '~' && !have.has(c)));
if (miss.size) console.warn('像素字庫缺字,請重跑 tools/font.py:', [...miss].join(''));
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8').replace('/*__GAME__*/', () => js);
const id = require('crypto').createHash('sha256').update(js).digest('hex').slice(0, 6); // 版本號:連線時用來確認兩支手機是同一版
if (!html.includes('__BUILD__')) throw new Error('找不到 __BUILD__');
fs.writeFileSync(path.join(root, 'monster-brawl.html'), html.replace('__BUILD__', id));
console.log('monster-brawl.html', (html.length / 1024).toFixed(0) + ' KB');
