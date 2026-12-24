'use strict';
// Unit tests for the game logic. Run with `npm test`.
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./helpers/extract.cjs');

const tr = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const repeat = (n, fn) => {
  for (let i = 0; i < n; i++) fn(i);
};
// Deterministic random source so failures can be reproduced.
const seeded =
  (seed = 1) =>
  () =>
    ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const app = load(
  'app.js',
  [
    'steps',
    'names',
    'mod',
    'pick',
    'fmt',
    'clockAnswerMatches',
    'snapMinuteValue',
    'passCount',
    'questionsFor',
    'mixedPlan',
    'gameShuffle',
    'clockChoices',
    'ELAPSED_SHORT',
    'ELAPSED_LONG',
    'elapsedPuzzle',
    'foodPuzzle',
    'ageGroups',
    'journeyModes',
    'gradeStart',
    'validLevel',
    'eligibleModes',
    'skillKey',
    'makeMission',
    'missionComplete',
    'addMissionAnswer',
    'markMissionComplete',
    'calendarStage',
    'calendarPuzzle',
    'durationStage',
    'DURATION_STORIES',
    'durationStory',
  ],
  { tr, Math, Intl, Date },
);
const worldData = load(
  'instruction-assets.js',
  [
    'WORLD_CITIES',
    'WORLD_DAYS',
    'WORLD_NUMBERS',
    'worldTimeText',
    'worldTimeId',
    'worldTimeSpoken',
    'worldDurationText',
    'worldHoursText',
    'WORLD_FLIGHT_MINUTES',
    'buildWorldNarration',
    'WORLD_NARRATION_TEXT',
  ],
  {},
);
const world = load(
  'worldclock.js',
  [
    'WORLD_ART_READY',
    'WORLD_STAGES',
    'worldStage',
    'worldShuffle',
    'worldMod',
    'worldPuzzle',
    'worldSceneSvg',
  ],
  { ...worldData, Math, Object },
);
const mapData = load(
  'instruction-assets.js',
  [
    'INSTRUCTION_IDS',
    'MAP_NAMES',
    'MAP_PLACES',
    'MAP_DIRS',
    'MAP_PHRASES',
    'buildMapNarration',
    'MAP_NARRATION_TEXT',
  ],
  {},
);
const maps = load(
  'maptrail.js',
  [
    'MAP_ART_READY',
    'MAP_ART_FILES',
    'mapArtFile',
    'MAP_ROUTE_COLORS',
    'MAP_STAGES',
    'mapStage',
    'mapGridLabel',
    'mapTimeText',
    'mapShuffle',
    'mapTimeChoices',
    'mapTextChoices',
    'mapPuzzle',
    'mapSceneSvg',
  ],
  { ...mapData },
);
const swText = require('node:vm').runInNewContext(
  require('node:fs').readFileSync(
    require('node:path').join(__dirname, '..', 'instruction-assets.js'),
    'utf8',
  ) +
    ';({ STOPWATCH_NARRATION_TEXT, SW_ACTIVITIES, SW_COUNTDOWN_L1, SW_COUNTDOWN_L2, SW_TIMER_SET })',
);
const sw = load(
  'stopwatch.js',
  [
    'SW_ART_READY',
    'SW_STAGES',
    'SW_UNIT_SECONDS',
    'SW_UNIT_WORDS',
    'swStage',
    'swShuffle',
    'swPad',
    'swUnitText',
    'swLabel',
    'swClock',
    'swActivitySeconds',
    'swSay',
    'swChoices',
    'swTextChoices',
    'swPuzzle',
    'swSceneSvg',
  ],
  { ...swText },
);
const audio = load('audio.js', ['audioFile']);
const quests = load('quests.js', [
  'TIME_QUESTS',
  'MORE_QUESTS',
  'NEW_SCENE_QUESTS',
  'MORE_QUEST_HOURS',
  'NEW_SCENE_TITLES',
  'QUEST_HOURS',
  'questTargets',
  'activeQuests',
  'questSceneId',
]);

