// The character screen's only module script (bundled by Astro to /_astro/*.js; no inline code, so
// the CSP stays `script-src 'self'`). Without it everything still works as plain anchored sections.
//
// - Panels: one at a time, as a window over the game screen (a pop-up from the bottom on phones).
//   A tab (or any in-page link to a panel) opens it; ◂ ▸ or ←/→ step through the panels; Esc / ✕
//   close it and return focus. The menus stay usable. The URL hash follows, so #quests links and
//   the back button work.
// - Hotbar keyboard: ←/→ (and ↑/↓, Home/End) move between slots (roving tabindex); number keys
//   1–7 open the windows from anywhere.
// - In the scene: click Florian to talk (the about text, page by page), click Nala to play, click
//   the bookshelf, monitor, controller, drawers or server rack to open their window.
// - Conversations in speech bubbles attached to Florian: a welcome on the first visit (play, or
//   the classic site; public/theme.js remembers that), and a topic menu when you click him.
// - First quest: objective tracker and a reward toast. Its state is stored in localStorage, never
//   sent anywhere.
// - Typewriter for bubble lines and an easter egg (xyzzy or the Konami code). Both respect
//   prefers-reduced-motion.

const STORAGE_KEY = 'rpg-quest';
const OBJECTIVES = ['stats', 'quests', 'companion', 'recruit'];

