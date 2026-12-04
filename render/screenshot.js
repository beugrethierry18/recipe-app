const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  for (const lang of ['fr', 'en']) {
    await page.goto(`file://${__dirname}/recipe-app-${lang}.html`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => document.querySelectorAll('.mermaid svg').length >= 7, { timeout: 30000 });
    await new Promise(r => setTimeout(r, 500));
    await page.screenshot({ path: `/Users/hyf/Documents/devin/recipe-app-${lang}.png`, fullPage: true });
    console.log(`recipe-app-${lang}.png done`);
  }
  await browser.close();
})();
