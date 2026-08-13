/* =========================================================
   Invoices List Screen
   ========================================================= */
window.App = window.App || {};

App.UIInvoices = {
  searchQuery: '',

  render: function () {
    var self = this;
    return App.DB.getAllInvoices().then(function (invoices) {
      var screen = document.getElementById('screen-invoices');
      var esc = App.Utils.escHtml;
      var fc = App.Utils.formatCurrency;

      // Filter
      if (self.searchQuery) {
        var q = self.searchQuery.toLowerCase();
        invoices = invoices.filter(function (inv) {
          return (inv.invoiceNumber || '').toLowerCase().indexOf(q) !== -1 ||
                 (inv.customer.name || '').toLowerCase().indexOf(q) !== -1;
        });
      }

      var listHTML = '';
      if (invoices.length === 0) {
        listHTML = '<div class="empty-state"><div class="empty-icon">📄</div>' +
          '<p>' + (self.searchQuery ? 'No invoices match your search' : 'No invoices saved yet') + '</p></div>';
      } else {
        for (var i = 0; i < invoices.length; i++) {
          var inv = invoices[i];
          listHTML +=
            '<div class="invoice-list-item">' +
              '<div class="invoice-list-top">' +
                '<h3>#' + esc(inv.invoiceNumber || 'Draft') + '</h3>' +
                '<span class="amount">' + fc(inv.totalAmount) + '</span>' +
              '</div>' +
              '<div class="invoice-list-bottom">' +
                '<p>' + esc(inv.customer.name || 'No Customer') + ' · ' + App.Utils.formatDate(inv.invoiceDate) + '</p>' +
                '<div class="invoice-list-actions">' +
                  '<button title="View" onclick="event.stopPropagation();App.Router.go(\'preview\',\'' + inv.id + '\')">👁️</button>' +
                  '<button title="Edit" onclick="event.stopPropagation();App.Router.go(\'form\',\'' + inv.id + '\')">✏️</button>' +
                  '<button title="Duplicate" onclick="event.stopPropagation();App.UIInvoices.duplicate(\'' + inv.id + '\')">📋</button>' +
                  '<button title="Delete" onclick="event.stopPropagation();App.UIInvoices.del(\'' + inv.id + '\')">🗑️</button>' +
                '</div>' +
              '</div>' +
            '</div>';
        }
      }

      screen.innerHTML =
        '<div class="screen-header"><h1>Invoices</h1></div>' +
        '<div class="invoices-content">' +
          '<div class="search-bar">' +
            '<span class="search-icon">🔍</span>' +
            '<input type="search" placeholder="Search by invoice # or customer" value="' + esc(self.searchQuery) + '" oninput="App.UIInvoices.search(this.value)">' +
          '</div>' +
          listHTML +
        '</div>';
    });
  },

  search: function (q) {
    this.searchQuery = q;
    this.render();
  },

  duplicate: function (id) {
    App.DB.duplicateInvoice(id).then(function (newInv) {
      if (newInv) {
        App.Utils.showToast('Invoice duplicated');
        App.UIInvoices.render();
      }
    });
  },

  del: function (id) {
    App.Utils.confirm('Delete Invoice', 'This will permanently delete the invoice. Continue?').then(function (yes) {
      if (yes) {
        App.DB.deleteInvoice(id).then(function () {
          App.Utils.showToast('Invoice deleted');
          App.UIInvoices.render();
        });
      }
    });
  }
};