interface QuestState {
  dismissed: boolean;
  done: string[];
  completed: boolean;
  /** null = not chosen yet: collapsed where the tracker would cover the room. */
  collapsed: boolean | null;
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
    collapsed: null,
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
// Keyboard: roving tabindex over the hotbar, number keys, Esc, ←/→ in an open window
// ---------------------------------------------------------------------------------------------

const lists = $$('[data-tablist]').map((list) => $$<HTMLAnchorElement>('[data-tab]', list));

/** Makes `target` its list's single tab stop. */
function rove(target: HTMLElement) {
  const list = lists.find((l) => l.includes(target as HTMLAnchorElement)) ?? [];
  for (const tab of list) tab.tabIndex = tab === target ? 0 : -1;
}

function initKeyboard() {
  for (const list of lists) list.forEach((tab, i) => (tab.tabIndex = i === 0 ? 0 : -1));

  for (const list of lists) {
    list.forEach((tab, i) => {
      tab.addEventListener('keydown', (event) => {
        let next: HTMLElement | undefined;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
          next = list[(i + 1) % list.length];
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
          next = list[(i - 1 + list.length) % list.length];
        else if (event.key === 'Home') next = list[0];
        else if (event.key === 'End') next = list.at(-1);
        else if (event.key === ' ') {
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
      if (current) closePanel();
      else closeBubble();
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
// Conversations: a speech bubble attached to Florian (rpg/Chat.astro). One short line at a time;
// click, Enter or ▼ goes on, and the last line shows the choices. A choice goes to another node,
// opens a panel (#id link) or ends the talk. Without JS the about text is a plain box instead.
// ---------------------------------------------------------------------------------------------

const bubble = $('[data-bubble]');
const bubbleBox = $('[data-bubble-box]');
const say = $('[data-bubble-say]');
const ghost = $('[data-bubble-ghost]');
const typed = $('[data-bubble-typed]');
const choices = $('[data-bubble-choices]');
const nextButton = $<HTMLButtonElement>('[data-bubble-next]');
const tracker = $('[data-tracker]');
const trackerList = $('#tracker-list');
const trackerToggle = $<HTMLButtonElement>('[data-tracker-toggle]');
const toast = $('[data-toast]');
let node: HTMLElement | null = null;
let lines: string[] = [];
let line = 0;
let finishTyping: (() => void) | null = null;

/** Starts a conversation node ("welcome", "talk", "who", …). */
function talkAbout(id: string, { focus = true } = {}) {
  const next = $(`[data-node="${id}"]`);
  if (!bubble || !next) return;
  if (current) closePanel({ updateHash: true });
  node = next;
  lines = $$('p', next).map((p) => p.textContent ?? '');
  bubble.hidden = false;
  bubble.dataset.node = id;
  showLine(0, focus);
}

function showLine(index: number, focus: boolean) {
  line = index;
  const last = index === lines.length - 1;
  choices?.replaceChildren();
  if (nextButton) nextButton.hidden = last;
  type(lines[index] ?? '', () => {
    if (!last || !node) return;
    choices?.replaceChildren(...$$('[data-choices] > *', node).map((c) => c.cloneNode(true)));
    if (focus) $('.choice', choices!)?.focus();
  });
  if (focus && !last) nextButton?.focus();
}

/** ▼ / a click on the bubble: finish the line being typed, else show the next one. */
function advance() {
  if (finishTyping) finishTyping();
  else if (line < lines.length - 1) showLine(line + 1, true);
}

function closeBubble() {
  if (!bubble || bubble.hidden) return;
  const hadFocus = bubble.contains(document.activeElement);
  finishTyping?.();
  bubble.hidden = true;
  if (bubble.dataset.node === 'welcome') {
    state.dismissed = true;
    saveState();
    renderQuest();
  }
  if (hadFocus) $(bubble.dataset.node === 'welcome' ? '[data-tab]' : '[data-talk]')?.focus();
}

function closeDialogs() {
  closeBubble();
}

/**
 * Types a line into the bubble. Screen readers get the whole line at once (live region); the
 * visible copy appears letter by letter over an invisible full copy, so the bubble doesn't grow
 * while typing. Florian moves while he talks. Reduced motion: the line appears at once.
 */
function type(text: string, done: () => void) {
  finishTyping?.();
  if (say) say.textContent = text;
  if (ghost) ghost.textContent = text;
  if (!typed) return done();
  if (reducedMotion.matches) {
    typed.textContent = text;
    return done();
  }
  typed.textContent = '';
  root.classList.add('talking');
  let shown = 0;
  const step = Math.max(1, Math.round(text.length / 60)); // ~1 s whatever the length
  const timer = window.setInterval(() => {
    shown += step;
    typed.textContent = text.slice(0, shown);
    if (shown >= text.length) finishTyping?.();
  }, 16);
  finishTyping = () => {
    clearInterval(timer);
    typed.textContent = text;
    root.classList.remove('talking');
    finishTyping = null;
    done();
  };
}

function renderQuest() {
  if (tracker) tracker.hidden = !state.dismissed || state.completed;
  for (const item of $$('[data-objective]')) {
    item.classList.toggle('done', state.done.includes(item.dataset.objective!));
  }
  if (trackerList && trackerToggle) {
    const collapsed = state.collapsed ?? coversRoom();
    trackerList.hidden = collapsed;
    trackerToggle.setAttribute('aria-expanded', String(!collapsed));
    const label = collapsed
      ? trackerToggle.dataset.labelExpand
      : trackerToggle.dataset.labelCollapse;
    trackerToggle.title = label ?? '';
    const hiddenLabel = $('.visually-hidden', trackerToggle);
    if (hiddenLabel) hiddenLabel.textContent = label ?? '';
  }
}

/** Whether the open tracker would cover the room's furniture (game screen, not much room). */
function coversRoom() {
  const room = $('.room')?.getBoundingClientRect();
  if (!tracker || !room || getComputedStyle(tracker).position !== 'absolute') return false;
  return tracker.getBoundingClientRect().left < room.right;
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
  // The bubble: ▼, a click anywhere on it (but not on a choice), ✕, and the choices.
  nextButton?.addEventListener('click', (event) => {
    event.stopPropagation();
    advance();
  });
  bubbleBox?.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('.choice, [data-bubble-close]')) advance();
  });
  $('[data-bubble-close]')?.addEventListener('click', closeBubble);
  choices?.addEventListener('click', (event) => {
    const choice = (event.target as Element).closest<HTMLElement>('[data-goto]');
    if (!choice) return; // links: #panel opens a window (closes the bubble), others navigate
    const to = choice.dataset.goto!;
    if (to === 'play') closeBubble();
    else talkAbout(to);
  });

  // Objects in the room that open a window (bookshelf, monitor, …).
  for (const spot of $$('[data-spot]')) spot.hidden = false;

  // Talking to Florian: what would you like to know?
  const talkButton = $<HTMLButtonElement>('[data-talk]');
  if (talkButton) {
    talkButton.hidden = false;
    talkButton.addEventListener('click', () => {
      state.talked = true;
      saveState();
      root.classList.add('talked');
      talkAbout(state.dismissed ? 'talk' : 'welcome');
    });
  }
  if (state.talked) root.classList.add('talked');

  // Nala: play (bark and a lap around the room).
  const petButton = $<HTMLButtonElement>('[data-pet]');
  if (petButton) {
    petButton.hidden = false;
    petButton.addEventListener('click', zoomies);
  }

  trackerToggle?.addEventListener('click', () => {
    state.collapsed = trackerList ? !trackerList.hidden : false;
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
  // First visit: Florian says hello (without taking focus from wherever the visitor is).
  if (!state.dismissed && !current) talkAbout('welcome', { focus: false });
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
