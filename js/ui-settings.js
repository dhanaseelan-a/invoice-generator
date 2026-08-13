/* =========================================================
   Settings Screen
   ========================================================= */
window.App = window.App || {};

App.UISettings = {
  render: function () {
    return App.DB.getSettings().then(function (s) {
      var screen = document.getElementById('screen-settings');
      var esc = App.Utils.escHtml;

      var defaultGst = s.defaultGst || '5';
      var gstOptions = [0, 5, 12, 18, 28];
      var gstOpts = '';
      for (var i = 0; i < gstOptions.length; i++) {
        gstOpts += '<option value="' + gstOptions[i] + '"' +
          (String(defaultGst) === String(gstOptions[i]) ? ' selected' : '') + '>' + gstOptions[i] + '%</option>';
      }

      screen.innerHTML =
        '<div class="screen-header"><h1>Settings</h1></div>' +
        '<div class="settings-content">' +

          '<div class="settings-section">' +
            '<h2>Business Details</h2>' +
            '<p class="settings-hint">These details auto-fill when creating new invoices.</p>' +
            '<div class="form-group"><label class="form-label">Business Name</label>' +
              '<input class="form-input" id="set-name" value="' + esc(s.sellerBusinessName || '') + '" placeholder="Your Business Name"></div>' +
            '<div class="form-group"><label class="form-label">Address</label>' +
              '<textarea class="form-textarea" id="set-addr" placeholder="Full Address" rows="2">' + esc(s.sellerAddress || '') + '</textarea></div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">Phone</label>' +
                '<input class="form-input" type="tel" id="set-phone" value="' + esc(s.sellerPhone || '') + '" placeholder="Phone"></div>' +
              '<div class="form-group"><label class="form-label">Mobile</label>' +
                '<input class="form-input" type="tel" id="set-mobile" value="' + esc(s.sellerMobile || '') + '" placeholder="Mobile"></div>' +
            '</div>' +
            '<div class="form-group"><label class="form-label">Email</label>' +
              '<input class="form-input" type="email" id="set-email" value="' + esc(s.sellerEmail || '') + '" placeholder="email@example.com"></div>' +
            '<div class="form-group"><label class="form-label">GSTIN</label>' +
              '<input class="form-input" id="set-gstin" value="' + esc(s.sellerGstin || '') + '" placeholder="GST Number" style="text-transform:uppercase"></div>' +
            '<div class="form-row">' +
              '<div class="form-group"><label class="form-label">State</label>' +
                '<input class="form-input" id="set-state" value="' + esc(s.sellerState || 'Tamil Nadu') + '" placeholder="State"></div>' +
              '<div class="form-group"><label class="form-label">State Code</label>' +
                '<input class="form-input" id="set-scode" inputmode="numeric" value="' + esc(s.sellerStateCode || '33') + '" placeholder="Code"></div>' +
            '</div>' +
          '</div>' +

          '<div class="settings-section">' +
            '<h2>Invoice Settings</h2>' +
            '<div class="form-group"><label class="form-label">Starting Invoice Number</label>' +
              '<input class="form-input" id="set-startnum" inputmode="numeric" value="' + esc(s.startingInvoiceNumber || '1') + '" placeholder="1"></div>' +
            '<div class="form-group"><label class="form-label">Default GST %</label>' +
              '<select class="form-select" id="set-gst">' + gstOpts + '</select></div>' +
          '</div>' +

          '<button class="btn btn-primary" style="width:100%;" onclick="App.UISettings.save()">💾 Save Settings</button>' +
        '</div>';
    });
  },

  save: function () {
    var fields = {
      sellerBusinessName: document.getElementById('set-name').value,
      sellerAddress: document.getElementById('set-addr').value,
      sellerPhone: document.getElementById('set-phone').value,
      sellerMobile: document.getElementById('set-mobile').value,
      sellerEmail: document.getElementById('set-email').value,
      sellerGstin: document.getElementById('set-gstin').value,
      sellerState: document.getElementById('set-state').value,
      sellerStateCode: document.getElementById('set-scode').value,
      startingInvoiceNumber: document.getElementById('set-startnum').value,
      defaultGst: document.getElementById('set-gst').value
    };

    var promises = [];
    var keys = Object.keys(fields);
    for (var i = 0; i < keys.length; i++) {
      promises.push(App.DB.setSetting(keys[i], fields[keys[i]]));
    }

    Promise.all(promises).then(function () {
      App.Utils.showToast('Settings saved');
    });
  }
};
