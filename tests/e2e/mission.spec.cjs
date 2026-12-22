// Plays a full daily mission in each language and checks every game mode renders cleanly.
const { test, expect } = require('@playwright/test');

async function createLearner(page, { lang, grade }) {
  await page.goto('/index.html');
  await expect(page.locator('#profileDialog')).toBeVisible();
  if (lang === 'es') await page.evaluate(() => selectLanguage('es'));
  await page.fill('#profileName', 'Kai');
  await page.locator('#profileCharacters button').first().click();
  await page.locator('#profileGrades button').nth(grade).click();
  await page
    .locator('#profileForm button:not(#profileCancel)')
    .filter({ visible: true })
    .last()
    .click();
  await expect(page.locator('#profileDialog')).toBeHidden();
}

for (const { lang, grade, startButton } of [
  { lang: 'en', grade: 1, startButton: 'Start mission' },
  { lang: 'es', grade: 3, startButton: 'misión' },
]) {
  test(`full mission in ${lang} (grade group ${grade})`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
    });

    await createLearner(page, { lang, grade });
    await page.locator('main button').filter({ hasText: startButton }).first().click();

    const modes = [];
    for (let i = 0; i < 10; i++) {
      await expect(page.locator('#gameScreen')).toBeVisible();
      modes.push(await page.locator('#gameScreen').getAttribute('data-active-mode'));
      // Something to answer must be on screen: option buttons, a mini-game board or the check button.
      await expect(
        page
          .locator('#options button, #miniBoard button, #action')
          .filter({ visible: true })
          .first(),
      ).toBeVisible();
      // Answer the first nine correctly and the last one wrong.
      await page.evaluate((ok) => answer(ok), i < 9);
      await page.evaluate(() => advance());
    }

    await expect(page.locator('#roundOverlay')).toBeVisible();
    await expect(page.locator('#roundScore')).toContainText('9');
    expect(new Set(modes).size).toBeGreaterThanOrEqual(6);
    expect(modes).toContain('calendar');
    expect(modes).toContain('duration');

    // Progress survives a reload.
    const saved = await page.evaluate(() => localStorage.getItem('clock-academy-journey-v1'));
    await page.reload();
    expect(await page.evaluate(() => localStorage.getItem('clock-academy-journey-v1'))).toBe(saved);
    expect(JSON.parse(saved).profiles[0].completedLevels.length).toBe(1);

    expect(errors).toEqual([]);
  });
}

test('a correct tap on a Tell-the-time answer is scored', async ({ page }) => {
  await createLearner(page, { lang: 'en', grade: 1 });
  await page.locator('main button').filter({ hasText: 'Start mission' }).first().click();
  // Force a plain "read the clock" question so the test can tap a real button.
  await page.evaluate(() => {
    mode = 'read';
    dailyRun = false;
    question();
  });
  const target = await page.evaluate(() => target);
  await page.locator(`#options button[data-time="${target}"]`).click();
  await expect(page.locator('#streak')).toContainText('1');
  await expect(page.locator(`#options button[data-time="${target}"]`)).toHaveClass(/correct/);
});

test('the printed page shows the certificate', async ({ page }) => {
  await createLearner(page, { lang: 'en', grade: 1 });
  await page.evaluate(() => {
    learner().completedLevels = [0, 1, 2, 3, 4];
    journeySave();
    $('certificateButton').disabled = false;
    $('certificateButton').click();
  });
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#certificatePaper')).toBeVisible();
  await expect(page.locator('#certificateName')).toHaveText('Kai');
  await expect(page.locator('main')).toBeHidden();
});

for (const lang of ['en', 'es']) {
  test(`Map Trail works at every level in ${lang}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await createLearner(page, { lang, grade: 1 });
    const start = lang === 'es' ? 'misión' : 'Start mission';
    await page.locator('main button').filter({ hasText: start }).first().click();
    for (let l = 0; l < 5; l++) {
      for (let n = 0; n < 4; n++) {
        await page.evaluate(
          ([lv, count]) => {
            level = lv;
            mode = 'map';
            dailyRun = false;
            learner().mapPractice = { [lv]: count };
            question();
          },
          [l, n],
        );
        await expect(page.locator('#miniBoard .mapSvg')).toBeVisible();
        const correct = page.locator('#options button[data-map-correct="true"]');
        await expect(correct).toHaveCount(1);
        await correct.click();
        await expect(correct).toHaveClass(/correct/);
        await expect(page.locator('#feedback')).not.toContainText(/Good try|Buen intento/);
      }
    }
    expect(errors).toEqual([]);
  });
}

for (const lang of ['en', 'es']) {
  test(`World Clocks work at Level 5 in ${lang}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await createLearner(page, { lang, grade: 1 });
    const start = lang === 'es' ? 'misión' : 'Start mission';
    await page.locator('main button').filter({ hasText: start }).first().click();
    for (let n = 0; n < 8; n++) {
      await page.evaluate((count) => {
        level = 4;
        mode = 'world';
        dailyRun = false;
        learner().worldPractice = count;
        question();
      }, n);
      await expect(page.locator('#miniBoard .worldSvg')).toBeVisible();
      const correct = page.locator('#options button[data-world-correct="true"]');
      await expect(correct).toHaveCount(1);
      await correct.click();
      await expect(correct).toHaveClass(/correct/);
      await expect(page.locator('#feedback')).not.toContainText(/Good try|Buen intento/);
    }
    expect(errors).toEqual([]);
  });
}

for (const lang of ['en', 'es']) {
  test(`Stopwatch & Timer works at every level in ${lang}`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await createLearner(page, { lang, grade: 1 });
    const start = lang === 'es' ? 'misión' : 'Start mission';
    await page.locator('main button').filter({ hasText: start }).first().click();
    for (let l = 0; l < 5; l++) {
      for (let n = 0; n < 5; n++) {
        await page.evaluate(
          ([lv, count]) => {
            level = lv;
            mode = 'stopwatch';
            dailyRun = false;
            learner().stopwatchPractice = { [lv]: count };
            question();
          },
          [l, n],
        );
        const tap = page.locator('#options button[data-sw-tap]');
        if (await tap.count()) {
          await tap.click();
          await page.waitForTimeout(l === 0 ? 5000 : 10000);
          await tap.click();
          await expect(page.locator('#feedback')).not.toContainText(/Good try|Buen intento/);
          continue;
        }
        await expect(page.locator('#miniBoard')).toBeVisible();
        const correct = page.locator('#options button[data-sw-correct="true"]');
        await expect(correct).toHaveCount(1);
        await correct.click();
        await expect(correct).toHaveClass(/correct/);
        await expect(page.locator('#feedback')).not.toContainText(/Good try|Buen intento/);
      }
    }
    expect(errors).toEqual([]);
  });
}
