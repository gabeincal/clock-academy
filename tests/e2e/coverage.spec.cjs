// Full coverage pass: every game mode x every level x every age group x both languages.
// Each question is rendered, checked for layout problems and untranslated text, then answered
// by tapping the real buttons wherever the mode allows it.
const { test, expect } = require('@playwright/test');

const MODES = [
  'read',
  'set',
  'listen',
  'digital',
  'memory',
  'quick',
  'routine',
  'elapsed',
  'speed',
  'food',
  'duration',
  'calendar',
];
const GROUPS = ['explorer', 'scout', 'adventurer', 'grownup'];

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

// Runs inside the page: describes anything wrong with what is on screen right now.
function inspectScreen(lang) {
  const problems = [];
  const vw = window.innerWidth;
  if (document.documentElement.scrollWidth > vw + 1)
    problems.push(
      'page scrolls sideways (' + document.documentElement.scrollWidth + ' > ' + vw + ')',
    );
  const root = document.getElementById('gameScreen');
  const visible = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
  };
  for (const e of root.querySelectorAll('button, svg, canvas, input')) {
    if (!visible(e)) continue;
    if (e.closest('.hidden, [hidden], dialog:not([open])')) continue;
    const r = e.getBoundingClientRect();
    if (r.right > vw + 2 || r.left < -2)
      problems.push(
        'cut off at the side: ' +
          (e.id || e.className.baseVal || e.className || e.tagName) +
          ' [' +
          Math.round(r.left) +
          '..' +
          Math.round(r.right) +
          ']',
      );
  }
  // Buttons that answer the question must be large enough to tap.
  for (const e of root.querySelectorAll('#options button, #miniBoard button')) {
    if (!visible(e)) continue;
    const r = e.getBoundingClientRect();
    if (r.width < 28 || r.height < 28)
      problems.push('tiny tap target ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  if (lang === 'es') {
    const es = locales.es;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const text = n.textContent.trim();
      if (!text || !n.parentElement || !visible(n.parentElement)) continue;
      if (n.parentElement.closest('.hidden, [hidden]')) continue;
      if (es[text] && es[text] !== text) problems.push('not translated: "' + text + '"');
    }
  }
  return problems;
}

// Taps the right answer for modes where the page exposes it. Returns how it was answered.
async function playForReal(page, mode) {
  const tap = async (selector) => {
    const b = page.locator(selector).first();
    if (!(await b.count())) return false;
    await b.click({ timeout: 4000 });
    return true;
  };
  switch (mode) {
    case 'read': {
      const t = await page.evaluate(() => target);
      return (await tap(`#options button[data-time="${t}"]`)) ? 'tapped' : 'no-button';
    }
    case 'digital': {
      const text = await page.evaluate(() => fmt(target, variant === 0, variant === 1));
      const b = page.locator('#options button').filter({ hasText: new RegExp('^' + text + '$') });
      if (!(await b.count())) return 'no-button';
      await b.first().click({ timeout: 4000 });
      return 'tapped';
    }
    case 'set':
    case 'listen': {
      await page.evaluate(() => {
        shown = target;
        draw();
      });
      await page.locator('#action').click({ timeout: 4000 });
      return 'tapped';
    }
    case 'quick':
    case 'speed': {
      const t = await page.evaluate(() => target);
      return (await tap(`#miniBoard button[data-time="${t}"], #options button[data-time="${t}"]`))
        ? 'tapped'
        : 'no-button';
    }
    case 'duration':
      // Some duration questions are sorting puzzles with no single right button.
      return (await tap('#miniBoard button[data-duration-correct="true"]')) ? 'tapped' : 'scripted';
    case 'calendar':
      return (await tap('#miniBoard button[data-calendar-correct="true"]'))
        ? 'tapped'
        : 'no-button';
    case 'elapsed': {
      const v = await page.evaluate(() => miniCorrectValue);
      return (await tap(
        `#options button[data-duration="${v}"], #miniBoard button[data-duration="${v}"]`,
      ))
        ? 'tapped'
        : 'no-button';
    }
    default:
      return 'scripted';
  }
}

for (const lang of ['en', 'es']) {
  GROUPS.forEach((group, grade) => {
    test(`every mode and level: ${lang}, ${group}`, async ({ page }, info) => {
      test.setTimeout(240000);
      const errors = [];
      page.on('pageerror', (e) => errors.push('JS error: ' + e.message));
      page.on('response', (r) => {
        if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
      });
      await createLearner(page, { lang, grade });
      await page
        .locator('main button')
        .filter({ hasText: /Start mission|misión/ })
        .first()
        .click();
      await expect(page.locator('#gameScreen')).toBeVisible();

      const findings = [];
      for (let level = 0; level < 5; level++) {
        for (const mode of MODES.flatMap((m) => [m, m, m])) {
          const label = `${lang}/${group}/level ${level + 1}/${mode}`;
          const state = await page.evaluate(
            ([m, l]) => {
              dailyRun = false;
              level = l;
              mode = m;
              roundLength = 10;
              round = 0;
              correct = 0;
              try {
                question();
                return null;
              } catch (e) {
                return String(e && e.message);
              }
            },
            [mode, level],
          );
          if (state) {
            findings.push(`${label}: could not start (${state})`);
            continue;
          }
          const active = await page.locator('#gameScreen').getAttribute('data-active-mode');
          if (active !== mode) findings.push(`${label}: screen shows mode "${active}"`);
          const answerable = await page
            .locator('#options button, #miniBoard button, #action')
            .filter({ visible: true })
            .count();
          if (!answerable) findings.push(`${label}: nothing to tap`);
          for (const p of await page.evaluate(inspectScreen, lang)) findings.push(`${label}: ${p}`);
          try {
            const how = await playForReal(page, mode);
            if (how === 'no-button') findings.push(`${label}: correct answer button not found`);
            else if (how === 'tapped') {
              const ok = await page.evaluate(() => locked);
              if (!ok) findings.push(`${label}: tapping the right answer did not register`);
            }
          } catch (e) {
            findings.push(`${label}: tap failed (${String(e.message).split('\n')[0]})`);
          }
          await page.evaluate(() => {
            if (!locked) answer(true);
            cancelAdvance();
          });
        }
      }
      if (errors.length) findings.push(...errors.map((e) => 'page: ' + e));
      if (findings.length)
        console.log(`[${info.project.name}] ${lang}/${group}\n  ` + findings.join('\n  '));
      expect(findings).toEqual([]);
    });
  });
}