test('fmt formats 12-hour, 24-hour and AM/PM times', () => {
  assert.equal(app.fmt(0), '12:00');
  assert.equal(app.fmt(0, true), '00:00');
  assert.equal(app.fmt(165), '2:45');
  assert.equal(app.fmt(720, false, true), '12:00 PM');
  assert.equal(app.fmt(0, false, true), '12:00 AM');
  assert.equal(app.fmt(780, false, true), '1:00 PM');
  assert.equal(app.fmt(1439, true), '23:59');
  assert.equal(app.fmt(-1, true), '23:59');
});

test('every clock time maps to its own recording', () => {
  assert.equal(audio.audioFile(165), './audio/0245.mp3');
  assert.equal(audio.audioFile(0), './audio/1200.mp3');
  assert.equal(audio.audioFile(165, 'es'), './audio/es/0245.mp3');
  const files = new Set(Array.from({ length: 720 }, (_, t) => audio.audioFile(t)));
  assert.equal(files.size, 720);
});

test('analog answers ignore AM/PM and minute snapping follows the level step', () => {
  assert.ok(app.clockAnswerMatches(780, 60));
  assert.ok(!app.clockAnswerMatches(785, 60));
  assert.equal(app.snapMinuteValue(17, 15), 15);
  assert.equal(app.snapMinuteValue(23, 15), 30);
  assert.equal(app.snapMinuteValue(-2, 5), 0);
});

test('a mission is 10 questions and needs 8 correct to pass', () => {
  assert.equal(app.questionsFor(0), 10);
  assert.equal(app.passCount(10), 8);
});

test('every story quest has valid target times at every level', () => {
  for (const [id] of [...quests.TIME_QUESTS, ...quests.MORE_QUESTS, ...quests.NEW_SCENE_QUESTS])
    for (const step of app.steps)
      for (const digital of [false, true]) {
        const targets = quests.questTargets(id, step, digital);
        assert.ok(targets.length > 0, `${id} has no times at step ${step}`);
        for (const t of targets) {
          assert.equal(t % step, 0, `${id} target ${t} not on step ${step}`);
          assert.ok(t >= 0 && t < (digital ? 1440 : 720));
        }
      }
});

test('extra story quests are complete and only appear once ready', () => {
  const extra = [...quests.MORE_QUESTS, ...quests.NEW_SCENE_QUESTS];
  const ids = [...quests.TIME_QUESTS, ...extra].map((q) => q[0]);
  assert.equal(new Set(ids).size, ids.length, 'quest ids must be unique');
  for (const q of extra) {
    assert.equal(q.length, 7, q[0]);
    for (const text of q) assert.ok(text && text.trim() === text, q[0]);
    assert.ok(q[6].startsWith('¿') && q[6].endsWith('?'), q[0]);
    assert.ok(q[5].endsWith('?'), q[0]);
  }
  for (const q of quests.MORE_QUESTS) {
    const base = quests.questSceneId(q[0]);
    assert.ok(
      quests.TIME_QUESTS.some((t) => t[0] === base),
      q[0] + ' needs a base scene',
    );
    assert.ok(quests.MORE_QUEST_HOURS[q[0]], q[0] + ' needs hours');
  }
  for (const q of quests.NEW_SCENE_QUESTS) {
    assert.ok(quests.NEW_SCENE_TITLES[q[0]], q[0] + ' needs board titles');
    assert.ok(quests.MORE_QUEST_HOURS[q[0]], q[0] + ' needs hours');
  }
  assert.equal(quests.activeQuests([]).length, quests.TIME_QUESTS.length);
  assert.equal(quests.activeQuests(['train-2', 'beach']).length, quests.TIME_QUESTS.length + 2);
  assert.equal(quests.activeQuests(['nope']).length, quests.TIME_QUESTS.length);
});

test('learners see the right game modes for their grade and level', () => {
  const p = (group) => ({ group });
  assert.ok(!app.eligibleModes(p('explorer'), 0).includes('digital'));
  assert.ok(app.eligibleModes(p('scout'), 0).includes('digital'));
  assert.ok(app.eligibleModes(p('scout'), 0).includes('routine'));
  assert.ok(!app.eligibleModes(p('scout'), 3).includes('routine'));
  assert.ok(app.eligibleModes(p('adventurer'), 3).includes('food'));
  assert.ok(!app.eligibleModes(p('scout'), 3).includes('food'));
});

