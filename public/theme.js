// Loaded as a classic blocking script in <head> on every page, so what it does applies before first
// paint. Without JS the site follows the OS theme and shows the game page's plain layout.
// - Dark/light toggle: a saved choice applies at once (no flash of the wrong theme).
// - Marks <html class="js">, so the character screen lays out its windows from the start (the module
//   script in /_astro/ then makes them work).
// - Game or classic site: a visitor who chose the classic site (a [data-view] link) gets it again
//   when they come back to the home page, unless the URL points into the game (#panel).
// - First visit to the game: marks <html class="boot"> so the title screen shows from the first
//   paint (the module script starts the game from there).
// - Closes a popover menu when a link inside it is followed (the classic site's phone menu).
// Choices live in localStorage only after a click; they are never sent anywhere.
(function () {
  var THEME = 'theme';
  var VIEW = 'view';
  var root = document.documentElement;
  root.classList.add('js');
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)');

  function load(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null; // private mode or blocked storage: just use the defaults
    }
  }

  function save(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      /* not persisted; still works for this page view */
    }
  }

  // Back to the classic site (game home pages only: /en/, /nl/).
  if (
    load(VIEW) === 'classic' &&
    root.classList.contains('game') &&
    !location.hash &&
    /^\/(en|nl)\/$/.test(location.pathname)
  ) {
    location.replace(location.pathname + 'cv/');
  }

  // First visit to the game's home page (no quest state yet, no #panel link): the title screen.
  if (
    root.classList.contains('game') &&
    /^\/(en|nl)\/$/.test(location.pathname) &&
    !location.hash
  ) {
    var quest = null;
    try {
      quest = JSON.parse(load('rpg-quest') || 'null');
    } catch (e) {
      quest = null;
    }
    if (!quest || !quest.dismissed) root.classList.add('boot');
  }

  function current() {
    return root.dataset.theme || (systemDark.matches ? 'dark' : 'light');
  }

  var saved = load(THEME);
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;

  document.addEventListener('DOMContentLoaded', function () {
    var buttons = document.querySelectorAll('[data-theme-toggle]');

    function sync() {
      var dark = String(current() === 'dark');
      for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute('aria-pressed', dark);
    }

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].hidden = false;
      buttons[i].addEventListener('click', function () {
        var next = current() === 'dark' ? 'light' : 'dark';
        root.dataset.theme = next;
        save(THEME, next);
        sync();
      });
    }

    systemDark.addEventListener('change', sync);
    sync();

    document.addEventListener('click', function (event) {
      if (!event.target.closest) return;
      // Remember game or classic.
      var view = event.target.closest('[data-view]');
      if (view) save(VIEW, view.getAttribute('data-view'));
      // The phone menu is a native popover; close it when a link inside it is followed.
      var link = event.target.closest('[popover] a');
      if (!link) return;
      var menu = link.closest('[popover]');
      if (menu.hidePopover && menu.matches(':popover-open')) menu.hidePopover();
    });
  });
})();
