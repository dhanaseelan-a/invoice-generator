/* =========================================================
   Home Screen UI
   ========================================================= */
window.App = window.App || {};

App.UIHome = {
  render: function () {
    var self = this;
    return App.DB.getAllInvoices().then(function (invoices) {
      var screen = document.getElementById('screen-home');
      var recent = invoices.slice(0, 5);
      var esc = App.Utils.escHtml;

      var recentHTML = '';
      if (recent.length > 0) {
        recentHTML = '<div class="recent-section"><h2>Recent Invoices</h2>';
        for (var i = 0; i < recent.length; i++) {
          var inv = recent[i];
          recentHTML += '<div class="recent-item" onclick="App.Router.go(\'preview\',\'' + inv.id + '\')">' +
            '<div class="recent-item-info">' +
            '<h4>#' + esc(inv.invoiceNumber || 'Draft') + ' — ' + esc(inv.customer.name || 'No Customer') + '</h4>' +
            '<p>' + App.Utils.formatDate(inv.invoiceDate) + '</p>' +
            '</div>' +
            '<div class="recent-item-amount">' + App.Utils.formatCurrency(inv.totalAmount) + '</div>' +
            '</div>';
        }
        recentHTML += '</div>';
      } else {
        recentHTML = '<div class="empty-state">' +
          '<div class="empty-icon">📄</div>' +
          '<p>No invoices yet.<br>Create your first invoice!</p></div>';
      }

      screen.innerHTML =
        '<div class="home-content">' +
          '<div class="home-title">TAX INVOICE GENERATOR</div>' +
          '<div class="home-subtitle">GST Billing Made Easy</div>' +

          '<div class="home-card" onclick="App.Router.go(\'form\')">' +
            '<div class="home-card-icon primary">➕</div>' +
            '<div class="home-card-text"><h3>New Invoice</h3><p>Create a new tax invoice</p></div>' +
          '</div>' +

          '<div class="home-card" onclick="App.Router.go(\'invoices\')">' +
            '<div class="home-card-icon green">📋</div>' +
            '<div class="home-card-text"><h3>All Invoices</h3>' +
            '<p>' + invoices.length + ' invoice' + (invoices.length !== 1 ? 's' : '') + ' saved</p></div>' +
          '</div>' +

          '<div class="home-card" onclick="App.Router.go(\'settings\')">' +
            '<div class="home-card-icon gray">⚙️</div>' +
            '<div class="home-card-text"><h3>Settings</h3><p>Business details &amp; preferences</p></div>' +
          '</div>' +

          recentHTML +
        '</div>';
    });
  }
};