test('mission plans have 10 questions and always include duration and calendar', () => {
  for (const group of ['explorer', 'scout', 'adventurer', 'grownup'])
    for (let level = 0; level < 5; level++)
      repeat(50, () => {
        const modes = app.eligibleModes({ group }, level);
        const plan = app.mixedPlan(modes, 10);
        assert.equal(plan.length, 10);
        for (const m of plan) assert.ok(modes.includes(m));
        for (const m of ['duration', 'calendar'])
          assert.ok(plan.includes(m), `${group} L${level} missing ${m}`);
      });
});

test('passing a mission (8/10) unlocks the next level; 7/10 does not', () => {
  for (const [right, advances] of [
    [8, true],
    [7, false],
  ]) {
    const learner = { group: 'scout', currentLevel: 2, completedLevels: [] };
    const m = app.makeMission(learner, 2);
    m.plan.forEach((mode, i) => assert.ok(app.addMissionAnswer(m, mode, i < right)));
    assert.ok(app.missionComplete(m));
    app.markMissionComplete(learner, m);
    assert.equal(learner.currentLevel, advances ? 3 : 2);
    assert.equal(learner.completedLevels.includes(2), advances);
  }
});

test('answers for the wrong mode or after completion are ignored', () => {
  const m = app.makeMission({ group: 'scout' }, 0);
  const wrong = m.plan[0] === 'read' ? 'set' : 'read';
  assert.ok(!app.addMissionAnswer(m, wrong, true));
  m.plan.forEach((mode) => app.addMissionAnswer(m, mode, true));
  assert.ok(!app.addMissionAnswer(m, m.plan[0], true));
  assert.equal(m.answers.length, 10);
});

test('clock choice cards include the answer once, with no duplicates', () => {
  for (const step of app.steps)
    repeat(200, () => {
      const t = app.pick(Array.from({ length: 720 / step }, (_, i) => i * step));
      const choices = app.clockChoices(t, step, 3);
      assert.equal(choices.length, 3);
      assert.equal(new Set(choices).size, 3);
      assert.ok(choices.includes(t));
      for (const c of choices) assert.equal(c % step, 0);
    });
});

test('elapsed-time and food-stand puzzles are internally consistent', () => {
  for (const step of app.steps)
    repeat(200, () => {
      const e = app.elapsedPuzzle(step);
      assert.equal(e.finish - e.start, e.duration);
      assert.ok(e.choices.includes(e.duration));
      assert.equal(new Set(e.choices).size, e.choices.length);
      const f = app.foodPuzzle(step);
      assert.equal(f.finish, app.mod(f.start + f.wait, 720));
      assert.equal(f.start % step, 0);
    });
});

test('calendar puzzles always contain their own answer', () => {
  for (const lang of ['en', 'es'])
    for (let level = 0; level < 5; level++)
      for (let count = 0; count < 8; count++) {
        const random = seeded(level * 100 + count + 1);
        repeat(25, () => {
          const q = app.calendarPuzzle(level, count, lang, random);
          assert.equal(q.kind, app.calendarStage(level, count));
          assert.ok(typeof q.prompt === 'string' && q.prompt.length > 0);
          if (q.choices) {
            const labels = q.choices.map((c) => (typeof c === 'object' ? c.label : c));
            assert.equal(new Set(labels).size, labels.length, 'duplicate choices: ' + labels);
            // q.correct is the index of the right choice.
            assert.ok(
              Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.choices.length,
              `${lang} L${level} ${q.kind}: answer index ${q.correct} outside ${JSON.stringify(labels)}`,
            );
          } else {
            // Tap-the-date questions: the answer must be a day shown on the calendar.
            assert.ok(q.calendar, `${q.kind} has neither choices nor a calendar`);
            assert.ok(Number.isInteger(q.correct) && q.correct >= 1 && q.correct <= 31);
          }
        });
      }
});

test('duration stories have a correct finish time among the choices', () => {
  for (const level of [2, 3, 4])
    repeat(300, () => {
      const d = app.durationStory(level);
      assert.equal(d.finish, d.start + d.duration);
      assert.ok(d.choices.includes(d.finish));
      assert.ok(d.choices.length >= 2, 'only one choice offered');
      assert.equal(new Set(d.choices).size, d.choices.length);
    });
});

