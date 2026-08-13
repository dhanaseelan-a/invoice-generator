/* =========================================================
   Invoice Creation / Edit Form UI
   ========================================================= */
window.App = window.App || {};

App.UIForm = {
  currentInvoice: null,
  editingItemIndex: -1,

  init: function (invoiceId) {
    var self = this;
    if (invoiceId) {
      return App.DB.getInvoice(invoiceId).then(function (inv) {
        self.currentInvoice = inv || App.Invoice.createBlank();
        return self._populateFromSettings().then(function () { self.render(); });
      });
    }
    self.currentInvoice = App.Invoice.createBlank();
    return self._populateFromSettings().then(function () {
      return App.DB.getNextInvoiceNumber().then(function (num) {
        self.currentInvoice.invoiceNumber = num;
        self.render();
      });
    });
  },

  _populateFromSettings: function () {
    var self = this;
    // Only populate seller if it's a new invoice (no createdAt)
    if (self.currentInvoice.createdAt) return Promise.resolve();
    return App.DB.getSettings().then(function (s) {
      if (s.sellerBusinessName) {
        self.currentInvoice.seller.businessName = s.sellerBusinessName || '';
        self.currentInvoice.seller.address = s.sellerAddress || '';
        self.currentInvoice.seller.phone = s.sellerPhone || '';
        self.currentInvoice.seller.mobile = s.sellerMobile || '';
        self.currentInvoice.seller.email = s.sellerEmail || '';
        self.currentInvoice.seller.gstin = s.sellerGstin || '';
        self.currentInvoice.seller.state = s.sellerState || 'Tamil Nadu';
        self.currentInvoice.seller.stateCode = s.sellerStateCode || '33';
      }
    });
  },

  render: function () {
    var screen = document.getElementById('screen-form');
    var inv = this.currentInvoice;
    var isEdit = !!(inv.createdAt);
    var esc = App.Utils.escHtml;

    screen.innerHTML =
      '<div class="screen-header">' +
        '<button class="btn-back" onclick="App.Router.go(\'home\')" aria-label="Back">←</button>' +
        '<h1>' + (isEdit ? 'Edit Invoice' : 'New Invoice') + '</h1>' +
      '</div>' +
      '<div class="form-content">' +
        this._renderSeller(inv) +
        this._renderCustomer(inv) +
        this._renderDetails(inv) +
        this._renderProducts(inv) +
        this._renderTotals(inv) +
      '</div>' +
      '<div class="form-actions">' +
        '<button class="btn btn-secondary" onclick="App.UIForm.saveAndPreview()">👁️ Preview</button>' +
        '<button class="btn btn-primary" onclick="App.UIForm.save()">💾 Save</button>' +
      '</div>';

    this._attachInputListeners();
  },

  /* ---------- Section Renderers ---------- */

  _renderSeller: function (inv) {
    var esc = App.Utils.escHtml;
    return '<div class="form-section">' +
      '<div class="form-section-header" onclick="App.UIForm.toggleSection(this)">' +
        '<h2>Seller Details</h2><span class="chevron">▼</span>' +
      '</div>' +
      '<div class="form-section-body">' +
        this._field('Business Name', 'seller.businessName', inv.seller.businessName, 'text', 'Your Business Name') +
        '<div class="form-group"><label class="form-label">Address</label>' +
          '<textarea class="form-textarea" data-field="seller.address" placeholder="Full Address" rows="2">' + esc(inv.seller.address) + '</textarea></div>' +
        '<div class="form-row">' +
          this._field('Phone', 'seller.phone', inv.seller.phone, 'tel', 'Phone') +
          this._field('Mobile', 'seller.mobile', inv.seller.mobile, 'tel', 'Mobile') +
        '</div>' +
        this._field('Email', 'seller.email', inv.seller.email, 'email', 'email@example.com') +
        this._field('GSTIN', 'seller.gstin', inv.seller.gstin, 'text', 'GST Number', 'text-transform:uppercase') +
        '<div class="form-row">' +
          this._field('State', 'seller.state', inv.seller.state, 'text', 'State') +
          this._field('State Code', 'seller.stateCode', inv.seller.stateCode, 'text', 'Code', '', 'numeric') +
        '</div>' +
      '</div></div>';
  },

  _renderCustomer: function (inv) {
    var esc = App.Utils.escHtml;
    return '<div class="form-section">' +
      '<div class="form-section-header" onclick="App.UIForm.toggleSection(this)">' +
        '<h2>Customer Details</h2><span class="chevron">▼</span>' +
      '</div>' +
      '<div class="form-section-body">' +
        this._field('Customer Name', 'customer.name', inv.customer.name, 'text', 'Customer Name') +
        '<div class="form-group"><label class="form-label">Address</label>' +
          '<textarea class="form-textarea" data-field="customer.address" placeholder="Customer Address" rows="2">' + esc(inv.customer.address) + '</textarea></div>' +
        '<div class="form-row">' +
          this._field('State', 'customer.state', inv.customer.state, 'text', 'State') +
          this._field('State Code', 'customer.stateCode', inv.customer.stateCode, 'text', 'Code', '', 'numeric') +
        '</div>' +
        this._field('GSTIN', 'customer.gstin', inv.customer.gstin, 'text', 'Customer GST Number', 'text-transform:uppercase') +
        this._field('Mobile', 'customer.mobile', inv.customer.mobile, 'tel', 'Mobile Number') +
      '</div></div>';
  },

  _renderDetails: function (inv) {
    var esc = App.Utils.escHtml;
    var modes = ['Cash Bill', 'Credit Bill', 'UPI', 'Card', 'Bank Transfer'];
    var modeOpts = '';
    for (var i = 0; i < modes.length; i++) {
      modeOpts += '<option value="' + modes[i] + '"' + (inv.mode === modes[i] ? ' selected' : '') + '>' + modes[i] + '</option>';
    }

    return '<div class="form-section">' +
      '<div class="form-section-header" onclick="App.UIForm.toggleSection(this)">' +
        '<h2>Invoice Details</h2><span class="chevron">▼</span>' +
      '</div>' +
      '<div class="form-section-body">' +
        '<div class="form-row">' +
          '<div class="form-group"><label class="form-label">Invoice Number</label>' +
            '<input class="form-input" inputmode="numeric" data-field="invoiceNumber" value="' + esc(inv.invoiceNumber) + '" placeholder="Invoice #"></div>' +
          '<div class="form-group"><label class="form-label">Invoice Date</label>' +
            '<input class="form-input" type="date" data-field="invoiceDate" value="' + (inv.invoiceDate || '') + '"></div>' +
        '</div>' +
        '<div class="form-group"><label class="form-label">Mode</label>' +
          '<select class="form-select" data-field="mode">' + modeOpts + '</select></div>' +
      '</div></div>';
  },

  _renderProducts: function (inv) {
    var html = '<div class="products-header">' +
      '<span class="products-title">Products</span>' +
      '<span class="products-count">' + inv.items.length + ' item' + (inv.items.length !== 1 ? 's' : '') + '</span>' +
      '</div>';

    for (var i = 0; i < inv.items.length; i++) {
      html += this._renderProductCard(inv.items[i], i);
    }

    html += '<button class="btn-add-product" onclick="App.UIForm.openProductModal(-1)">➕ Add Product</button>';
    return html;
  },

  _renderProductCard: function (item, idx) {
    var esc = App.Utils.escHtml;
    var fc = App.Utils.formatCurrency;
    return '<div class="product-card">' +
      '<div class="product-card-header">' +
        '<h3>Product ' + (idx + 1) + '</h3>' +
        '<div class="product-card-actions">' +
          '<button onclick="App.UIForm.openProductModal(' + idx + ')">✏️ Edit</button>' +
          '<button class="btn-delete" onclick="App.UIForm.deleteProduct(' + idx + ')">🗑️</button>' +
        '</div>' +
      '</div>' +
      '<div class="product-card-body">' +
        '<div class="product-card-field full-width"><div class="field-label">Description</div><div class="field-value">' + (esc(item.description) || '—') + '</div></div>' +
        '<div class="product-card-field"><div class="field-label">HSN Code</div><div class="field-value">' + (esc(item.hsnCode) || '—') + '</div></div>' +
        '<div class="product-card-field"><div class="field-label">MRP</div><div class="field-value">' + fc(item.mrp) + '</div></div>' +
        '<div class="product-card-field"><div class="field-label">Qty</div><div class="field-value">' + item.qty + '</div></div>' +
        '<div class="product-card-field"><div class="field-label">Rate</div><div class="field-value">' + fc(item.rate) + '</div></div>' +
        '<div class="product-card-field"><div class="field-label">GST</div><div class="field-value">' + item.gstPercent + '%</div></div>' +
        '<div class="product-card-field"><div class="field-label">Discount</div><div class="field-value">' + fc(item.disAmt) + '</div></div>' +
      '</div>' +
      '<div class="product-card-footer">' +
        '<span class="total-label">Amount</span>' +
        '<span class="total-value">' + fc(item.amount) + '</span>' +
      '</div>' +
    '</div>';
  },

  _renderTotals: function (inv) {
    var calc = App.Invoice.calculateTotals(JSON.parse(JSON.stringify(inv)));
    var fc = App.Utils.formatCurrency;
    var fp = App.Utils.formatPlain;
    return '<div class="totals-card">' +
      '<div class="totals-row"><span>Taxable Amount</span><span>' + fc(calc.totalTaxable) + '</span></div>' +
      '<div class="totals-row"><span>GST Amount</span><span>' + fc(calc.totalGst) + '</span></div>' +
      '<div class="totals-row"><span>Subtotal</span><span>' + fc(calc.subtotal) + '</span></div>' +
      '<div class="totals-row"><span>Round Off</span><span>' + (calc.roundOff >= 0 ? '+' : '') + fp(calc.roundOff) + '</span></div>' +
      '<div class="totals-row total"><span>Total Amount</span><span>' + fc(calc.totalAmount) + '</span></div>' +
    '</div>';
  },

  /* ---------- Helpers ---------- */

  _field: function (label, field, value, type, placeholder, style, inputmode) {
    var esc = App.Utils.escHtml;
    type = type || 'text';
    var im = '';
    if (inputmode) im = ' inputmode="' + inputmode + '"';
    else if (type === 'tel') im = ' inputmode="tel"';
    else if (type === 'email') im = ' inputmode="email"';
    var st = style ? ' style="' + style + '"' : '';
    return '<div class="form-group"><label class="form-label">' + label + '</label>' +
      '<input class="form-input" type="' + (type === 'tel' || type === 'email' ? type : 'text') + '"' +
      im + ' data-field="' + field + '" value="' + esc(value) + '" placeholder="' + (placeholder || '') + '"' + st + '></div>';
  },

  toggleSection: function (headerEl) {
    var body = headerEl.nextElementSibling;
    var chevron = headerEl.querySelector('.chevron');
    body.classList.toggle('collapsed');
    chevron.classList.toggle('collapsed');
  },

  _attachInputListeners: function () {
    var self = this;
    var inputs = document.querySelectorAll('#screen-form [data-field]');
    for (var i = 0; i < inputs.length; i++) {
      (function (input) {
        var evt = (input.tagName === 'SELECT') ? 'change' : 'input';
        input.addEventListener(evt, function () {
          self._updateField(input.dataset.field, input.value);
        });
      })(inputs[i]);
    }
  },

  _updateField: function (path, value) {
    var parts = path.split('.');
    var obj = this.currentInvoice;
    for (var i = 0; i < parts.length - 1; i++) {
      obj = obj[parts[i]];
    }
    obj[parts[parts.length - 1]] = value;
  },

  /* ---------- Product Modal ---------- */

  openProductModal: function (index) {
    var self = this;
    self.editingItemIndex = index;

    var item;
    if (index >= 0) {
      item = JSON.parse(JSON.stringify(self.currentInvoice.items[index]));
    } else {
      item = App.Invoice.createBlankItem();
    }

    // Get default GST for new items
    var prom = (index < 0)
      ? App.DB.getSettings().then(function (s) { item.gstPercent = parseFloat(s.defaultGst) || 0; })
      : Promise.resolve();

    prom.then(function () {
      var modal = document.getElementById('product-modal');
      var esc = App.Utils.escHtml;
      var gstOptions = [0, 5, 12, 18, 28];
      var gstOpts = '';
      for (var g = 0; g < gstOptions.length; g++) {
        gstOpts += '<option value="' + gstOptions[g] + '"' +
          (parseFloat(item.gstPercent) === gstOptions[g] ? ' selected' : '') + '>' + gstOptions[g] + '%</option>';
      }

      modal.innerHTML =
        '<div class="modal-content">' +
          '<div class="modal-header">' +
            '<h2>' + (index >= 0 ? 'Edit Product' : 'Add Product') + '</h2>' +
            '<button class="modal-close" onclick="App.UIForm.closeProductModal()">✕</button>' +
          '</div>' +
          '<div class="modal-body">' +
            '<div class="form-group"><label class="form-label">Description of Goods</label>' +
              '<input class="form-input" id="pm-desc" value="' + esc(item.description) + '" placeholder="Product name"></div>' +
            '<div class="form-group"><label class="form-label">HSN Code</label>' +
              '<input class="form-input" id="pm-hsn" inputmode="numeric" value="' + esc(item.hsnCode) + '" placeholder="HSN Code"></div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">MRP (₹)</label>' +
                '<input class="form-input" id="pm-mrp" inputmode="decimal" value="' + (item.mrp || '') + '" placeholder="0.00"></div>' +
              '<div class="form-group"><label class="form-label">Rate (₹)</label>' +
                '<input class="form-input" id="pm-rate" inputmode="decimal" value="' + (item.rate || '') + '" placeholder="0.00"></div>' +
            '</div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Quantity</label>' +
                '<input class="form-input" id="pm-qty" inputmode="numeric" value="' + (item.qty || 1) + '" placeholder="1"></div>' +
              '<div class="form-group"><label class="form-label">Free</label>' +
                '<input class="form-input" id="pm-free" inputmode="numeric" value="' + (item.free || 0) + '" placeholder="0"></div>' +
            '</div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Discount Amt (₹)</label>' +
                '<input class="form-input" id="pm-dis" inputmode="decimal" value="' + (item.disAmt || 0) + '" placeholder="0.00"></div>' +
              '<div class="form-group"><label class="form-label">GST %</label>' +
                '<select class="form-select" id="pm-gst">' + gstOpts + '</select></div>' +
            '</div>' +
            '<div class="calc-result" id="pm-calc">' + self._calcPreviewHTML(item) + '</div>' +
          '</div>' +
          '<div class="modal-footer">' +
            '<button class="btn btn-secondary" onclick="App.UIForm.closeProductModal()">Cancel</button>' +
            '<button class="btn btn-primary" onclick="App.UIForm.saveProduct()">💾 Save</button>' +
          '</div>' +
        '</div>';

      modal.classList.add('active');

      // Live calc listeners
      var fields = ['pm-mrp', 'pm-rate', 'pm-qty', 'pm-free', 'pm-dis', 'pm-gst'];
      for (var f = 0; f < fields.length; f++) {
        var el = document.getElementById(fields[f]);
        if (el) {
          el.addEventListener('input', function () { self._updateCalcPreview(); });
          el.addEventListener('change', function () { self._updateCalcPreview(); });
        }
      }
    });
  },

  _calcPreviewHTML: function (item) {
    var calc = App.Invoice.calculateItem(JSON.parse(JSON.stringify(item)));
    var fc = App.Utils.formatCurrency;
    return '<div class="calc-row"><span>Taxable Amount</span><span>' + fc(calc.taxableAmt) + '</span></div>' +
      '<div class="calc-row"><span>GST Amount (' + calc.gstPercent + '%)</span><span>' + fc(calc.gstAmt) + '</span></div>' +
      '<div class="calc-row highlight"><span>Amount</span><span>' + fc(calc.amount) + '</span></div>';
  },

  _updateCalcPreview: function () {
    var item = this._getModalValues();
    document.getElementById('pm-calc').innerHTML = this._calcPreviewHTML(item);
  },

  _getModalValues: function () {
    return {
      description: document.getElementById('pm-desc').value,
      hsnCode: document.getElementById('pm-hsn').value,
      mrp: parseFloat(document.getElementById('pm-mrp').value) || 0,
      rate: parseFloat(document.getElementById('pm-rate').value) || 0,
      qty: parseInt(document.getElementById('pm-qty').value) || 1,
      free: parseInt(document.getElementById('pm-free').value) || 0,
      disAmt: parseFloat(document.getElementById('pm-dis').value) || 0,
      gstPercent: parseFloat(document.getElementById('pm-gst').value) || 0
    };
  },

  saveProduct: function () {
    var vals = this._getModalValues();
    if (!vals.description.trim()) {
      App.Utils.showToast('Please enter product description');
      return;
    }

    var item = App.Invoice.createBlankItem();
    if (this.editingItemIndex >= 0) {
      item.id = this.currentInvoice.items[this.editingItemIndex].id;
    }
    item.description = vals.description;
    item.hsnCode = vals.hsnCode;
    item.mrp = vals.mrp;
    item.rate = vals.rate;
    item.qty = vals.qty;
    item.free = vals.free;
    item.disAmt = vals.disAmt;
    item.gstPercent = vals.gstPercent;
    App.Invoice.calculateItem(item);

    if (this.editingItemIndex >= 0) {
      this.currentInvoice.items[this.editingItemIndex] = item;
    } else {
      this.currentInvoice.items.push(item);
    }

    App.Invoice.calculateTotals(this.currentInvoice);
    this.closeProductModal();
    this.render();
    App.Utils.showToast(this.editingItemIndex >= 0 ? 'Product updated' : 'Product added');
  },

  closeProductModal: function () {
    document.getElementById('product-modal').classList.remove('active');
  },

  deleteProduct: function (index) {
    App.Utils.confirm('Delete Product', 'Remove this product from the invoice?').then(function (yes) {
      if (yes) {
        App.UIForm.currentInvoice.items.splice(index, 1);
        App.Invoice.calculateTotals(App.UIForm.currentInvoice);
        App.UIForm.render();
        App.Utils.showToast('Product removed');
      }
    });
  },

  /* ---------- Save / Preview ---------- */

  _collectData: function () {
    App.Invoice.calculateTotals(this.currentInvoice);
    return this.currentInvoice;
  },

  save: function () {
    var inv = this._collectData();
    App.DB.saveInvoice(inv).then(function () {
      App.Utils.showToast('Invoice saved');
    });
  },

  saveAndPreview: function () {
    var inv = this._collectData();
    App.DB.saveInvoice(inv).then(function () {
      App.Router.go('preview', inv.id);
    });
  }
};
