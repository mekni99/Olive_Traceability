/*
 * Print a document node in a dedicated popup window.
 *
 * Printing directly from the page doesn't work for documents rendered inside
 * the drawer: the scrollable/transformed sheet containers clip overflowing
 * content, so anything beyond page 1 is cut off. Copying the node — together
 * with the page's stylesheets — into a clean popup gives reliable pagination.
 */
export function printNode(nodeId: string, title: string) {
  const node = document.getElementById(nodeId);
  if (!node) {
    window.print();
    return;
  }
  const win = window.open("", "_blank", "width=960,height=720");
  if (!win) {
    window.print();
    return;
  }
  const styles = [...document.querySelectorAll('style, link[rel="stylesheet"]')]
    .map((el) => el.outerHTML)
    .join("");
  win.document.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title}</title>
    ${styles}
    <style>
      @page { size: A4 portrait; margin: 0; }
      html, body { margin: 0; padding: 0; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      #${nodeId} {
        border: none !important;
        box-shadow: none !important;
        border-radius: 0 !important;
        margin: 0 !important;
        max-width: none !important;
        width: 100% !important;
      }
      .doc-page-break { break-before: page; }
    </style>
  </head>
  <body>${node.outerHTML}</body>
</html>`);
  win.document.close();
  let printed = false;
  const go = () => {
    if (printed) return;
    printed = true;
    win.focus();
    win.print();
  };
  win.onload = go;
  setTimeout(go, 900);
}
