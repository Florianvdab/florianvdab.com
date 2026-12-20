// The character screen's only module script (bundled by Astro to /_astro/*.js; no inline code, so
// the CSP stays `script-src 'self'`). Without it everything still works as plain anchored sections.
//
// - Panels: one at a time, as a window over the game screen (a pop-up from the bottom on phones).
//   A tab (or any in-page link to a panel) opens it; ◂ ▸ or ←/→ step through the panels; Esc / ✕
//   close it and return focus. The menus stay usable. The URL hash follows, so #quests links and
//   the back button work.
// - Menu keyboard: ↑/↓ move between tabs in a list, ←/→ jump to the other list (roving tabindex);
//   number keys 1–7 open the panels from anywhere.
// - In the scene: click Florian to talk (the about text, page by page), click Nala to play, click
//   the bookshelf, monitor, controller, drawers or server rack to open their window.
// - First visit: a welcome under the room says what this is: Play, or go to the classic site
//   (public/theme.js remembers that choice). Then the first quest's objective tracker and a reward
//   toast. Its state is stored in localStorage, never sent anywhere.
// - Typewriter for dialogue lines and an easter egg (xyzzy or the Konami code). Both respect
//   prefers-reduced-motion.

const STORAGE_KEY = 'rpg-quest';
const OBJECTIVES = ['stats', 'quests', 'companion', 'recruit'];

interface QuestState {
  dismissed: boolean;
  done: string[];
  completed: boolean;
  collapsed: boolean;
  talked: boolean;
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) =>
  scope.querySelector<T & HTMLElement>(selector);
const $$ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = document) => [
  ...scope.querySelectorAll<T & HTMLElement>(selector),
];

function loadState(): QuestState {
  const fresh: QuestState = {
    dismissed: false,
    done: [],
    completed: false,
    collapsed: false,
    talked: false,
  };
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
// Panels: one window over the game screen
// ---------------------------------------------------------------------------------------------

const overlay = $('[data-panels]');
const panels = new Map($$('[data-panel]').map((panel) => [panel.id, panel]));
const order = [...panels.keys()];
const tabs = $$<HTMLAnchorElement>('[data-tab]');
let current: HTMLElement | null = null;
let returnTo: HTMLElement | null = null;

function setHash(id: string | null) {
  const url = id ? `#${id}` : location.pathname + location.search;
  if (id ? location.hash !== url : location.hash) history.pushState(null, '', url);
}

function openPanel(id: string, { focus = true, updateHash = true } = {}) {
  const panel = panels.get(id);
  if (!panel || panel === current) return;
  const active = document.activeElement as HTMLElement | null;
  if (active && !overlay?.contains(active)) returnTo = active;
  current?.classList.remove('is-open');
  current = panel;
  panel.classList.add('is-open');
  for (const tab of tabs) tab.setAttribute('aria-expanded', String(tab.dataset.tab === id));
  $('.panel-body', panel)?.scrollTo(0, 0);
  if (updateHash) setHash(id);
  tick(id);
  if (focus) panel.focus({ preventScroll: true });
}

function closePanel({ updateHash = true } = {}) {
  if (!current) return;
  current.classList.remove('is-open');
  current = null;
  for (const tab of tabs) tab.setAttribute('aria-expanded', 'false');
  if (updateHash) setHash(null);
  const target = returnTo && document.contains(returnTo) ? returnTo : null;
  returnTo = null;
  if (target) {
    if (target.dataset.tab) rove(target);
    target.focus({ preventScroll: true });
  }
}

/** Opens the previous/next panel, keeping focus on the same control in the new window. */
function step(delta: number, control?: string) {
  if (!current) return;
  const next = order[(order.indexOf(current.id) + delta + order.length) % order.length]!;
  openPanel(next, { focus: !control });
  if (control) $<HTMLElement>(control, panels.get(next)!)?.focus();
}

/** Opens whatever panel the URL hash names (on load, back/forward and typed hashes). */
function syncFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (panels.has(id)) openPanel(id, { updateHash: false });
  else closePanel({ updateHash: false });
}