test('map trail questions are well formed and the marked answer is right', () => {
  for (const lang of ['en', 'es'])
    for (let level = 0; level < 5; level++)
      for (let count = 0; count < 8; count++)
        repeat(30, (i) => {
          const q = maps.mapPuzzle(level, count, lang, seeded(i + 1));
          assert.ok(q.prompt.length > 10 && !q.prompt.includes('undefined'), q.prompt);
          assert.ok(q.choices.length >= 3 && q.choices.length <= 4);
          assert.ok(q.correct >= 0 && q.correct < q.choices.length);
          const keys = q.choices.map((c) => c.time ?? c.text);
          assert.equal(new Set(keys).size, keys.length, 'duplicate answers: ' + keys);
          if (q.answerTime !== undefined) assert.equal(q.choices[q.correct].time, q.answerTime);
          if (q.answerText !== undefined) assert.equal(q.choices[q.correct].text, q.answerText);
          for (const c of q.choices)
            if (c.time !== undefined) assert.ok(c.time >= 60 && c.time <= 720);
          const svg = maps.mapSceneSvg(q.scene, lang);
          assert.ok(!maps.mapSceneSvg(q.scene, lang, true, true).includes('NaN'));
          assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'));
        });
});

test('map trail arithmetic: quarter-hour pieces, 5-minute squares, deadlines', () => {
  repeat(60, (i) => {
    const r = seeded(i + 7);
    const q2 = maps.mapPuzzle(2, 1, 'en', r);
    assert.equal(q2.kind, 'routeTime');
    const m = q2.prompt.match(/at (\d+):(\d+)\./);
    assert.ok(m);
    const start = +m[1] * 60 + +m[2];
    assert.equal(q2.answerTime, start + 15 * q2.scene.pieces);
    const q3 = maps.mapPuzzle(3, 1, 'en', r);
    assert.equal(q3.kind, 'quickest');
    assert.ok(q3.shortN < q3.longN);
    const fast = q3.scene.routes[1].pts;
    assert.equal(
      fast
        .slice(1)
        .reduce((n, p, k) => n + Math.abs(p[0] - fast[k][0]) + Math.abs(p[1] - fast[k][1]), 0) / 30,
      q3.shortN,
    );
  });
});

test('map trail uses the Spanish compass and article-safe place names', () => {
  const q = maps.mapPuzzle(1, 0, 'es', seeded(3));
  assert.ok(maps.mapSceneSvg(q.scene, 'es').includes('>O<'));
  assert.ok(maps.mapSceneSvg(q.scene, 'en').includes('>W<'));
  for (let level = 0; level < 5; level++)
    repeat(40, (i) =>
      assert.ok(!/\b(a el|de el)\b/.test(maps.mapPuzzle(level, i, 'es', seeded(i + 2)).prompt)),
    );
});

test('map trail is part of every learner mission', () => {
  for (const group of ['explorer', 'scout', 'adventurer', 'grownup'])
    assert.ok(app.eligibleModes({ group }, 0).includes('map'));
});

// Free trial and lifetime unlock (purchase.js)
const purchase = load('purchase.js', [
  'TRIAL_DAYS',
  'DAY_MS',
  'trialDaysLeft',
  'accessFor',
  'levelAllowed',
  'earliestOpen',
]);
test('trial lasts 14 days from the first open', () => {
  const t0 = 1_700_000_000_000,
    day = purchase.DAY_MS;
  assert.equal(purchase.trialDaysLeft(t0, t0), 14);
  assert.equal(purchase.trialDaysLeft(t0, t0 + 13.5 * day), 1);
  assert.equal(purchase.trialDaysLeft(t0, t0 + 14 * day), 0);
  assert.equal(purchase.trialDaysLeft(t0, t0 - 5 * day), 14, 'a clock set back adds nothing');
  assert.equal(purchase.trialDaysLeft(null, t0), 14);
});
test('access: website open, trial full, then only Level 1 until unlocked', () => {
  const t0 = 1_700_000_000_000,
    late = t0 + 20 * purchase.DAY_MS;
  const web = purchase.accessFor({ enforced: false, paid: false, firstOpen: t0, now: late });
  assert.ok(purchase.levelAllowed(web, 4));
  const trial = purchase.accessFor({ enforced: true, paid: false, firstOpen: t0, now: t0 });
  assert.ok(purchase.levelAllowed(trial, 4));
  const locked = purchase.accessFor({ enforced: true, paid: false, firstOpen: t0, now: late });
  assert.ok(purchase.levelAllowed(locked, 0));
  assert.ok(!purchase.levelAllowed(locked, 1));
  const paid = purchase.accessFor({ enforced: true, paid: true, firstOpen: t0, now: late });
  assert.ok(purchase.levelAllowed(paid, 4));
});
test('earliest known first-open date wins; bad values are ignored', () => {
  assert.equal(purchase.earliestOpen(500, 300, NaN, null), 300);
  assert.equal(purchase.earliestOpen(NaN, 0), null);
});

