// The character screen's only module script (bundled by Astro to /_astro/*.js; no inline code, so
// the CSP stays `script-src 'self'`). Without it everything still works as plain anchored sections.
//
// - Panels: a tab opens its panel (one per side), Esc / ✕ / back closes it and returns focus to the
//   tab; the URL hash follows, so #quests links and the back button work.
// - Keyboard: ↑/↓ move between tabs in a list, ←/→ jump to the other list (roving tabindex).
// - First quest (docs/RPG-PLAN.md §4a): dialogue with three choices, objective tracker, a reward
//   toast. Its state is the only thing stored (localStorage, never sent anywhere).
// - Typewriter for the quest line, and an easter egg (xyzzy or the Konami code). Both respect
//   prefers-reduced-motion.

type Side = 'left' | 'right';

const STORAGE_KEY = 'rpg-quest';
const OBJECTIVES = ['stats', 'quests', 'companion', 'guild'];

interface QuestState {
  dismissed: boolean;
  done: string[];
  completed: boolean;
  collapsed: boolean;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) =>
  scope.querySelector<T & HTMLElement>(selector);
const $$ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) => [
  ...scope.querySelectorAll<T & HTMLElement>(selector),
];

function loadState(): QuestState {
  const fresh: QuestState = { dismissed: false, done: [], completed: false, collapsed: false };
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') };
  } catch {
    return fresh; // blocked storage or bad JSON: start over, nothing breaks
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* not persisted; the quest still works for this page view */
  }
}

const state = loadState();

// ---------------------------------------------------------------------------------------------
// Panels
// ---------------------------------------------------------------------------------------------

const panels = new Map($$('[data-panel]').map((panel) => [panel.id, panel]));
const tabs = $$<HTMLAnchorElement>('[data-tab]');
const openOn: Record<Side, HTMLElement | null> = { left: null, right: null };
let lastOpened: HTMLElement | null = null;
const narrow = window.matchMedia('(max-width: 63.99rem)');

const sideOf = (panel: HTMLElement) => panel.dataset.side as Side;
const tabFor = (id: string) => tabs.find((tab) => tab.dataset.tab === id);

function setHash(id: string | null) {
  const url = id ? `#${id}` : location.pathname + location.search;
  if (id ? location.hash !== url : location.hash) history.pushState(null, '', url);
}

function syncSheetLock() {
  root.classList.toggle('sheet-open', narrow.matches && Boolean(openOn.left || openOn.right));
}

function openPanel(id: string, { focus = true, updateHash = true } = {}) {
  const panel = panels.get(id);
  if (!panel) return;
  const side = sideOf(panel);
  // On phones only one sheet is visible at a time, so close the other side too.
  for (const s of narrow.matches ? (['left', 'right'] as Side[]) : [side]) {
    if (openOn[s] && openOn[s] !== panel) closePanel(openOn[s]!, { updateHash: false });
  }
  openOn[side] = panel;
  lastOpened = panel;
  panel.classList.add('is-open');
  tabFor(id)?.setAttribute('aria-expanded', 'true');
  if (updateHash) setHash(id);
  syncSheetLock();
  tick(id);
  if (focus) panel.focus({ preventScroll: true });
}

function closePanel(panel: HTMLElement, { updateHash = true, returnFocus = false } = {}) {
  const side = sideOf(panel);
  if (openOn[side] !== panel) return;
  openOn[side] = null;
  panel.classList.remove('is-open');
  const tab = tabFor(panel.id);
  tab?.setAttribute('aria-expanded', 'false');
  if (lastOpened === panel) lastOpened = openOn.left ?? openOn.right;
  if (updateHash && location.hash === `#${panel.id}`) setHash(lastOpened?.id ?? null);
  syncSheetLock();
  if (returnFocus && tab) {
    rove(tab);
    tab.focus();
  }
}

/** Opens whatever panel the URL hash names (on load, back/forward and typed hashes). */
function syncFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (panels.has(id)) {
    if (!panels.get(id)!.classList.contains('is-open')) openPanel(id, { updateHash: false });
  } else {
    for (const panel of [openOn.left, openOn.right])
      if (panel) closePanel(panel, { updateHash: false });
  }
}

