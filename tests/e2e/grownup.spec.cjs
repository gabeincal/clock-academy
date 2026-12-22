// The grown-up gate: outside links and review requests are only reachable after it.
const { test, expect } = require('@playwright/test');

const JOURNEY = 'clock-academy-journey-v1';
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

async function typeCorrect(page) {
  const said = (await page.locator('.grownupGateWords').innerText()).split(', ');
  await page.locator('.grownupGate input').fill(said.map((w) => WORDS.indexOf(w)).join(''));
  await page.locator('.grownupGate button[type=submit]').click();
}

const learner = JSON.stringify({
  profiles: [
    {
      id: 'learner-test',
      name: 'Kai',
      group: 'scout',
      character: 'fox',
      startLevel: 2,
      currentLevel: 2,
      completedLevels: [],
      skills: {},
      days: {},
      missions: {},
      mistakes: {},
    },
  ],
  selected: 'learner-test',
});

test('grown-ups area needs the gate', async ({ page }) => {
  await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [JOURNEY, learner]);
  await page.addInitScript(
    () => (window.open = (...a) => ((window.__opened ||= []).push(a[0]), null)),
  );
  await page.goto('/');
  await page.locator('#grownupsOpen').click();
  // Wrong answer: stays closed and shows new numbers.
  await page.locator('.grownupGate input').fill('0000');
  await page.locator('.grownupGate button[type=submit]').click();
  await expect(page.locator('.grownupGateError')).not.toBeEmpty();
  await expect(page.locator('#grownupsDialog')).not.toBeVisible();
  // Cancel closes it.
  await page.locator('.grownupGate button[type=button]').click();
  await expect(page.locator('.grownupGate')).toHaveCount(0);
  // Right answer opens the area.
  await page.locator('#grownupsOpen').click();
  await typeCorrect(page);
  await expect(page.locator('#grownupsDialog')).toBeVisible();
  // The policy opens inside the app, with no second gate and no outside link.
  await page.locator('#grownupsPrivacy').click();
  await expect(page.locator('#privacyDialog')).toBeVisible();
  await expect(page.locator('#privacyFrame')).toHaveAttribute('src', /privacy\.html#(en|es)/);
  expect(await page.evaluate(() => window.__opened || [])).toEqual([]);
  await page.locator('#privacyClose').click();
  await expect(page.locator('#privacyDialog')).not.toBeVisible();
});
