// All ISBNs, readings and downloads also work without JavaScript.
(() => {
  if (!navigator.clipboard?.writeText) return;
  const status = document.getElementById('status');
  let timer;
  for (const span of document.querySelectorAll('.isbn')) {
    const isbn = span.textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Copy ISBN ' + isbn);
    button.title = 'Copy ISBN';
    button.innerHTML = '<svg aria-hidden="true"><use href="#copy"/></svg>';
    span.after(button);
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(isbn);
        status.textContent = 'Copied ISBN ' + isbn;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(span);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'ISBN selected. Use Copy to save it.';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { status.textContent = ''; }, 3000);
    });
  }
})();
