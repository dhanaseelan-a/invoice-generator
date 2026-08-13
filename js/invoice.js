/* =========================================================
   Invoice Data Model & Calculation Engine
   ========================================================= */
window.App = window.App || {};

App.Invoice = {
  createBlank: function () {
    return {
      id: App.Utils.generateId(),
      invoiceNumber: '',
      invoiceDate: App.Utils.todayISO(),
      mode: 'Cash Bill',
      seller: {
        businessName: '',
        address: '',
        phone: '',
        mobile: '',
        email: '',
        gstin: '',
        state: 'Tamil Nadu',
        stateCode: '33'
      },
      customer: {
        name: '',
        address: '',
        state: '',
        stateCode: '',
        gstin: '',
        mobile: ''
      },
      items: [],
      subtotal: 0,
      totalTaxable: 0,
      totalGst: 0,
      roundOff: 0,
      totalAmount: 0,
      createdAt: null,
      updatedAt: null
    };
  },

  createBlankItem: function () {
    return {
      id: App.Utils.generateId(),
      description: '',
      hsnCode: '',
      mrp: 0,
      qty: 1,
      free: 0,
      rate: 0,
      disAmt: 0,
      taxableAmt: 0,
      gstPercent: 0,
      gstAmt: 0,
      amount: 0
    };
  },

  /**
   * Calculate a single item's taxable amount, GST, and total.
   * Taxable = (Rate × Qty) − Discount Amount
   * GST    = Taxable × GST% / 100
   * Amount = Taxable + GST
   */
  calculateItem: function (item) {
    var qty = parseFloat(item.qty) || 0;
    var rate = parseFloat(item.rate) || 0;
    var disAmt = parseFloat(item.disAmt) || 0;
    var gstPercent = parseFloat(item.gstPercent) || 0;

    var taxableAmt = App.Utils.round2((rate * qty) - disAmt);
    if (taxableAmt < 0) taxableAmt = 0;
    var gstAmt = App.Utils.round2(taxableAmt * gstPercent / 100);
    var amount = App.Utils.round2(taxableAmt + gstAmt);

    item.taxableAmt = taxableAmt;
    item.gstAmt = gstAmt;
    item.amount = amount;
    return item;
  },

  /**
   * Recalculate all items and invoice-level totals.
   */
  calculateTotals: function (invoice) {
    var totalTaxable = 0;
    var totalGst = 0;
    var subtotal = 0;

    for (var i = 0; i < invoice.items.length; i++) {
      App.Invoice.calculateItem(invoice.items[i]);
      totalTaxable += invoice.items[i].taxableAmt;
      totalGst += invoice.items[i].gstAmt;
      subtotal += invoice.items[i].amount;
    }

    totalTaxable = App.Utils.round2(totalTaxable);
    totalGst = App.Utils.round2(totalGst);
    subtotal = App.Utils.round2(subtotal);

    var roundedTotal = Math.round(subtotal);
    var roundOff = App.Utils.round2(roundedTotal - subtotal);

    invoice.totalTaxable = totalTaxable;
    invoice.totalGst = totalGst;
    invoice.subtotal = subtotal;
    invoice.roundOff = roundOff;
    invoice.totalAmount = roundedTotal;
    return invoice;
  }
};
