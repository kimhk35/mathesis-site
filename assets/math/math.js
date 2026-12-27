// MATHESIS 수식 · 글 속의 $…$ (글줄 수식) 와 $$…$$ (가운데 큰 수식) 를 KaTeX 로 조판한다
// 페이지가 나중에 그려 넣는 글(인물 사전, 차시 등)도 지켜보다가 바로 조판한다
(() => {
  if (window.MathesisMath) return;
  const me = document.currentScript && document.currentScript.src;
  const base = me ? me.replace(/assets\/math\/math\.js.*$/, '') : '/';
  const K = base + 'assets/vendor/katex/';
  const OPT = {
    delimiters: [{ left: '$$', right: '$$', display: true }, { left: '\\[', right: '\\]', display: true }, { left: '$', right: '$', display: false }, { left: '\\(', right: '\\)', display: false }],
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option', 'title', 'svg', 'canvas'],
    ignoredClasses: ['no-math', 'katex'],
    throwOnError: false, strict: 'ignore', trust: false,
    macros: { '\\R': '\\mathbb{R}', '\\N': '\\mathbb{N}', '\\Z': '\\mathbb{Z}', '\\Q': '\\mathbb{Q}', '\\C': '\\mathbb{C}' },
  };
  const has = n => /\$|\\\(|\\\[/.test(n.textContent || '');
  // 속성(title, aria-label, alt …)에는 조판을 못 하니 읽기 쉬운 기호로 · $\sqrt{2}$ → √2, $x^2$ → x²
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', n: 'ⁿ', '-': '⁻', '+': '⁺' };
  const SYM = [['\\pi', 'π'], ['\\times', '×'], ['\\cdot', '·'], ['\\le', '≤'], ['\\ge', '≥'], ['\\ne', '≠'], ['\\approx', '≈'], ['\\ldots', '…'], ['\\dots', '…'], ['\\infty', '∞'], ['\\to', '→'], ['\\div', '÷'], ['^\\circ', '°'], ['\\alpha', 'α'], ['\\theta', 'θ'], ['\\in', '∈'], ['\\sum', '∑'], ['\\int', '∫'], ['\\pm', '±'], ['\\left', ''], ['\\right', ''], ['\\,', ' '], ['\\;', ' ']];
  const plain = s => String(s).replace(/\$([^$]+)\$/g, (_, t) => {
    t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\sqrt\{([^{}]*)\}/g, '√$1');
    t = t.replace(/\^\{([0-9n+-]+)\}|\^([0-9n])/g, (m, a, b) => [...(a || b)].map(c => SUP[c] || c).join(''));
    for (const [a, b] of SYM) t = t.split(a).join(b);
    return t.replace(/\\(sin|cos|tan|log|ln|lim|max|min|exp)/g, '$1').replace(/\\mathrm\{([^}]*)\}/g, '$1').replace(/[{}\\]/g, '').replace(/\s+/g, ' ').trim();
  });
  const ATTRS = ['title', 'aria-label', 'alt', 'placeholder', 'data-tip'];
  function fixAttrs(root) {
    if (!root || !root.querySelectorAll) return;
    for (const el of [root, ...root.querySelectorAll('[title],[aria-label],[alt],[placeholder],[data-tip]')])
      for (const a of ATTRS) { const v = el.getAttribute && el.getAttribute(a); if (v && /\$[^$]+\$/.test(v)) el.setAttribute(a, plain(v)); }
  }
  if (/\$[^$]+\$/.test(document.title)) document.title = plain(document.title);
  let ready = false, queue = new Set(), timer = 0;
  function render(el) { if (!ready) { queue.add(el); return; } try { window.renderMathInElement(el, OPT); } catch (e) { } }
  function flush() { timer = 0; const list = [...queue]; queue.clear(); list.forEach(el => el.isConnected && render(el)); }
  function load(tag, attrs) { return new Promise((ok, no) => { const e = document.createElement(tag); Object.assign(e, attrs); e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  const css = load('link', { rel: 'stylesheet', href: K + 'katex.min.css' });
  load('script', { src: K + 'katex.min.js' }).then(() => load('script', { src: K + 'auto-render.min.js' })).then(() => {
    ready = true; render(document.body); flush(); fixAttrs(document.body);
    window.dispatchEvent(new Event('mathesis-math'));
    new MutationObserver(ms => {
      for (const m of ms) { if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v && /\$[^$]+\$/.test(v)) m.target.setAttribute(m.attributeName, plain(v)); } }
      for (const m of ms) for (const n of m.addedNodes) {
        if (n.nodeType === 1) fixAttrs(n);
        const el = n.nodeType === 1 ? n : n.parentElement;
        if (!el || el.closest('.katex, .no-math') || !has(el)) continue;
        queue.add(el);
      }
      if (queue.size && !timer) timer = setTimeout(flush, 30);
    }).observe(document.body, { childList: true, subtree: true, characterData: false, attributes: true, attributeFilter: ATTRS });
    new MutationObserver(() => { if (/\$[^$]+\$/.test(document.title)) document.title = plain(document.title); }).observe(document.head, { childList: true, subtree: true, characterData: true });
  }).catch(() => {});
  // 수식 하나를 HTML 로 · 글 속 $…$ 가 섞인 문장도 HTML 로
  const tex = (s, display) => window.katex ? window.katex.renderToString(s, { displayMode: !!display, throwOnError: false, macros: OPT.macros }) : s;
  const mix = s => String(s).split(/(\$[^$]+\$)/).map(p => /^\$[^$]+\$$/.test(p) ? tex(p.slice(1, -1)) : p.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))).join('');
  // 캔버스 위 수식 이름표 · 캔버스를 감싸는 층에 KaTeX 로 그린다
  //   const L = MathesisMath.overlay(canvas); L.clear(); L.add('$x^2$', x, y, {color, size}); L.commit();
  function overlay(cv) {
    let lay = cv.__mathLay;
    if (!lay) {
      const box = document.createElement('div'); box.className = 'mx-cvbox';
      box.style.cssText = 'position:relative;display:block;width:100%';
      cv.parentNode.insertBefore(box, cv); box.appendChild(cv);
      lay = document.createElement('div'); lay.className = 'mx-cvtex'; lay.setAttribute('aria-hidden', 'true');
      lay.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
      box.appendChild(lay); cv.__mathLay = lay;
    }
    let items = [];
    return {
      clear() { items = []; },
      add(s, x, y, o = {}) { items.push({ s, x, y, o }); },
      commit() {
        lay.innerHTML = items.map(({ s, x, y, o }) => {
          const ax = o.anchor === 'left' ? '0' : o.anchor === 'right' ? '-100%' : '-50%';
          const halo = o.halo === false ? '' : `text-shadow:0 0 3px ${o.halo || '#fffdf6'},0 0 3px ${o.halo || '#fffdf6'};`;
          return `<span style="position:absolute;left:${x}px;top:${y}px;transform:translate(${ax},-50%);white-space:nowrap;color:${o.color || 'inherit'};font-size:${o.size || 15}px;font-weight:${o.weight || 600};${halo}${o.alpha != null ? `opacity:${o.alpha};` : ''}">${mix(s)}</span>`;
        }).join('');
      },
    };
  }
  window.MathesisMath = { render, tex, mix, overlay, plain, ready: () => ready, css };
})();
