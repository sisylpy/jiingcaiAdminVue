const { chromium } = require('playwright');

(async () => {
  const keyword = process.argv[2] || '李锦记 旧庄蚝油 510g';

  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // 直接打开带搜索词的百度图片结果页
  const url =
    'https://image.baidu.com/search/index?tn=baiduimage&word=' +
    encodeURIComponent(keyword);

  console.log('打开链接：', url);
  await page.goto(url, { waitUntil: 'networkidle' });

  // 等页面把图加载出来
  await page.waitForTimeout(5000);

  await page.screenshot({ path: 'baidu-images-result.png', fullPage: true });

  console.log('✅ 搜索完成：', keyword);

  // 这里先不关浏览器，方便你自己观察
  // 想自动关的话再加：await browser.close();
})();
