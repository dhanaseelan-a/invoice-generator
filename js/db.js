/* =========================================================
   IndexedDB Storage Layer
   ========================================================= */
window.App = window.App || {};

App.DB = (function () {
  var DB_NAME = 'InvoiceGeneratorDB';
  var DB_VERSION = 1;
  var db = null;

  function openDB() {
    return new Promise(function (resolve, reject) {
      if (db) { resolve(db); return; }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onerror = function () { reject(req.error); };
      req.onsuccess = function () { db = req.result; resolve(db); };
      req.onupgradeneeded = function (e) {
        var d = e.target.result;
        if (!d.objectStoreNames.contains('invoices')) {
          var store = d.createObjectStore('invoices', { keyPath: 'id' });
          store.createIndex('invoiceNumber', 'invoiceNumber', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!d.objectStoreNames.contains('settings')) {
          d.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  function txGet(storeName, key) {
    return openDB().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction(storeName, 'readonly');
        var req = tx.objectStore(storeName).get(key);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function txGetAll(storeName) {
    return openDB().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction(storeName, 'readonly');
        var req = tx.objectStore(storeName).getAll();
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function txPut(storeName, data) {
    return openDB().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction(storeName, 'readwrite');
        var req = tx.objectStore(storeName).put(data);
        req.onsuccess = function () { resolve(req.result); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  function txDelete(storeName, key) {
    return openDB().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction(storeName, 'readwrite');
        var req = tx.objectStore(storeName).delete(key);
        req.onsuccess = function () { resolve(); };
        req.onerror = function () { reject(req.error); };
      });
    });
  }

  return {
    /* ---- Invoices ---- */
    saveInvoice: function (invoice) {
      invoice.updatedAt = new Date().toISOString();
      if (!invoice.createdAt) invoice.createdAt = invoice.updatedAt;
      return txPut('invoices', invoice);
    },

    getInvoice: function (id) {
      return txGet('invoices', id);
    },

    getAllInvoices: function () {
      return txGetAll('invoices').then(function (list) {
        return list.sort(function (a, b) {
          return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
        });
      });
    },

    deleteInvoice: function (id) {
      return txDelete('invoices', id);
    },

    duplicateInvoice: function (id) {
      return txGet('invoices', id).then(function (inv) {
        if (!inv) return null;
        var copy = JSON.parse(JSON.stringify(inv));
        copy.id = App.Utils.generateId();
        copy.invoiceNumber = '';
        copy.createdAt = new Date().toISOString();
        copy.updatedAt = copy.createdAt;
        return txPut('invoices', copy).then(function () { return copy; });
      });
    },

    /* ---- Settings ---- */
    getSetting: function (key) {
      return txGet('settings', key).then(function (r) { return r ? r.value : null; });
    },

    setSetting: function (key, value) {
      return txPut('settings', { key: key, value: value });
    },

    getSettings: function () {
      return txGetAll('settings').then(function (all) {
        var obj = {};
        all.forEach(function (s) { obj[s.key] = s.value; });
        return obj;
      });
    },

    getNextInvoiceNumber: function () {
      var self = this;
      return self.getSettings().then(function (settings) {
        var startNum = parseInt(settings.startingInvoiceNumber) || 1;
        return self.getAllInvoices().then(function (invoices) {
          if (invoices.length === 0) return String(startNum);
          var nums = invoices.map(function (i) { return parseInt(i.invoiceNumber) || 0; });
          var maxNum = Math.max.apply(null, nums.concat([startNum - 1]));
          return String(maxNum + 1);
        });
      });
    }
  };
})();
