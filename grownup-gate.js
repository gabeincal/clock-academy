'use strict';
/* Grown-up gate (Apple Kids Category, guideline 1.3).
   Anything that leaves the app, asks for a rating, or involves money must call
   GrownUpGate.ask() first and only continue when it resolves to true.

   The gate shows four digits written out in words and asks for them as numbers. Reading and
   typing them takes more than a young child can do, and the digits change every time.
   Nothing is stored or sent anywhere.

   Usage:  if (await GrownUpGate.ask({ language, tr })) openTheThing();
   `tr` is the app's translate function; `language` is 'en' or 'es'. */
(function () {
  const WORDS = {
    en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'],
    es: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'],
  };
  const LENGTH = 4;

  /** Random digits with no repeated neighbours (easier to read aloud, harder to guess). */
  function makeChallenge(random = Math.random) {
    const digits = [];
    while (digits.length < LENGTH) {
      const d = Math.floor(random() * 10);
      if (d !== digits[digits.length - 1]) digits.push(d);
    }
    return digits;
  }
  const answerOf = (digits) => digits.join('');
  const wordsOf = (digits, language) =>
    digits.map((d) => WORDS[language === 'es' ? 'es' : 'en'][d]).join(', ');

  let open = null;
  function ask({ language = 'en', tr = (s) => s } = {}) {
    if (open) return open;
    open = new Promise((resolve) => {
      const dialog = document.createElement('dialog');
      dialog.className = 'journeyDialog grownupGate';
      dialog.setAttribute('aria-labelledby', 'grownupGateTitle');
      const title = document.createElement('h2');
      title.id = 'grownupGateTitle';
      title.textContent = tr('Grown-ups only');
      const prompt = document.createElement('p');
      const words = document.createElement('p');
      words.className = 'grownupGateWords';
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'numeric';
      input.autocomplete = 'off';
      input.maxLength = LENGTH;
      input.setAttribute('aria-label', tr('Type the numbers'));
      const error = document.createElement('p');
      error.className = 'grownupGateError';
      error.setAttribute('role', 'status');
      const ok = document.createElement('button');
      ok.type = 'submit';
      ok.className = 'primary';
      ok.textContent = tr('Continue');
      const cancel = document.createElement('button');
      cancel.type = 'button';
      cancel.textContent = tr('Cancel');
      const form = document.createElement('form');
      form.append(title, prompt, words, input, error, ok, cancel);
      dialog.append(form);

      let digits;
      const next = () => {
        digits = makeChallenge();
        prompt.textContent = tr('Ask a grown-up to type these numbers:');
        words.textContent = wordsOf(digits, language);
        input.value = '';
      };
      let passed = false;
      form.onsubmit = (e) => {
        e.preventDefault();
        if (input.value.trim() === answerOf(digits)) {
          passed = true;
          dialog.close();
        } else {
          error.textContent = tr('Not quite. Here are new numbers.');
          next();
          input.focus();
        }
      };
      cancel.onclick = () => dialog.close();
      dialog.addEventListener('close', () => {
        dialog.remove();
        open = null;
        resolve(passed);
      });
      next();
      document.body.append(dialog);
      dialog.showModal();
      input.focus();
    });
    return open;
  }

  const api = { ask, makeChallenge, answerOf, wordsOf, LENGTH };
  window.GrownUpGate = api;
})();
