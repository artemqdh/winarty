// One-off helper for Phase 2: point in-scope CDN script tags at /vendor/.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

const PDF_ENGINE = "document.body.insertAdjacentHTML('afterbegin','<div style=&quot;display:block&quot;>x</div>')";
// build onerror handlers without nested-quote problems
const errPdf = "var d=document.createElement('div');d.textContent='Could not load the PDF engine. Check your connection and reload.';d.setAttribute('style','padding:12px 16px;text-align:center;background:var(--surface,#1e293b);color:var(--text,#f8fafc);border-bottom:1px solid var(--border,#334155);font:14px/1.5 sans-serif');document.body.prepend(d)";
const errLib = "var d=document.createElement('div');d.textContent='Could not load a required library. Check your connection and reload.';d.setAttribute('style','padding:12px 16px;text-align:center;background:var(--surface,#1e293b);color:var(--text,#f8fafc);border-bottom:1px solid var(--border,#334155);font:14px/1.5 sans-serif');document.body.prepend(d)";

// [cdnUrl, vendorPath, errKind]
const MAP = [
  ['https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js', '../../vendor/pdf-lib@1.17.1/pdf-lib.min.js', 'pdf'],
  ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', '../../vendor/pdfjs-dist@3.11.174/pdf.min.js', 'pdfjs'],
  ['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/legacy/build/pdf.min.js', '../../vendor/pdfjs-dist@3.11.174/pdf.min.js', 'pdfjs'],
  ['https://unpkg.com/pdfjs-dist@3.11.174/legacy/build/pdf.min.js', '../../vendor/pdfjs-dist@3.11.174/pdf.min.js', 'pdfjs'],
  ['https://unpkg.com/jszip@3.10.1/dist/jszip.min.js', '../../vendor/jszip@3.10.1/jszip.min.js', 'lib'],
  ['https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', '../../vendor/jszip@3.10.1/jszip.min.js', 'lib'],
  ['https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', '../../vendor/jszip@3.10.1/jszip.min.js', 'lib'],
  ['https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', '../../vendor/jspdf@2.5.1/jspdf.umd.min.js', 'lib'],
  ['https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js', '../../vendor/jspdf@2.5.1/jspdf.umd.min.js', 'lib'],
  ['https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js', '../../vendor/jspdf-autotable@3.8.2/jspdf.plugin.autotable.min.js', 'lib'],
  ['https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js', '../../vendor/papaparse@5.4.1/papaparse.min.js', 'lib'],
  ['https://unpkg.com/browser-image-compression@2.0.2/dist/browser-image-compression.js', '../../vendor/browser-image-compression@2.0.2/browser-image-compression.js', 'lib'],
];

const WORKER = "pdfjsLib.GlobalWorkerOptions.workerSrc='../../vendor/pdfjs-dist@3.11.174/pdf.worker.min.js'";
const files = process.argv.slice(2);
for (const rel of files) {
  const f = path.join(ROOT, rel);
  let h = fs.readFileSync(f, 'utf8');
  const orig = h;
  for (const [cdn, vend, kind] of MAP) {
    const err = kind === 'pdf' || kind === 'pdfjs' ? errPdf : errLib;
    const re = new RegExp('<script src="' + cdn.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"></script>', 'g');
    h = h.replace(re, `<script src="${vend}" onerror="${err}"></script>`);
  }
  // pdf.js worker: rewrite existing workerSrc URL, else inject after pdf.min.js tag
  if (h.includes('vendor/pdfjs-dist@3.11.174/pdf.min.js')) {
    h = h.replace(/pdf\.worker\.min\.js'\s*;/g, "pdf.worker.min.js';"); // noop safeguard
    h = h.replace(/(['"])https?:\/\/(?:cdnjs\.cloudflare\.com\/ajax\/libs\/pdf\.js\/3\.11\.174|cdn\.jsdelivr\.net\/npm\/pdfjs-dist@3\.11\.174\/legacy\/build)\/pdf\.worker\.min\.js\1/, "'../../vendor/pdfjs-dist@3.11.174/pdf.worker.min.js'");
    if (!h.includes('workerSrc')) {
      h = h.replace(/(<script src="\.\.\/\.\.\/vendor\/pdfjs-dist@3\.11\.174\/pdf\.min\.js"[^>]*><\/script>)/,
        `$1\n  <script>${WORKER};</script>`);
    }
  }
  if (h !== orig) { fs.writeFileSync(f, h); console.log('updated', rel); }
  else console.log('NO CHANGE', rel);
}
