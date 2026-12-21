// The iOS-only paths (progress backup, certificate printing), with the native plugins
// replaced by stand-ins that keep their state in sessionStorage across reloads.
const { test, expect } = require('@playwright/test');

const JOURNEY = 'clock-academy-journey-v1';

function mockNative() {
  const load = () => JSON.parse(sessionStorage.getItem('__mockNative') || '{}');
  const keep = (v) => sessionStorage.setItem('__mockNative', JSON.stringify(v));
  window.__printed = [];
  const Plugins = {
    ClockStorage: {
      getAll: async () => ({ values: load() }),
      set: async ({ key, value }) => {
        const v = load();
        if (value === null || value === undefined) delete v[key];
        else v[key] = value;
        keep(v);
      },
    },
    ClockPrint: { printPage: async (o) => window.__printed.push(o.jobName) },
  };
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => 'ios',
    isPluginAvailable: (name) => name in Plugins,
    Plugins,
  };
}

const learnerJson = (name) =>
  JSON.stringify({
    profiles: [
      {
        id: 'learner-test',
        name,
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

async function seed(page, { local, backup }) {
  // Runs before the app on the first load only.
  await page.addInitScript(
    ({ local, backup, key }) => {
      if (sessionStorage.getItem('__seeded')) return;
      sessionStorage.setItem('__seeded', '1');
      localStorage.clear();
      if (local) localStorage.setItem(key, local);
      sessionStorage.setItem('__mockNative', JSON.stringify(backup ? { [key]: backup } : {}));
    },
    { local, backup, key: JOURNEY },
  );
  await page.addInitScript(mockNative);
}
const backup = (page) => page.evaluate(() => JSON.parse(sessionStorage.getItem('__mockNative')));

test('new learners are copied to the native backup', async ({ page }) => {
  await seed(page, {});
  await page.goto('/index.html');
  await page.fill('#profileName', 'Kai');
  await page.locator('#profileCharacters button').first().click();
  await page.locator('#profileGrades button').nth(1).click();
  await page
    .locator('#profileForm button:not(#profileCancel)')
    .filter({ visible: true })
    .last()
    .click();
  await expect.poll(async () => (await backup(page))[JOURNEY] || '').toContain('"name":"Kai"');
});

test('progress comes back if iOS cleared the web storage', async ({ page }) => {
  await seed(page, { local: null, backup: learnerJson('Mia') });
  await page.goto('/index.html');
  await expect(page.locator('body')).toContainText('Mia');
  expect(
    await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).profiles[0].name, JOURNEY),
  ).toBe('Mia');
});

test('current progress wins over an older backup', async ({ page }) => {
  await seed(page, { local: learnerJson('Kai'), backup: learnerJson('Old') });
  await page.goto('/index.html');
  await expect(page.locator('body')).toContainText('Kai');
  await expect.poll(async () => (await backup(page))[JOURNEY]).toContain('"name":"Kai"');
});

test('deleting every learner is not undone by the backup', async ({ page }) => {
  await seed(page, { local: learnerJson('Kai'), backup: learnerJson('Kai') });
  await page.goto('/index.html');
  await page.evaluate(() => {
    journeyStore.profiles = [];
    journeyStore.selected = null;
    journeySave();
  });
  await expect.poll(async () => (await backup(page))[JOURNEY]).toContain('"profiles":[]');
  await page.reload();
  expect(
    await page.evaluate((k) => JSON.parse(localStorage.getItem(k)).profiles.length, JOURNEY),
  ).toBe(0);
});

test('certificate Print uses the native print sheet in the app', async ({ page }) => {
  await seed(page, { local: learnerJson('Kai') });
  await page.goto('/index.html');
  await page.evaluate(() => {
    learner().completedLevels = [0, 1, 2, 3, 4];
    journeySave();
    $('certificateButton').disabled = false;
    $('certificateButton').click();
  });
  await expect(page.locator('#certificateDialog')).toBeVisible();
  await page.click('#certificatePrint');
  await expect.poll(() => page.evaluate(() => window.__printed)).toEqual(['Kailuna Academy – Kai']);
});