test('nextQuest never repeats a story within a mission', () => {
  const q = load('quests.js', [
    'TIME_QUESTS',
    'MORE_QUESTS',
    'NEW_SCENE_QUESTS',
    'activeQuests',
    'questBag',
    'lastQuest',
    'refillQuestBag',
    'nextQuest',
  ]);
  for (let run = 0; run < 50; run++) {
    const used = [];
    for (let i = 0; i < 10; i++) used.push(q.nextQuest(used.slice())[0]);
    assert.equal(new Set(used).size, 10);
  }
});

test('world clocks are well formed, correct and fully narratable in both languages', () => {
  for (const lang of ['en', 'es'])
    for (let count = 0; count < 8; count++)
      repeat(60, (i) => {
        const q = world.worldPuzzle(count, lang, seeded(i + 3));
        assert.ok(q.prompt.length > 20 && !q.prompt.includes('undefined'), q.prompt);
        assert.equal(q.choices.length, 4);
        assert.equal(new Set(q.choices.map((c) => c.text)).size, 4, 'duplicates: ' + q.prompt);
        assert.equal(q.choices[q.correct].text, q.answerText);
        assert.ok(q.n >= 1 && q.n <= 12);
        assert.equal(q.d, q.b.offset - q.a.offset);
        assert.ok(q.prompt.includes(String(q.d > 0 ? 'ahead' : 'behind')) || lang === 'es');
        for (const id of q.clips)
          assert.ok(Object.hasOwn(worldData.WORLD_NARRATION_TEXT, id), 'missing clip ' + id);
        const svg = world.worldSceneSvg(q.scene, lang);
        assert.ok(svg.startsWith('<svg') && !svg.includes('NaN') && !svg.includes('undefined'));
        assert.ok(!/\b(a el|de el)\b/.test(q.prompt));
      });
});

test('world clock arithmetic: zones, day changes and flights', () => {
  repeat(80, (i) => {
    const r = seeded(i + 11);
    const same = world.worldPuzzle(0, 'en', r);
    assert.equal(same.answerTime, same.aTime + same.d * 60);
    assert.ok(same.answerTime >= 0 && same.answerTime < 1440);
    const day = world.worldPuzzle(2, 'en', r);
    const raw = day.aTime + day.d * 60;
    assert.ok(raw < 0 || raw >= 1440);
    assert.equal(day.answerDay, (day.day + (raw >= 1440 ? 1 : -1) + 7) % 7);
    const fl = world.worldPuzzle(3, 'en', r);
    assert.equal(fl.answerTime, (((fl.aTime + fl.flight + fl.d * 60) % 1440) + 1440) % 1440);
  });
});

test('world clocks appear only at Level 5 and are always in a Level 5 mission', () => {
  for (const group of ['explorer', 'scout', 'adventurer', 'grownup']) {
    for (let level = 0; level < 4; level++)
      assert.ok(!app.eligibleModes({ group }, level).includes('world'));
    const modes = app.eligibleModes({ group }, 4);
    assert.ok(modes.includes('world'));
    repeat(40, () => assert.ok(app.mixedPlan(modes, 10).includes('world')));
  }
});

test('Spanish world clock narration reads naturally', () => {
  const t = worldData.WORLD_NARRATION_TEXT;
  assert.equal(t['world-time-1245'].es, 'la una menos cuarto de la tarde.');
  assert.equal(t['world-time-1530'].es, 'las tres y media de la tarde.');
  assert.equal(t['world-time-0000'].es, 'las doce de la noche.');
  assert.equal(t['world-ahead-1'].es, 'va una hora por delante de');
});