function initPanels() {
  for (const button of $$('[data-close]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      const panel = button.closest<HTMLElement>('[data-panel]');
      if (panel) closePanel(panel, { returnFocus: true });
    });
  }
  for (const tab of tabs) tab.setAttribute('aria-expanded', 'false');
  // As panels, the bodies scroll on their own: make them reachable for keyboard scrolling.
  for (const body of $$('.panel-body')) body.tabIndex = 0;

  // Any in-page link to a panel (tabs, "Hire me", tracker objectives, …) opens it instead of jumping.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = link?.hash.slice(1);
    if (!link || !id || !panels.has(id) || link.dataset.choice) return;
    event.preventDefault();
    const panel = panels.get(id)!;
    if (link.dataset.tab && panel.classList.contains('is-open')) closePanel(panel);
    else openPanel(id);
  });

  window.addEventListener('popstate', syncFromHash);
  window.addEventListener('hashchange', syncFromHash);
  narrow.addEventListener('change', syncSheetLock);
  syncFromHash();
  // A #panel URL opens the panel in place; undo the browser's jump to the (formerly in-flow) anchor.
  if (panels.has(location.hash.slice(1))) {
    const top = () => window.scrollTo(0, 0);
    top();
    window.addEventListener('load', top, { once: true });
  }
}

// ---------------------------------------------------------------------------------------------
// Keyboard: roving tabindex over both tab lists
// ---------------------------------------------------------------------------------------------

const lists = $$('[data-tablist]').map((list) => $$<HTMLAnchorElement>('[data-tab]', list));

/** Makes `target` its list's single tab stop. */
function rove(target: HTMLElement) {
  const list = lists.find((l) => l.includes(target as HTMLAnchorElement)) ?? [];
  for (const tab of list) tab.tabIndex = tab === target ? 0 : -1;
}

function initKeyboard() {
  // One tab stop per list: the first tab of each.
  for (const list of lists) list.forEach((tab, i) => (tab.tabIndex = i === 0 ? 0 : -1));

  for (const [l, list] of lists.entries()) {
    list.forEach((tab, i) => {
      tab.addEventListener('keydown', (event) => {
        let next: HTMLElement | undefined;
        if (event.key === 'ArrowDown') next = list[(i + 1) % list.length];
        else if (event.key === 'ArrowUp') next = list[(i - 1 + list.length) % list.length];
        else if (event.key === 'Home') next = list[0];
        else if (event.key === 'End') next = list.at(-1);
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          const other = lists[l === 0 ? 1 : 0];
          if (other) next = other[Math.min(i, other.length - 1)];
        } else if (event.key === ' ') {
          event.preventDefault();
          tab.click();
          return;
        }
        if (!next) return;
        event.preventDefault();
        rove(next);
        next.focus();
      });
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const target = event.target as Element;
    if (dialog && dialog.contains(target) && !dialog.hidden) {
      dismissDialog();
      return;
    }
    const panel = target.closest<HTMLElement>('[data-panel].is-open') ?? lastOpened;
    if (panel) closePanel(panel, { returnFocus: true });
  });
}

// ---------------------------------------------------------------------------------------------
// The first quest: dialogue, tracker, reward toast
// ---------------------------------------------------------------------------------------------

const dialog = $('#quest-dialog');
const tracker = $('[data-tracker]');
const trackerList = $('#tracker-list');
const trackerToggle = $<HTMLButtonElement>('[data-tracker-toggle]');
const toast = $('[data-toast]');
const reopen = $<HTMLButtonElement>('[data-quest-reopen]');

function renderQuest() {
  if (tracker) tracker.hidden = !state.dismissed || state.completed;
  for (const item of $$('[data-objective]')) {
    item.classList.toggle('done', state.done.includes(item.dataset.objective!));
  }
  if (trackerList && trackerToggle) {
    trackerList.hidden = state.collapsed;
    trackerToggle.setAttribute('aria-expanded', String(!state.collapsed));
    const label = state.collapsed
      ? trackerToggle.dataset.labelExpand
      : trackerToggle.dataset.labelCollapse;
    trackerToggle.title = label ?? '';
    const hiddenLabel = $('.visually-hidden', trackerToggle);
    if (hiddenLabel) hiddenLabel.textContent = label ?? '';
  }
}

function showDialog({ focus = false } = {}) {
  if (!dialog) return;
  dialog.hidden = false;
  dialog.classList.add('is-open');
  typewrite($('[data-typewriter]', dialog));
  if (focus) dialog.focus();
}

