// The iOS free trial and lifetime unlock, with the native purchase plugin replaced by a stand-in.
const { test, expect } = require('@playwright/test');

const JOURNEY = 'clock-academy-journey-v1';
const learnerJson = (level) =>
  JSON.stringify({
    profiles: [
      {
        id: 'learner-test',
        name: 'Kai',
        group: 'scout',
        character: 'fox',
        startLevel: level,
        currentLevel: level,
        completedLevels: [],
        skills: {},
        days: {},
        missions: {},
        mistakes: {},
      },
    ],
    selected: 'learner-test',
  });

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
async function passGate(page, wrongFirst = false) {
  const gate = page.locator('dialog.grownupGate');
  await expect(gate).toBeVisible();
  if (wrongFirst) {
    await gate.locator('input').fill('0000');
    await gate.locator('button[type=submit]').click();
    await expect(gate).toBeVisible();
  }
  const words = (await gate.locator('.grownupGateWords').textContent()).toLowerCase();
  const digits = words
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map((w) => WORDS.indexOf(w))
    .join('');
  await gate.locator('input').fill(digits);
  await gate.locator('button[type=submit]').click();
}

async function setup(page, { level, daysAgo, owned = false }) {
  await page.addInitScript(
    ({ level, first, owned, key, journey }) => {
      if (!sessionStorage.getItem('__seeded')) {
        sessionStorage.setItem('__seeded', '1');
        localStorage.clear();
        localStorage.setItem(key, journey);
        localStorage.setItem('clock-academy-first-open', String(first));
        sessionStorage.setItem('__owned', owned ? '1' : '0');
      }
      window.__buys = 0;
      window.Capacitor = {
        isNativePlatform: () => true,
        getPlatform: () => 'ios',
        Plugins: {
          ClockStorage: { getAll: async () => ({ values: {} }), set: async () => {} },
          ClockPurchase: {
            status: async () => ({
              entitled: sessionStorage.getItem('__owned') === '1',
              price: '$4.99',
            }),
            purchase: async () => {
              window.__buys++;
              sessionStorage.setItem('__owned', '1');
              return { status: 'success' };
            },
            restore: async () => ({ entitled: sessionStorage.getItem('__owned') === '1' }),
          },
        },
      };
    },
    {
      level,
      first: Date.now() - daysAgo * 86400000,
      owned,
      key: JOURNEY,
      journey: learnerJson(level),
    },
  );
}

test('during the trial every level plays and the days left are shown', async ({ page }) => {
  await setup(page, { level: 2, daysAgo: 3 });
  await page.goto('/index.html');
  await page.evaluate(() => openJourney());
  await expect(page.locator('#accessNote')).toContainText('11 days left');
  await page.click('#dailyStart');
  await expect(page.locator('#gameScreen')).toBeVisible();
  await expect(page.locator('#paywallDialog')).toBeHidden();
});

test('after the trial a higher level asks a grown-up before the purchase', async ({ page }) => {
  await setup(page, { level: 2, daysAgo: 30 });
  await page.goto('/index.html');
  await page.evaluate(() => openJourney());
  await expect(page.locator('#accessNote')).toContainText('Level 1 stays free');
  await page.click('#dailyStart');
  await expect(page.locator('#paywallDialog')).toBeVisible();
  await expect(page.locator('#gameScreen')).toBeHidden();
  // The first screen has no price and no buy button.
  await expect(page.locator('#paywallBuyButton')).toBeHidden();
  await page.click('#paywallAsk');
  await passGate(page, true);
  await expect(page.locator('#paywallBuyButton')).toHaveText('Unlock for $4.99');
  await page.click('#paywallBuyButton');
  await expect(page.locator('#paywallDialog')).toBeHidden();
  expect(await page.evaluate(() => window.__buys)).toBe(1);
  await expect(page.locator('#accessNote')).toBeHidden();
  await page.click('#dailyStart');
  await expect(page.locator('#gameScreen')).toBeVisible();
});

test('Level 1 stays playable after the trial', async ({ page }) => {
  await setup(page, { level: 0, daysAgo: 30 });
  await page.goto('/index.html');
  await page.evaluate(() => openJourney());
  await page.click('#dailyStart');
  await expect(page.locator('#gameScreen')).toBeVisible();
});

test('a purchase made earlier is recognised without paying again', async ({ page }) => {
  await setup(page, { level: 3, daysAgo: 30, owned: true });
  await page.goto('/index.html');
  await page.evaluate(() => openJourney());
  await expect(page.locator('#accessNote')).toBeHidden();
  await page.click('#dailyStart');
  await expect(page.locator('#gameScreen')).toBeVisible();
});

test('Restore purchase unlocks when the App Store knows the purchase', async ({ page }) => {
  await setup(page, { level: 2, daysAgo: 30 });
  await page.goto('/index.html');
  await page.evaluate(() => openJourney());
  await page.click('#dailyStart');
  await page.click('#paywallAsk');
  await passGate(page);
  await page.evaluate(() => sessionStorage.setItem('__owned', '1'));
  await page.click('#paywallRestore');
  await expect(page.locator('#paywallDialog')).toBeHidden();
  expect(await page.evaluate(() => window.__buys)).toBe(0);
});
