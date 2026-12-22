// After a wrong answer, the app says "The answer was ..." in every mode, in both languages.
const { test, expect } = require('@playwright/test');

for (const { lang, grade, startButton, phrase } of [
  { lang: 'en', grade: 1, startButton: 'Start mission', phrase: 'The answer was' },
  { lang: 'es', grade: 3, startButton: 'misión', phrase: 'La respuesta era' },
]) {
  test(`wrong answers are spoken in ${lang}`, async ({ page }) => {
    await page.addInitScript(() => {
      window.__spoken = [];
      window.SpeechSynthesisUtterance = function (text) {
        this.text = text;
      };
      Object.defineProperty(window, 'speechSynthesis', {
        value: {
          speak: (u) => (window.__spoken.push(u.text), setTimeout(() => u.onend?.(), 10)),
          cancel() {},
          getVoices: () => [],
        },
      });
      const realFetch = window.fetch;
      window.fetch = (url, ...rest) => (
        window.__spoken.push('clip:' + url),
        realFetch(url, ...rest)
      );
      HTMLMediaElement.prototype.play = function () {
        window.__spoken.push('clip:' + this.src);
        setTimeout(() => this.onended?.(), 10);
        return Promise.resolve();
      };
    });
    await page.goto('/index.html');
    if (lang === 'es') await page.evaluate(() => selectLanguage('es'));
    await page.fill('#profileName', 'Kai');
    await page.locator('#profileCharacters button').first().click();
    await page.locator('#profileGrades button').nth(grade).click();
    await page
      .locator('#profileForm button:not(#profileCancel)')
      .filter({ visible: true })
      .last()
      .click();
    await page.locator('main button').filter({ hasText: startButton }).first().click();
    for (let i = 0; i < 10; i++) {
      await expect(page.locator('#gameScreen')).toBeVisible();
      const mode = await page.locator('#gameScreen').getAttribute('data-active-mode');
      await page.evaluate(() => ((window.__spoken.length = 0), instructionBuffers.clear()));
      await page.evaluate(() => {
        miniCorrection = /^(quick|speed)$/.test(mode) ? fmt(target) : 'Friday';
        answer(false);
      });
      await page.waitForTimeout(500);
      const spoken = await page.evaluate(() => window.__spoken);
      const last = spoken[spoken.length - 1] || '';
      if (mode === 'memory' || mode === 'stopwatch') {
        expect(last, mode).toBe('Friday');
        await page.evaluate(() => advance());
        continue;
      }
      expect(
        last.startsWith(phrase) || spoken.some((x) => x.includes('answer-was')),
        `${mode}: ${JSON.stringify(spoken)}`,
      ).toBe(true);
      await page.evaluate(() => advance());
    }
  });
}
