(()=>{
 const root=document.documentElement, k=root.dataset.wing, url=new URL(location.href);
 if(k==='index'&&['view','exhibit','challenge','room','hall'].some(x=>url.searchParams.has(x))){location.replace((window.MXFiles.mount+'/rotunda/index.html')+location.search+location.hash);return}
 try {
  if(!localStorage.getItem('mathesis-theme')&&!window.matchMedia('(forced-colors:active)').matches)root.dataset.mtheme='dark';
  if(k!=='index'||url.searchParams.get('home')==='1')sessionStorage.setItem('mathesis-gate','1');
 }catch{}
 // A selected work has its own viewer. Avoid a second gate on that link.
 if(k?.startsWith('halls/')&&/^ex-[1-5]$/.test(url.searchParams.get('focus')||'')){
   try{sessionStorage.setItem('mathesis-rg-'+location.pathname,'1')}catch{}
 }
})();
