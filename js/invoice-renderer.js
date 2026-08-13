/* =========================================================
   A4 Invoice Renderer
   Generates the exact A4 invoice HTML for preview, print, and PDF
   ========================================================= */
window.App = window.App || {};

App.InvoiceRenderer = {
  MIN_ROWS: 18,

  render: function (inv) {
    var esc = App.Utils.escHtml;
    var fp = App.Utils.formatPlain;
    var MIN = this.MIN_ROWS;

    /* ---- Product rows ---- */
    var rowsHTML = '';
    for (var i = 0; i < inv.items.length; i++) {
      var it = inv.items[i];
      rowsHTML +=
        '<tr>' +
          '<td class="t-center">' + (i + 1) + '</td>' +
          '<td class="t-left">' + esc(it.description) + '</td>' +
          '<td class="t-center">' + esc(it.hsnCode) + '</td>' +
          '<td>' + fp(it.mrp) + '</td>' +
          '<td class="t-center">' + it.qty + ' PCS</td>' +
          '<td class="t-center">' + (it.free || '') + '</td>' +
          '<td>' + fp(it.rate) + '</td>' +
          '<td>' + fp(it.disAmt) + '</td>' +
          '<td>' + fp(it.taxableAmt) + '</td>' +
          '<td class="t-center">' + fp(it.gstPercent) + '</td>' +
          '<td>' + fp(it.amount) + '</td>' +
        '</tr>';
    }

    /* ---- Blank filler rows ---- */
    var blankCount = Math.max(0, MIN - inv.items.length);
    for (var b = 0; b < blankCount; b++) {
      rowsHTML += '<tr class="blank-row"><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>';
    }

    /* ---- Customer address lines ---- */
    var custAddr = (inv.customer.address || '').split('\n').map(function (l) { return esc(l); }).join('<br>');

    /* ---- Seller contact parts ---- */
    var contactParts = [];
    if (inv.seller.phone) contactParts.push('Phone : ' + esc(inv.seller.phone));
    if (inv.seller.mobile) contactParts.push('Mobile : ' + esc(inv.seller.mobile));
    var contactLine = contactParts.join('&nbsp;&nbsp;&nbsp;');
    if (inv.seller.email) {
      contactLine += (contactLine ? '<br>' : '') + 'Email : ' + esc(inv.seller.email);
    }

    /* ---- Round off ---- */
    var roLabel = inv.roundOff < 0 ? 'Round Off LESS' : 'Round Off ADD';
    var roValue = fp(Math.abs(inv.roundOff));
    if (inv.roundOff < 0) roValue = '-' + roValue;

    /* ---- Assemble ---- */
    return '<div class="invoice-a4">' +

      /* TAX INVOICE title — centered, standalone, no bordered row */
      '<div class="inv-title-standalone">TAX INVOICE</div>' +

      '<div class="inv-outer">' +

        /* Seller (left) + Customer (right) side-by-side */
        '<div class="inv-details">' +
          '<div class="inv-details-left">' +
            '<div class="inv-seller-name">' + esc(inv.seller.businessName) + '</div>' +
            '<div class="inv-detail-row">' + esc(inv.seller.address) + '</div>' +
            (inv.seller.state ? '<div class="inv-detail-row">State : ' + esc(inv.seller.state) +
              (inv.seller.stateCode ? '&nbsp;&nbsp;State Code : ' + esc(inv.seller.stateCode) : '') + '</div>' : '') +
            (contactLine ? '<div class="inv-detail-row">' + contactLine + '</div>' : '') +
            (inv.seller.gstin ? '<div class="inv-detail-row"><strong>GSTIN : ' + esc(inv.seller.gstin) + '</strong></div>' : '') +
          '</div>' +
          '<div class="inv-details-right">' +
            '<div class="inv-detail-row"><strong>To :</strong></div>' +
            '<div class="inv-detail-row"><strong>' + esc(inv.customer.name) + '</strong></div>' +
            (custAddr ? '<div class="inv-detail-row">' + custAddr + '</div>' : '') +
            (inv.customer.state ? '<div class="inv-detail-row">State : ' + esc(inv.customer.state) +
              (inv.customer.stateCode ? '&nbsp;&nbsp;State Code : ' + esc(inv.customer.stateCode) : '') + '</div>' : '') +
            (inv.customer.mobile ? '<div class="inv-detail-row">Mobile : ' + esc(inv.customer.mobile) + '</div>' : '') +
            (inv.customer.gstin ? '<div class="inv-detail-row">GSTIN : ' + esc(inv.customer.gstin) + '</div>' : '') +
          '</div>' +
        '</div>' +

        /* Invoice No | Mode | Date — single row, three columns */
        '<div class="inv-info-row">' +
          '<div class="inv-info-cell inv-info-left">Invoice No : <strong>' + esc(inv.invoiceNumber) + '</strong></div>' +
          '<div class="inv-info-cell inv-info-center">Mode : <strong>' + esc(inv.mode) + '</strong></div>' +
          '<div class="inv-info-cell inv-info-right">Invoice Date : <strong>' + App.Utils.formatDate(inv.invoiceDate) + '</strong></div>' +
        '</div>' +

        /* Product Table */
        '<table class="inv-table">' +
          '<thead><tr>' +
            '<th class="inv-col-sno">S.No</th>' +
            '<th class="inv-col-desc">Description of Goods</th>' +
            '<th class="inv-col-hsn">HSN Code</th>' +
            '<th class="inv-col-mrp">MRP</th>' +
            '<th class="inv-col-qty">Qty</th>' +
            '<th class="inv-col-free">Free</th>' +
            '<th class="inv-col-rate">Rate</th>' +
            '<th class="inv-col-dis">Dis Amt</th>' +
            '<th class="inv-col-taxable">Taxable Amt</th>' +
            '<th class="inv-col-gst">GST %</th>' +
            '<th class="inv-col-amount">Amount</th>' +
          '</tr></thead>' +
          '<tbody>' + rowsHTML + '</tbody>' +
        '</table>' +

        /* Round Off */
        '<div class="inv-footer-row">' +
          '<div class="inv-f-label">' + roLabel + '</div>' +
          '<div class="inv-f-value">' + roValue + '</div>' +
        '</div>' +

        /* Total Amount */
        '<div class="inv-footer-row inv-total-row">' +
          '<div class="inv-f-label">Total Amount</div>' +
          '<div class="inv-f-value">' + fp(inv.totalAmount) + '</div>' +
        '</div>' +

        /* Amount in Words (left) + Seller Name (right) */
        '<div class="inv-words-row">' +
          '<span class="inv-words-text">' + App.Utils.numberToWords(inv.totalAmount) + '</span>' +
          '<span class="inv-words-seller">' + esc(inv.seller.businessName) + '</span>' +
        '</div>' +

      '</div>' + /* .inv-outer */
    '</div>';    /* .invoice-a4 */
  }
};
