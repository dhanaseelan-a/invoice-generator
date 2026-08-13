/* =========================================================
   Main App Controller & Hash-based Router
   ========================================================= */
window.App = window.App || {};

App.Router = {
  routes: {
    home:     { screen: 'screen-home',     nav: 'nav-home',     init: function ()  { return App.UIHome.render(); } },
    form:     { screen: 'screen-form',     nav: 'nav-new',      init: function (id) { return App.UIForm.init(id); } },
    preview:  { screen: 'screen-preview',  nav: null,           init: function (id) { return App.UIPreview.init(id); } },
    invoices: { screen: 'screen-invoices', nav: 'nav-invoices', init: function ()  { return App.UIInvoices.render(); } },
    settings: { screen: 'screen-settings', nav: 'nav-settings', init: function ()  { return App.UISettings.render(); } }
  },

  go: function (route, param) {
    window.location.hash = param ? route + '/' + param : route;
  },

  handleRoute: function () {
    var hash = window.location.hash.slice(1) || 'home';
    var parts = hash.split('/');
    var route = parts[0];
    var param = parts.slice(1).join('/') || null;

    var cfg = this.routes[route];
    if (!cfg) { this.go('home'); return; }

    /* Hide all screens, show target */
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
    var target = document.getElementById(cfg.screen);
    if (target) target.classList.add('active');

    /* Update bottom nav highlight */
    var navItems = document.querySelectorAll('.nav-item');
    for (var j = 0; j < navItems.length; j++) navItems[j].classList.remove('active');
    if (cfg.nav) {
      var activeNav = document.getElementById(cfg.nav);
      if (activeNav) activeNav.classList.add('active');
    }

    /* Show/hide bottom nav for preview */
    var bottomNav = document.getElementById('bottom-nav');
    var appEl = document.getElementById('app');
    if (route === 'preview') {
      bottomNav.style.display = 'none';
      appEl.classList.add('no-nav');
    } else {
      bottomNav.style.display = '';
      appEl.classList.remove('no-nav');
    }

    /* Scroll to top */
    window.scrollTo(0, 0);

    /* Initialize the screen */
    if (cfg.init) cfg.init(param);
  }
};

/* ---- Boot ---- */
document.addEventListener('DOMContentLoaded', function () {
  // Ensure DB is ready
  App.DB.getAllInvoices().then(function () {
    // Start routing
    window.addEventListener('hashchange', function () {
      App.Router.handleRoute();
    });
    App.Router.handleRoute();
  }).catch(function (err) {
    console.error('DB init error:', err);
    // Still try to render
    App.Router.handleRoute();
  });
});
