/* =========================================================
   PDF Generation  (html2canvas + jsPDF)
   ========================================================= */
window.App = window.App || {};

App.PDF = {
  generate: function (invoice, fontSize) {
    fontSize = fontSize || '11px';
    // Create hidden container for clean rendering
    var container = document.createElement('div');
    container.style.cssText = 'position:absolute;left:-9999px;top:0;';
    container.innerHTML = App.InvoiceRenderer.render(invoice);
    document.body.appendChild(container);

    var invoiceEl = container.querySelector('.invoice-a4');
    if (invoiceEl) invoiceEl.style.setProperty('--fs-base', fontSize);

    return html2canvas(invoiceEl, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      width: 794,
      windowWidth: 894
    }).then(function (canvas) {
      var jsPDF = window.jspdf.jsPDF;
      var pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      var imgData = canvas.toDataURL('image/jpeg', 0.95);
      var pdfWidth = 210;
      var pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, Math.min(pdfHeight, 297));

      var filename = 'Invoice_' + (invoice.invoiceNumber || 'draft') + '_' +
        App.Utils.formatDate(invoice.invoiceDate) + '.pdf';
      pdf.save(filename);
      App.Utils.showToast('PDF downloaded');
    }).catch(function (err) {
      console.error('PDF generation error:', err);
      App.Utils.showToast('Error generating PDF');
    }).finally(function () {
      if (container.parentNode) document.body.removeChild(container);
    });
  }
};
