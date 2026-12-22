'use strict';
/*
 * Free trial and one-time "lifetime unlock" (iOS app only).
 *
 * - The first 14 days give access to everything.
 * - After that, Level 1 stays free; the other levels need the unlock.
 * - The unlock is a single non-consumable in-app purchase (ClockPurchase plugin in
 *   SceneDelegate.swift, StoreKit 2). Its price is set in App Store Connect, not here.
 * - A grown-up check comes before the purchase screen.
 * - The website has no plugin, so everything is open there and none of this shows.
 *
 * The first-open date is also checked against the date Apple recorded for the first
 * download, so deleting and reinstalling the app does not restart the trial.
 */
const TRIAL_DAYS = 14,
  DAY_MS = 86400000,
  FIRST_OPEN_KEY = 'clock-academy-first-open',
  UNLOCK_KEY = 'clock-academy-unlocked';

/** Whole days of trial left (rounded up), counted from the first open. */
function trialDaysLeft(firstOpen, now, days = TRIAL_DAYS) {
  if (!Number.isFinite(firstOpen)) return days;
  // A clock set back never gives extra time: the trial is counted from the first open.
  const used = Math.max(0, now - firstOpen);
  return Math.max(0, Math.ceil((days * DAY_MS - used) / DAY_MS));
}

/** What the learner may use right now. `enforced` is false on the website. */
function accessFor({ enforced, paid, firstOpen, now }) {
  if (!enforced) return { full: true, kind: 'free', daysLeft: 0 };
  if (paid) return { full: true, kind: 'unlocked', daysLeft: 0 };
  const daysLeft = trialDaysLeft(firstOpen, now);
  return daysLeft > 0
    ? { full: true, kind: 'trial', daysLeft }
    : { full: false, kind: 'locked', daysLeft: 0 };
}

/** Level numbers start at 0 (Level 1). Level 1 is always free. */
function levelAllowed(access, level) {
  return access.full || level === 0;
}

/** Earliest of the dates we know for the first open (milliseconds), or null. */
function earliestOpen(...dates) {
  const valid = dates.filter((d) => Number.isFinite(d) && d > 0);
  return valid.length ? Math.min(...valid) : null;
}

let purchaseState = {
  firstOpen: null,
  paid: false,
  price: null,
  busy: false,
};

function purchasePlugin() {
  return window.Capacitor?.isNativePlatform?.() && window.Capacitor?.getPlatform?.() === 'ios'
    ? window.Capacitor?.Plugins?.ClockPurchase
    : null;
}
function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}
function currentAccess(now = Date.now()) {
  return accessFor({
    enforced: !!purchasePlugin(),
    paid: purchaseState.paid,
    firstOpen: purchaseState.firstOpen,
    now,
  });
}
function mayPlayLevel(l) {
  return levelAllowed(currentAccess(), l);
}

/** Loads what the app remembers; runs at start-up, before the first screen. */
function initPurchase() {
  if (!purchasePlugin()) return;
  const stored = Number(readStored(FIRST_OPEN_KEY));
  purchaseState.firstOpen = earliestOpen(stored) ?? Date.now();
  if (!(stored > 0)) persist(FIRST_OPEN_KEY, String(purchaseState.firstOpen));
  purchaseState.paid = readStored(UNLOCK_KEY) === '1';
}

function setPaid(paid) {
  purchaseState.paid = paid;
  persist(UNLOCK_KEY, paid ? '1' : '0');
}

/** Asks the App Store what this person owns. Failures keep what we already know. */
async function refreshPurchase() {
  const plugin = purchasePlugin();
  if (!plugin?.status) return;
  try {
    const s = await plugin.status();
    const first = earliestOpen(purchaseState.firstOpen, Number(s?.installDate));
    if (first !== purchaseState.firstOpen) {
      purchaseState.firstOpen = first;
      persist(FIRST_OPEN_KEY, String(first));
    }
    if (typeof s?.entitled === 'boolean') setPaid(s.entitled);
    if (typeof s?.price === 'string') purchaseState.price = s.price;
  } catch (e) {}
  renderAccessNote();
}

