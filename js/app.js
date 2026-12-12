/* ================= Menu bên trái (thu gọn / mở rộng) ================= */
(()=>{
  const mobile=()=>innerWidth<=860;
  const set=(collapsed,persist)=>{
    document.body.classList.toggle('collapsed',collapsed);
    $('menuToggle').setAttribute('aria-expanded',String(!collapsed));
    if(persist)store.set('menu-collapsed',collapsed);
  };
  set(mobile()?true:store.get('menu-collapsed',false),false);
  $('menuToggle').addEventListener('click',()=>set(!document.body.classList.contains('collapsed'),!mobile()));
  $('menu').addEventListener('click',e=>{if(e.target.closest('a')&&mobile())set(true,false)});
})();

/* ================= Điều hướng (hash) ================= */
const views={hoc:Hoc,quiz:Quiz,tra:Tra,caidat:Settings};
function route(){
  const [name,arg]=location.hash.slice(1).split('/');
  const cur=views[name]?name:'hoc';
  for(const n in views)$(n).hidden=n!==cur;
  document.querySelectorAll('#menu a').forEach(a=>a.toggleAttribute('aria-current',a.getAttribute('href')==='#'+cur));
  views[cur].open(arg);
}
addEventListener('hashchange',route);
route();
