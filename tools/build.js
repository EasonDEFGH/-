// 把 src/ 裡的程式合併成一個可離線玩的 HTML 檔:node tools/build.js
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'src');
const js = fs.readdirSync(src).filter(f => f.endsWith('.js')).sort()
  .map(f => '// ===== ' + f + ' =====\n' + fs.readFileSync(path.join(src, f), 'utf8')).join('\n');
if (js.includes('</script')) throw new Error('程式碼裡不能出現 </script');
new Function(js); // 先檢查語法,有錯就停下
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8').replace('/*__GAME__*/', () => js);
fs.writeFileSync(path.join(root, 'monster-brawl.html'), html);
console.log('monster-brawl.html', (html.length / 1024).toFixed(0) + ' KB');
