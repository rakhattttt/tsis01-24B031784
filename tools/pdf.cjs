// Usage: node pdf.cjs in1.html out1.pdf [in2.html out2.pdf ...]
// Prints each HTML file to an A4 PDF with page numbers (same settings as the submitted PDFs).
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const a = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage();
  for (let i = 0; i < a.length; i += 2) {
    await p.goto('file://' + path.resolve(a[i]));
    await p.pdf({ path: a[i + 1], format: 'A4', printBackground: true, preferCSSPageSize: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:7pt;width:100%;text-align:center;color:#888"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  }
  await b.close();
})();