function initPanels() {
  for (const tab of tabs) tab.setAttribute('aria-expanded', 'false');
  // As windows the panel bodies scroll on their own: keyboard users must be able to reach them.
  for (const body of $$('.panel-body')) body.tabIndex = 0;
  for (const controls of $$('[data-panel-controls]')) controls.hidden = false;
  for (const button of $$('[data-panel-close]'))
    button.addEventListener('click', () => closePanel());
  for (const button of $$('[data-panel-step]')) {
    const control = `[data-panel-step="${button.dataset.panelStep}"]`;
    button.addEventListener('click', () => step(Number(button.dataset.panelStep), control));
  }

  // Any in-page link to a panel (tabs, "Hire me", tracker objectives…) opens it; a second click
  // on the open panel's tab closes it.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    const id = link?.hash.slice(1);
    if (!link || !id || !panels.has(id)) return;
    event.preventDefault();
    closeDialogs();
    if (link.dataset.tab && current?.id === id) closePanel();
    else openPanel(id);
  });

  window.addEventListener('popstate', syncFromHash);
  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();
  // A #panel URL opens the panel; undo the browser's jump to the (formerly in-flow) anchor.
  if (panels.has(location.hash.slice(1))) {
    const top = () => window.scrollTo(0, 0);
    top();
    window.addEventListener('load', top, { once: true });
  }
}

// ---------------------------------------------------------------------------------------------
// Keyboard: roving tabindex over both menu lists, Esc, ←/→ in the overlay
// ---------------------------------------------------------------------------------------------

const lists = $$('[data-tablist]').map((list) => $$<HTMLAnchorElement>('[data-tab]', list));

/** Makes `target` its list's single tab stop. */
function rove(target: HTMLElement) {
  const list = lists.find((l) => l.includes(target as HTMLAnchorElement)) ?? [];
  for (const tab of list) tab.tabIndex = tab === target ? 0 : -1;
}