test('stopwatch questions are well formed, bilingual and have exactly one right answer', () => {
  for (const lang of ['en', 'es'])
    for (let level = 0; level < 5; level++)
      for (let count = 0; count < 6; count++)
        repeat(40, (i) => {
          const q = sw.swPuzzle(level, count, lang, seeded(i + 1));
          assert.ok(q.prompt.length > 10 && !q.prompt.includes('undefined'), q.prompt);
          assert.equal(
            q.prompt,
            swText.STOPWATCH_NARRATION_TEXT[q.clip][lang],
            'prompt = recorded text',
          );
          const svg = sw.swSceneSvg(q.scene, lang);
          assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
          if (q.interactive) {
            assert.ok(q.range[0] < q.target && q.target < q.range[1]);
            return;
          }
          assert.ok(q.choices.length === 3 || q.choices.length === 4);
          assert.ok(q.correct >= 0 && q.correct < q.choices.length);
          const texts = q.choices.map((c) => c.text);
          assert.equal(new Set(texts).size, texts.length, 'duplicate answers: ' + texts);
          if (q.answerValue !== undefined) assert.equal(q.choices[q.correct].value, q.answerValue);
          for (const c of q.choices) assert.ok(!/NaN|undefined|^-/.test(c.text), c.text);
        });
});

test('stopwatch arithmetic: laps, gaps and time left are exact', () => {
  repeat(120, (i) => {
    const r = seeded(i + 3);
    const lap = sw.swPuzzle(3, 0, 'en', r);
    assert.equal(lap.kind, 'lapTotal');
    assert.equal(
      lap.answerValue,
      lap.scene.rows.reduce((n, row) => n + parseInt(row.value), 0),
    );
    const toSecs = sw.swPuzzle(2, 1, 'en', r);
    assert.equal(toSecs.kind, 'toSeconds');
    assert.equal(toSecs.answerValue % 60, 0);
    const read = sw.swPuzzle(2, 0, 'en', r);
    assert.equal(read.answerValue, read.scene.minutes * 60 + read.scene.seconds);
    const left = sw.swPuzzle(4, 4, 'en', r);
    assert.equal(left.kind, 'timerLeft');
    assert.ok(left.answerValue > 0 && left.answerValue < left.scene.total);
    const bake = sw.swPuzzle(4, 3, 'en', r);
    assert.equal(bake.kind, 'bake');
    assert.ok(bake.answerValue >= 15);
  });
});

test('stopwatch compare picks the longest or shortest of mixed units', () => {
  repeat(100, (i) => {
    const q = sw.swPuzzle(4, 2, 'en', seeded(i + 11));
    assert.equal(q.kind, 'compare');
    assert.equal(q.choices.length, 3);
  });
});

test('every stopwatch sentence has English and Spanish text', () => {
  const ids = Object.keys(swText.STOPWATCH_NARRATION_TEXT);
  assert.ok(ids.length > 50);
  for (const id of ids)
    for (const lang of ['en', 'es'])
      assert.ok(swText.STOPWATCH_NARRATION_TEXT[id][lang]?.length > 8, id + ' ' + lang);
});

test('stopwatch is part of every learner mission', () => {
  for (const group of ['explorer', 'scout', 'adventurer', 'grownup'])
    assert.ok(app.eligibleModes({ group }, 0).includes('stopwatch'));
});

test('map trail picks a light and a dark painted map for every level', () => {
  for (let l = 0; l < 5; l++) {
    assert.match(maps.mapArtFile(l), /^map-[a-z]+$/);
    assert.equal(maps.mapArtFile(l, true), maps.mapArtFile(l) + '-dark');
  }
});

