(() => {
  const root=document.documentElement, toggle=document.querySelector('.theme'), symbol=toggle.querySelector('.theme-symbol');
  function apply(theme) {
    root.dataset.theme=theme;
    toggle.setAttribute('aria-label',theme==='dark'?'Switch to light theme':'Switch to dark theme');
    symbol.textContent=theme==='dark'?'☼':'☾';
    document.querySelector('meta[name="theme-color"]').content=theme==='dark'?'#06070e':'#f8f9ff';
  }
  let stored;try{stored=localStorage.getItem('portfolio-theme')}catch{}
  apply(stored==='light'?'light':'dark');
  toggle.addEventListener('click',()=>{const next=root.dataset.theme==='dark'?'light':'dark';apply(next);try{localStorage.setItem('portfolio-theme',next)}catch{}});
  const menu=document.querySelector('.menu-button'), nav=document.querySelector('#main-nav'), links=[...nav.querySelectorAll('a')];
  function close(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}
  menu.addEventListener('click',()=>{if(nav.classList.contains('open'))close();else{nav.classList.add('open');menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close navigation')}});
  links.forEach(link=>link.addEventListener('click',close));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){close();menu.focus()}});
  const sections=links.map(a=>document.querySelector(a.getAttribute('href')));
  function active(){let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<=150)current=section;
    if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-15)current=sections.at(-1);
    links.forEach(a=>{const isActive=a.hash==='#'+current.id;a.classList.toggle('active',isActive);if(isActive)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
  let requested=false;window.addEventListener('scroll',()=>{if(!requested){requested=true;requestAnimationFrame(()=>{active();requested=false})}},{passive:true});active();
  document.getElementById('year').textContent=new Date().getFullYear();
})();

(() => {
  const address = document.querySelector('.contact-actions .email');
  const status = document.getElementById('copy-status');
  document.getElementById('copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      status.textContent = ' Email address copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = ' Select Copy to save the highlighted address.';
    }
  });
})();
