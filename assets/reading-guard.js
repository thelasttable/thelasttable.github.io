(() => {
  const selector = 'article, .blurb, .shelf .copy p, .note, .novel main img, .shelf img';
  const protectedNodes = [...document.querySelectorAll(selector)];
  const control = 'a,button,input,textarea,select,[contenteditable="true"]';
  for (const type of ['dragstart', 'selectstart', 'contextmenu']) {
    document.addEventListener(type, event => {
      const target = event.target instanceof Element ? event.target : event.target.parentElement;
      if (target?.closest(selector) && !target.closest(control)) event.preventDefault();
    }, true);
  }
  function blockCopy(event) {
    if (document.activeElement?.closest('input,textarea,[contenteditable="true"]')) return;
    const selection = window.getSelection();
    if (!selection || selection.isCollapsed) return;
    for (let i = 0; i < selection.rangeCount; i++) {
      const range = selection.getRangeAt(i);
      if (protectedNodes.some(node => range.intersectsNode(node))) {
        event.preventDefault();
        return;
      }
    }
  }
  document.addEventListener('copy', blockCopy, true);
  document.addEventListener('cut', blockCopy, true);
})();
