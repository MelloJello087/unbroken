// Redraws the Android icons in mobile/res from assets/motif-mark.svg. Run by hand after the mark changes (needs Playwright).
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const here = __dirname, res = path.join(here, 'res');
const mark = fs.readFileSync(path.join(here, '../assets/motif-mark.svg'), 'utf8').replace(/fill="currentColor"/, 'fill="#9bcf74"').replace(/fill="currentColor"/g, 'fill="#e8efe6"');
const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(res, file)), { recursive: true }); fs.writeFileSync(path.join(res, file), text); };
(async () => {
  const b = await chromium.launch(), page = await b.newPage();
  for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
    // name, size in dp, mark width as a share of the icon, corner radius of the background (none for the adaptive foreground)
    for (const [name, dp, share, radius] of [['ic_launcher_foreground', 108, .44, null], ['ic_launcher', 48, .62, '18%'], ['ic_launcher_round', 48, .56, '50%']]) {
      const px = dp * k;
      await page.setViewportSize({ width: px, height: px });
      await page.setContent(`<style>html,body{margin:0;background:transparent}div{width:${px}px;height:${px}px;display:grid;place-items:center;${radius ? `background:#0f1712;border-radius:${radius}` : ''}}svg{width:${px * share}px;height:${px * share * .93}px}</style><div>${mark}</div>`);
      write(`mipmap-${d}/${name}.png`, await page.screenshot({ omitBackground: true }));
    }
  }
  write('values/ic_launcher_background.xml', '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0F1712</color>\n</resources>\n');
  write('drawable/splash.xml', '<?xml version="1.0" encoding="utf-8"?>\n<layer-list xmlns:android="http://schemas.android.com/apk/res/android">\n    <item android:drawable="@color/ic_launcher_background" />\n</layer-list>\n');
  await b.close();
})();