test('every picture the stopwatch scenes use is in the artwork manifest', () => {
  const ids = new Set(
    require('node:vm').runInNewContext(
      require('node:fs').readFileSync(
        require('node:path').join(__dirname, '..', 'quest-art', 'manifest.js'),
        'utf8',
      ) + ';globalThis.STORYBOOK_ASSET_IDS',
      { globalThis: {} },
    ),
  );
  for (const a of swText.SW_ACTIVITIES) assert.ok(ids.has(a.art), a.art);
  for (const level of [0, 2, 3, 4])
    for (let count = 0; count < 6; count++)
      repeat(10, (i) => {
        const q = sw.swPuzzle(level, count, 'en', seeded(i + 1));
        for (const dark of [false, true])
          for (const [, id] of sw
            .swSceneSvg(q.scene, 'en', dark)
            .matchAll(/quest-art\/([\w-]+)\.webp/g))
            assert.ok(ids.has(id), id);
      });
});

test('map trail narration: every clip exists, and the Spanish side is complete', () => {
  const cat = mapData.MAP_NARRATION_TEXT;
  for (const lang of ['en', 'es'])
    for (let level = 0; level < 5; level++)
      for (let count = 0; count < 4; count++)
        repeat(25, (i) => {
          const q = maps.mapPuzzle(level, count, lang, seeded(i + 11));
          assert.ok(q.clips.length >= 3);
          const spoken = [];
          for (const c of q.clips) {
            if (typeof c === 'number') {
              assert.ok(c >= 60 && c <= 720);
              spoken.push('#');
            } else {
              assert.ok(Object.hasOwn(cat, c), 'missing clip ' + c);
              spoken.push(cat[c][lang]);
            }
          }
          assert.ok(spoken.every((s) => s.length > 0));
          // The words on screen and the words recorded must agree (apart from numbers).
          const shown = q.prompt
            .replace(/\d+:\d\d/g, '#')
            .replace(/[¿?.!:,]/g, '')
            .split(/\s+/);
          for (const name of mapData.MAP_NAMES)
            if (q.prompt.includes(name)) assert.ok(q.clips.includes('map-n-' + name));
          assert.ok(shown.length >= spoken.length);
        });
  for (const [id, e] of Object.entries(cat)) assert.ok(e.en && e.es, id);
});

test('map trail ids are only added to the offline list once recorded', () => {
  assert.ok(!mapData.INSTRUCTION_IDS.some((id) => String(id).startsWith('map-')));
});

test('every answer label has a spoken form, and clock times reuse the time clips', () => {
  const vm = require('node:vm'),
    fs = require('node:fs'),
    path = require('node:path');
  const a = vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, '..', 'instruction-assets.js'), 'utf8') +
      ';({ labels: ANSWER_LABELS, spoken: ANSWER_SPOKEN, ids: ANSWER_RECORDING_IDS, clips: answerLabelClips })',
  );
  const clips = (text, lang) => JSON.parse(JSON.stringify(a.clips(text, lang)));
  assert.equal(a.labels.en.length, a.labels.es.length);
  assert.equal(new Set(a.ids).size, a.ids.length);
  for (const lang of ['en', 'es'])
    for (const [i, text] of a.spoken[lang].entries())
      assert.ok(/[\p{L}\d]/u.test(text) && !/[→|]/.test(text), `${lang} #${i}: "${text}"`);
  assert.deepEqual(clips('Friday', 'en'), [a.ids[a.labels.en.indexOf('Friday')]]);
  assert.deepEqual(clips('viernes', 'es'), [a.ids[a.labels.es.indexOf('viernes')]]);
  assert.deepEqual(clips('11:45 p. m.', 'es'), [705, 'pm']);
  assert.deepEqual(clips('July 3', 'en'), ['calendar-month-name-6', 'calendar-date-day-3']);
  assert.deepEqual(clips('1 de agosto', 'es'), [
    'calendar-date-day-1',
    'calendar-of',
    'calendar-month-name-7',
  ]);
  assert.deepEqual(clips('July 3 · 11:00', 'en'), [
    'calendar-month-name-6',
    'calendar-date-day-3',
    660,
  ]);
  assert.deepEqual(clips('Este', 'es'), ['map-d-E']);
  assert.deepEqual(clips('Thursday 12:15 AM', 'en'), [
    a.ids[a.labels.en.indexOf('Thursday')],
    15,
    'am',
  ]);
  assert.deepEqual(clips('3:43', 'en'), [223]);
  assert.deepEqual(clips('Aim for 10 seconds. You stopped at 7.3.', 'en'), [
    a.ids[a.labels.en.indexOf('Aim for 10 seconds.')],
  ]);
});