function renderAccessNote() {
  const note = document.getElementById('accessNote');
  if (!note) return;
  const access = currentAccess();
  const show = access.kind === 'trial' || access.kind === 'locked';
  note.classList.toggle('hidden', !show);
  if (!show) return;
  document.getElementById('accessNoteText').textContent =
    access.kind === 'locked'
      ? tr('Free trial ended · Level 1 stays free')
      : access.daysLeft === 1
        ? tr('Free trial: 1 day left')
        : tr('Free trial: {n} days left', { n: access.daysLeft });
}

const paywallViews = ['paywallIntro', 'paywallBuy'];
function paywallView(id) {
  for (const v of paywallViews) document.getElementById(v).classList.toggle('hidden', v !== id);
}
function paywallMessage(text) {
  const m = document.getElementById('paywallMessage');
  m.textContent = text || '';
  m.classList.toggle('hidden', !text);
}

/** Opens the unlock dialog on its first, child-friendly screen (no price, no buying). */
function showPaywall() {
  const dialog = document.getElementById('paywallDialog');
  if (!dialog || dialog.open) return;
  const locked = currentAccess().kind === 'locked';
  document.getElementById('paywallIntroTitle').textContent = locked
    ? tr('Your free trial has ended')
    : tr('Unlock Kailuna Academy');
  document.getElementById('paywallIntroText').textContent = locked
    ? tr('Level 1 stays free. To keep playing every level and every new game, ask a grown-up.')
    : tr('Ask a grown-up to unlock every level and every new game, for good.');
  paywallMessage('');
  paywallView('paywallIntro');
  dialog.showModal();
}
function closePaywall() {
  const dialog = document.getElementById('paywallDialog');
  if (dialog?.open) dialog.close();
}

async function askGrownUpToBuy() {
  const ok = await window.GrownUpGate.ask({ language, tr });
  if (ok) openPurchaseScreen();
}
async function openPurchaseScreen() {
  paywallMessage('');
  paywallView('paywallBuy');
  syncBuyButton();
  if (purchaseState.price === null) {
    await refreshPurchase();
    syncBuyButton();
  }
}
function syncBuyButton() {
  const b = document.getElementById('paywallBuyButton');
  b.textContent = purchaseState.price
    ? tr('Unlock for {price}', { price: purchaseState.price })
    : tr('Unlock');
  b.disabled = purchaseState.busy;
  document.getElementById('paywallRestore').disabled = purchaseState.busy;
}

function purchaseDone() {
  closePaywall();
  renderAccessNote();
  if (
    typeof renderJourney === 'function' &&
    !document.getElementById('journeyScreen').classList.contains('hidden')
  )
    renderJourney();
  const overlay = document.getElementById('successOverlay');
  if (overlay) {
    document.getElementById('successMessage').textContent = tr(
      'Thank you! Kailuna Academy is unlocked.',
    );
    overlay.classList.remove('hidden');
    setTimeout(() => overlay.classList.add('hidden'), 2600);
  }
}

async function runPurchase(action) {
  const plugin = purchasePlugin();
  if (!plugin?.[action] || purchaseState.busy) {
    if (!plugin?.[action]) paywallMessage(tr('Purchases are not available right now.'));
    return;
  }
  purchaseState.busy = true;
  syncBuyButton();
  paywallMessage('');
  try {
    const r = await plugin[action]();
    if (r?.entitled === true || r?.status === 'success') {
      setPaid(true);
      purchaseDone();
    } else if (r?.status === 'pending') {
      paywallMessage(tr('Waiting for approval. Kailuna Academy will unlock when it is approved.'));
    } else if (r?.status === 'cancelled') {
      paywallMessage('');
    } else if (action === 'restore') {
      paywallMessage(tr('No earlier purchase was found for this Apple account.'));
    } else {
      paywallMessage(tr('The purchase could not be completed. Please try again.'));
    }
  } catch (e) {
    paywallMessage(tr('The purchase could not be completed. Please try again.'));
  }
  purchaseState.busy = false;
  syncBuyButton();
}

function initPaywall() {
  const $p = (id) => document.getElementById(id);
  $p('paywallAsk').onclick = askGrownUpToBuy;
  $p('paywallLater').onclick = closePaywall;
  $p('paywallBuyButton').onclick = () => runPurchase('purchase');
  $p('paywallRestore').onclick = () => runPurchase('restore');
  $p('paywallClose').onclick = closePaywall;
  $p('accessNoteButton').onclick = showPaywall;
  // Pick up purchases made elsewhere (Family Sharing, Ask to Buy approvals) on return.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshPurchase();
  });
}

initPurchase();