function initKeyboard() {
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
    const target = event.target as Element;
    if (event.key === 'Escape') {
      const dialog = target.closest<HTMLElement>('.scene-dialog.is-open');
      if (current) closePanel();
      else if (dialog) closeDialog(dialog);
      else closeDialogs();
      return;
    }
    // 1–7 open the panels in menu order (the same number again closes it).
    const number = Number(event.key);
    if (
      number >= 1 &&
      number <= order.length &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      if (target.closest('input, textarea, select, [contenteditable]')) return;
      const id = order[number - 1]!;
      closeDialogs();
      if (current?.id === id) closePanel();
      else openPanel(id);
      return;
    }
    // ←/→ step through the panels while focus is inside the open window.
    if (current && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      if (!current.contains(target)) return;
      if (target.closest('input, textarea, select, [contenteditable]')) return;
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
}

// ---------------------------------------------------------------------------------------------
// Dialogues under the room: the welcome (first quest) and talking to Florian
// ---------------------------------------------------------------------------------------------

const questDialog = $('#quest-dialog');
const aboutDialog = $('#about-dialog');
const tracker = $('[data-tracker]');
const trackerList = $('#tracker-list');
const trackerToggle = $<HTMLButtonElement>('[data-tracker-toggle]');
const toast = $('[data-toast]');
const pages = aboutDialog ? $$('[data-page]', aboutDialog) : [];
const next = $<HTMLButtonElement>('[data-next]');
const cta = $('[data-cta]');
let page = 0;

function showDialog(dialog: HTMLElement | null, { focus = false } = {}) {
  if (!dialog) return;
  for (const other of [questDialog, aboutDialog]) if (other && other !== dialog) hide(other);
  dialog.classList.add('is-open');
  if (dialog === questDialog) typewrite($('[data-typewriter]', dialog));
  if (focus) dialog.focus();
}

function hide(dialog: HTMLElement) {
  if (!dialog.classList.contains('is-open')) return;
  dialog.classList.remove('is-open');
  if (dialog === questDialog) {
    state.dismissed = true;
    saveState();
    renderQuest();
  }
}

/** Closes a dialogue and puts focus somewhere sensible if it was inside. */
function closeDialog(dialog: HTMLElement) {
  const hadFocus = dialog.contains(document.activeElement);
  hide(dialog);
  if (hadFocus) $(dialog === questDialog ? '[data-tab]' : '[data-talk]')?.focus();
}

function closeDialogs() {
  for (const dialog of [questDialog, aboutDialog]) if (dialog) closeDialog(dialog);
}

function showPage(index: number) {
  page = index;
  pages.forEach((p, i) => (p.hidden = i !== index));
  const last = index === pages.length - 1;
  if (next) next.hidden = last;
  if (cta) cta.hidden = !last;
  typewrite($('[data-typewriter]', pages[index]!));
}

function talk() {
  state.talked = true;
  saveState();
  root.classList.add('talked');
  for (const typed of $$('[data-typed]', aboutDialog!)) delete typed.dataset.typed;
  showDialog(aboutDialog, { focus: true });
  showPage(0);
}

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

function initDialogs() {
  for (const dialog of [questDialog, aboutDialog]) if (dialog) dialog.tabIndex = -1;
  for (const close of $$<HTMLButtonElement>('[data-dialog-close]')) {
    close.hidden = false;
    close.addEventListener('click', () =>
      closeDialog(close.closest<HTMLElement>('.scene-dialog')!),
    );
  }
  $('[data-play]')?.addEventListener('click', () => closeDialog(questDialog!));

  // Objects in the room that open a window (bookshelf, monitor, …).
  for (const spot of $$('[data-spot]')) spot.hidden = false;

  // Talking to Florian: the about text, page by page.
  const talkButton = $<HTMLButtonElement>('[data-talk]');
  if (talkButton) {
    talkButton.hidden = false;
    talkButton.addEventListener('click', talk);
  }
  if (state.talked) root.classList.add('talked');
  if (next) {
    next.hidden = false;
    next.addEventListener('click', () => {
      showPage(Math.min(page + 1, pages.length - 1));
      (page === pages.length - 1 ? $('a', cta!) : next)?.focus();
    });
  }
  // Start on page 1 without typing (the dialogue is still closed).
  pages.forEach((p, i) => (p.hidden = i !== 0));
  if (cta) cta.hidden = pages.length > 1;

  // Nala: play (bark and a lap around the room).
  const petButton = $<HTMLButtonElement>('[data-pet]');
  if (petButton) {
    petButton.hidden = false;
    petButton.addEventListener('click', zoomies);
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
  if (!state.dismissed && !current) showDialog(questDialog);
}

// ---------------------------------------------------------------------------------------------
// Typewriter: the text stays in the DOM (screen readers get it at once); an aria-hidden copy on
// top reveals it letter by letter. A click or key press finishes it.
// ---------------------------------------------------------------------------------------------

function typewrite(element: HTMLElement | null) {
  if (!element || reducedMotion.matches || element.dataset.typed) return;
  element.dataset.typed = 'true';
  const text = element.textContent ?? '';
  const copy = document.createElement('span');
  copy.className = 'typewriter';
  copy.setAttribute('aria-hidden', 'true');
  element.classList.add('typing');
  element.append(copy);
  let shown = 0;
  const step = Math.max(1, Math.round(text.length / 90)); // ~1.5 s whatever the length
  const box = element.closest('.dialogue');
  const finish = () => {
    clearInterval(timer);
    copy.remove();
    element.classList.remove('typing');
    document.removeEventListener('keydown', finish);
    box?.removeEventListener('click', finish);
  };
  const timer = window.setInterval(() => {
    shown += step;
    copy.textContent = text.slice(0, shown);
    if (shown >= text.length) finish();
  }, 16);
  document.addEventListener('keydown', finish);
  box?.addEventListener('click', finish);
}

// ---------------------------------------------------------------------------------------------
// Nala's zoomies: a click on her, "xyzzy" or the Konami code. With reduced motion she only barks.
// ---------------------------------------------------------------------------------------------

function zoomies() {
  root.classList.remove('nala-zoomies');
  void root.offsetWidth; // restart the animation
  root.classList.add('nala-zoomies');
  window.setTimeout(() => root.classList.remove('nala-zoomies'), 2600);
}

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
    if ((event.target as Element).closest('input, textarea, [contenteditable]')) return;
    typed.push(event.key.toLowerCase());
    typed.splice(0, typed.length - 10);
    if (
      codes.some((code) => code.every((key, i) => typed[typed.length - code.length + i] === key))
    ) {
      typed.length = 0;
      zoomies();
    }
  });
}

initPanels();
initKeyboard();
initDialogs();
initEasterEgg();

export {};
