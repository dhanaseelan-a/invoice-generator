/* =========================================================
   Utility Functions
   ========================================================= */
window.App = window.App || {};

App.Utils = {
  /* ---- Currency ---- */
  formatCurrency(amount) {
    if (isNaN(amount) || amount === null || amount === undefined) return '₹0.00';
    return '₹' + parseFloat(amount).toFixed(2);
  },

  formatPlain(amount) {
    if (isNaN(amount) || amount === null || amount === undefined) return '0.00';
    return parseFloat(amount).toFixed(2);
  },

  round2(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  },

  /* ---- Date ---- */
  formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return day + '-' + month + '-' + year;
  },

  todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  },

  /* ---- IDs ---- */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  },

  /* ---- HTML escape ---- */
  escHtml(str) {
    if (!str) return '';
    const d = document.createElement('div');
    d.textContent = String(str);
    return d.innerHTML;
  },

  /* ---- Number to Words (Indian system) ---- */
  numberToWords(num) {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven',
      'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen',
      'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty',
      'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function group(n) {
      if (n === 0) return '';
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
      return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + group(n % 100) : '');
    }

    num = Math.round(Math.abs(num));
    if (num === 0) return 'Zero Only';

    let words = '';
    if (num >= 10000000) {
      words += group(Math.floor(num / 10000000)) + ' Crore ';
      num %= 10000000;
    }
    if (num >= 100000) {
      words += group(Math.floor(num / 100000)) + ' Lakh ';
      num %= 100000;
    }
    if (num >= 1000) {
      words += group(Math.floor(num / 1000)) + ' Thousand ';
      num %= 1000;
    }
    if (num > 0) {
      words += group(num);
    }
    return 'Rupees ' + words.trim() + ' Only';
  },

  /* ---- Toast notification ---- */
  showToast(message, duration) {
    duration = duration || 3000;
    var existing = document.querySelector('.toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function () { if (toast.parentNode) toast.remove(); }, duration);
  },

  /* ---- Confirm dialog ---- */
  confirm(title, message) {
    return new Promise(function (resolve) {
      var overlay = document.getElementById('confirm-dialog');
      overlay.querySelector('.confirm-title').textContent = title;
      overlay.querySelector('.confirm-message').textContent = message;
      overlay.classList.add('active');

      function handleYes() { cleanup(); resolve(true); }
      function handleNo() { cleanup(); resolve(false); }
      function cleanup() {
        overlay.classList.remove('active');
        overlay.querySelector('.confirm-yes').removeEventListener('click', handleYes);
        overlay.querySelector('.confirm-no').removeEventListener('click', handleNo);
      }

      overlay.querySelector('.confirm-yes').addEventListener('click', handleYes);
      overlay.querySelector('.confirm-no').addEventListener('click', handleNo);
    });
  }
};
