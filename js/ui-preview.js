/* =========================================================
   Invoice Preview Screen
   ========================================================= */
window.App = window.App || {};

App.UIPreview = {
  currentInvoice: null,
  currentScale: 1,
  currentFontSize: '11px',

  init: function (invoiceId) {
    this.currentFontSize = '11px';
    var self = this;
    return App.DB.getInvoice(invoiceId).then(function (inv) {
      if (!inv) {
        App.Utils.showToast('Invoice not found');
        App.Router.go('home');
        return;
      }
      self.currentInvoice = inv;
      self.render();
    });
  },

  render: function () {
    var self = this;
    var inv = this.currentInvoice;
    var screen = document.getElementById('screen-preview');

    // Calculate initial scale to fit mobile width
    var viewWidth = window.innerWidth;
    this.currentScale = Math.min((viewWidth - 32) / 794, 1);

    screen.innerHTML =
      '<div class="screen-header">' +
        '<button class="btn-back" onclick="App.Router.go(\'home\')" aria-label="Back">←</button>' +
        '<h1>Invoice Preview</h1>' +
      '</div>' +
      '<div class="preview-container" id="preview-container">' +
        '<div class="preview-sizer" id="preview-sizer">' +
          '<div class="preview-wrapper" id="preview-wrapper">' +
            App.InvoiceRenderer.render(inv) +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="preview-zoom-controls">' +
        '<button onclick="App.UIPreview.zoom(0.1)" aria-label="Zoom in">+</button>' +
        '<button onclick="App.UIPreview.zoom(-0.1)" aria-label="Zoom out">−</button>' +
        '<button onclick="App.UIPreview.fitZoom()" aria-label="Fit to screen" style="font-size:11px;font-weight:600">FIT</button>' +
      '</div>' +
      '<div class="preview-actions">' +
        '<select class="btn btn-secondary" style="flex:0 0 auto; width:70px; padding:0 4px; font-size:12px; appearance:auto;" onchange="App.UIPreview.changeFontSize(this.value)">' +
          '<option value="9px">9px</option>' +
          '<option value="10px">10px</option>' +
          '<option value="11px" selected>11px</option>' +
          '<option value="12px">12px</option>' +
          '<option value="13px">13px</option>' +
          '<option value="14px">14px</option>' +
        '</select>' +
        '<button class="btn btn-secondary" onclick="App.Router.go(\'form\',\'' + inv.id + '\')">✏️ Edit</button>' +
        '<button class="btn btn-secondary" onclick="App.UIPreview.printInvoice()">🖨️ Print</button>' +
        '<button class="btn btn-primary" onclick="App.UIPreview.downloadPDF()">📄 PDF</button>' +
      '</div>';

    // Apply initial scale
    this._applyScale();
    // Setup pinch-to-zoom
    this._initPinchZoom();
  },

  changeFontSize: function (size) {
    this.currentFontSize = size;
    var wrapper = document.getElementById('preview-wrapper');
    if (wrapper) {
      var invoiceEl = wrapper.querySelector('.invoice-a4');
      if (invoiceEl) {
        invoiceEl.style.setProperty('--fs-base', size);
      }
    }
  },

  _applyScale: function () {
    var wrapper = document.getElementById('preview-wrapper');
    var sizer = document.getElementById('preview-sizer');
    if (!wrapper || !sizer) return;

    wrapper.style.transform = 'scale(' + this.currentScale + ')';
    wrapper.style.transformOrigin = 'top left';

    // Set sizer dimensions to match the scaled visual size
    var invoiceEl = wrapper.querySelector('.invoice-a4');
    var h = invoiceEl ? invoiceEl.offsetHeight : 1123;
    sizer.style.width = Math.ceil(794 * this.currentScale) + 'px';
    sizer.style.height = Math.ceil(h * this.currentScale) + 'px';
  },

  zoom: function (delta) {
    this.currentScale = Math.max(0.25, Math.min(2.5, this.currentScale + delta));
    this._applyScale();
  },

  fitZoom: function () {
    var viewWidth = window.innerWidth;
    this.currentScale = Math.min((viewWidth - 32) / 794, 1);
    this._applyScale();
  },

  _initPinchZoom: function () {
    var self = this;
    var container = document.getElementById('preview-container');
    if (!container) return;

    var startDist = 0;
    var startScale = 1;

    container.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) {
        startDist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        startScale = self.currentScale;
      }
    }, { passive: true });

    container.addEventListener('touchmove', function (e) {
      if (e.touches.length === 2) {
        var dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        var newScale = startScale * (dist / startDist);
        self.currentScale = Math.max(0.25, Math.min(2.5, newScale));
        self._applyScale();
      }
    }, { passive: true });
  },

  printInvoice: function () {
    var printArea = document.getElementById('invoice-print-area');
    printArea.innerHTML = App.InvoiceRenderer.render(this.currentInvoice);
    var invoiceEl = printArea.querySelector('.invoice-a4');
    if (invoiceEl) invoiceEl.style.setProperty('--fs-base', this.currentFontSize);
    printArea.style.display = 'block';
    window.print();
    setTimeout(function () { printArea.style.display = 'none'; }, 1000);
  },

  downloadPDF: function () {
    App.Utils.showToast('Generating PDF…');
    App.PDF.generate(this.currentInvoice, this.currentFontSize);
  }
};
