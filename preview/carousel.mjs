import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "chrome" });
try {
 for(const [width,height] of [[1366,768],[390,844],[820,970]]){
 const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:width>600?.66:1});
 await p.goto('http://127.0.0.1:4748/');
 await p.waitForTimeout(1300);
 for (const chapter of [1,2,3]){
 if(chapter>1){
 await p.locator('.next').click();
 await p.waitForTimeout(1510);
 }
 await expect(p.locator('.plate.current')).toHaveJSProperty('complete',true);
 expect(await p.locator('.plate.current').evaluate(n=>n.naturalWidth)).toBeGreaterThan(900);
 await p.screenshot({path:'.review/chapter-'+chapter+'-'+width+'.jpg',quality:80});
 }
 await p.locator('.prev').click();
 await p.locator('.next').click();
 await p.locator('.next').click();
 await expect(p.locator('.hero-copy:visible h1')).toHaveText('Aurelle');
 await p.locator('.maison').scrollIntoViewIfNeeded();
 await p.waitForTimeout(1000);
 await p.screenshot({path:'.review/maison-'+width+'.jpg',quality:80});
 await p.close();console.log('OK',width)
 }
}finally{await browser.close()}