function dismissDialog() {
  if (!dialog) return;
  const hadFocus = dialog.contains(document.activeElement);
  dialog.classList.remove('is-open');
  dialog.hidden = true;
  state.dismissed = true;
  saveState();
  renderQuest();
  if (hadFocus) reopen?.focus();
}

function tick(panelId: string) {
  if (!OBJECTIVES.includes(panelId) || state.done.includes(panelId) || state.completed) return;
  state.done.push(panelId);
  if (OBJECTIVES.every((o) => state.done.includes(o))) {
    state.completed = true;
    showToast();
  }
  saveState();
  renderQuest();
}

function showToast() {
  if (!toast) return;
  toast.hidden = false;
  toast.classList.add('is-shown');
}

function initQuest() {
  if (!dialog) return;
  dialog.tabIndex = -1;
  const close = $<HTMLButtonElement>('[data-quest-close]', dialog);
  if (close) {
    close.hidden = false;
    close.addEventListener('click', dismissDialog);
  }
  if (reopen) {
    reopen.hidden = false;
    reopen.addEventListener('click', () => showDialog({ focus: true }));
  }
  for (const choice of $$<HTMLAnchorElement>('[data-choice]', dialog)) {
    choice.addEventListener('click', (event) => {
      const kind = choice.dataset.choice;
      // The recruiter's link downloads the CV (default action) and opens the quest log.
      if (kind !== 'recruiter') event.preventDefault();
      dismissDialog();
      if (kind === 'recruiter') openPanel('quests');
      if (kind === 'website') openPanel('guild');
    });
  }
  trackerToggle?.addEventListener('click', () => {
    state.collapsed = !state.collapsed;
    saveState();
    renderQuest();
  });
  for (const button of $$('[data-toast-close]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      toast?.classList.remove('is-shown');
      if (toast) toast.hidden = true;
    });
  }
  renderQuest();
  if (!state.dismissed) showDialog();
}

// ---------------------------------------------------------------------------------------------
// Typewriter: the text stays in the DOM (screen readers get it at once); an aria-hidden copy on
// top reveals it letter by letter. A click or key press finishes it.
// ---------------------------------------------------------------------------------------------

function typewrite(element: HTMLElement | null) {
  if (!element || reducedMotion.matches || element.dataset.typed) return;
  element.dataset.typed = 'true';
  const text = element.textContent ?? '';
  const overlay = document.createElement('span');
  overlay.className = 'typewriter';
  overlay.setAttribute('aria-hidden', 'true');
  element.classList.add('typing');
  element.append(overlay);
  let shown = 0;
  const step = Math.max(1, Math.round(text.length / 90)); // ~1.5 s whatever the length
  const finish = () => {
    clearInterval(timer);
    overlay.remove();
    element.classList.remove('typing');
    document.removeEventListener('keydown', finish);
    element.closest('.dialogue')?.removeEventListener('click', finish);
  };
  const timer = window.setInterval(() => {
    shown += step;
    overlay.textContent = text.slice(0, shown);
    if (shown >= text.length) finish();
  }, 16);
  document.addEventListener('keydown', finish);
  element.closest('.dialogue')?.addEventListener('click', finish);
}

// ---------------------------------------------------------------------------------------------
// Easter egg: type "xyzzy" or the Konami code and Nala barks and runs a lap.
// ---------------------------------------------------------------------------------------------

function initEasterEgg() {
  const codes = [
    ['x', 'y', 'z', 'z', 'y'],
    [
      'arrowup',
      'arrowup',
      'arrowdown',
      'arrowdown',
      'arrowleft',
      'arrowright',
      'arrowleft',
      'arrowright',
      'b',
      'a',
    ],
  ];
  const typed: string[] = [];
  document.addEventListener('keydown', (event) => {
    const target = event.target as Element;
    if (target.closest('input, textarea, [contenteditable]')) return;
    typed.push(event.key.toLowerCase());
    typed.splice(0, typed.length - 10);
    if (
      codes.some((code) => code.every((key, i) => typed[typed.length - code.length + i] === key))
    ) {
      typed.length = 0;
      root.classList.remove('nala-zoomies');
      void root.offsetWidth; // restart the animation
      root.classList.add('nala-zoomies');
      window.setTimeout(() => root.classList.remove('nala-zoomies'), 2600);
    }
  });
}

initPanels();
initKeyboard();
initQuest();
initEasterEgg();
export {};
