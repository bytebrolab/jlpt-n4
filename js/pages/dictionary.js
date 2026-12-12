/* ================= Trang: Tra từ ================= */
const Tra=(()=>{
  const FIELDS={v:['w','k','h','r','m'],k:['k','h','m','ex','r','em','n','x']};
  const WEIGHT={w:3,k:3,h:3,r:2,m:2,ex:2,em:2,n:1,x:1};
  // Chuẩn hóa để so khớp: bỏ dấu tiếng Việt, katakana→hiragana, full-width→half-width, bỏ ký hiệu
  const norm=s=>{
    s=(s||'').normalize('NFKC').toLowerCase();
    s=s.replace(/[\u00c0-\u1ef9]/g,c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'')).replace(/đ/g,'d');
    s=s.replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));
    return s.replace(/[~〜～\[\]()（）「」『』＜＞<>・,.;:!?？！、。/／\-–—_'"]/g,' ').replace(/\s+/g,' ').trim();
  };
  items.forEach(e=>{
    e._n=Object.fromEntries(FIELDS[e.t].map(f=>[f,norm(e[f])]));
    e._all=Object.values(e._n).join(' | ');
  });
  let q='',limit=80,sel=null,results=[];

  function search(){
    const toks=norm(q).split(' ').filter(Boolean),out=[];
    for(const e of items){
      let score=0;
      for(const t of toks){
        if(!e._all.includes(t)){score=-1;break}
        score+=Math.max(1,...FIELDS[e.t].map(f=>{
          const v=e._n[f],i=v?v.indexOf(t):-1;
          return i<0?0:(v===t?100:i===0?60:v[i-1]===' '?40:15)*(WEIGHT[f]||1);
        }));
      }
      if(score>=0)out.push([score+(toks.length&&e.t==='k'?5:0),e]);
    }
    if(toks.length)out.sort((a,b)=>b[0]-a[0]||a[1].id-b[1].id);
    return out.map(x=>x[1]);
  }
  function itemHtml(e){
    const cur=sel===e.id?' aria-current':'';
    if(e.t==='k')return `<button class="item" data-id="${e.id}"${cur}><div class="big k">${esc(e.k)}</div><div><div class="t1"><span class="tag">Hán tự</span>${esc(e.h)}${e.ex?' · '+esc(e.ex):''}</div><div class="t2">${esc(e.m||e.em)}</div></div></button>`;
    const main=e.k&&!/[\u3040-\u30ff]/.test(e.k)?e.k:e.w;
    return `<button class="item" data-id="${e.id}"${cur}><div class="big${main.length>5?' sm':''}">${esc(main)}</div><div><div class="t1">${esc(e.w)}${e.h?' · '+esc(e.h):''}</div><div class="t2">${esc(e.m)}${e.r?' — '+esc(e.r):''}</div></div></button>`;
  }
  function renderList(){
    results=search();
    const shown=results.slice(0,limit);
    $('count').textContent=results.length+' kết quả';
    $('list').innerHTML=results.length
      ?shown.map(itemHtml).join('')+(results.length>shown.length?`<button class="more" id="more">Hiện thêm (${results.length-shown.length})</button>`:'')
      :'<div class="empty">Không tìm thấy kết quả. Thử gõ ngắn hơn, bỏ dấu, hoặc dùng romaji / hiragana.</div>';
  }
  const kcard=k=>`<button class="kc" data-id="${k.id}"><div class="kb">${esc(k.k)}</div><div><div class="kt">${esc(k.h)}${k.m?' — '+esc(k.m):''}</div><div class="kn">${esc(k.n)}</div></div></button>`;
  const relVocab=(ch,self)=>{
    const rel=vocabWith([ch],self).slice(0,30);
    return rel.length?`<h3>Từ vựng có chứa ${esc(ch)}</h3><div class="chips">${rel.map(v=>`<button class="chp" data-id="${v.id}"><span class="jp">${esc(v.w)}</span><small>${esc(v.m)}</small></button>`).join('')}</div>`:'';
  };
  function renderDetail(){
    const e=items[sel],el=$('detail');
    if(!e){el.innerHTML='<div class="empty">Chọn một mục trong danh sách để xem chi tiết.</div>';return}
    let h;
    if(e.t==='k'){
      const same=(kanjiMap[e.k]||[]).filter(k=>k!==e);
      h=`<p class="big k">${esc(e.k)}</p><p class="dsub">Hán tự · Bài ${e.l}</p><dl>${row('Âm Hán',e.h)}${row('Nghĩa',e.m)}${row('Cách nhớ',e.n)}${row('Ví dụ',e.ex,'jp')}${row('Cách đọc',e.r)}${row('Nghĩa ví dụ',e.em)}${row('Ghi chú',e.x)}</dl>`
        +(same.length?`<h3>Mục khác của ${esc(e.k)}</h3>${same.map(kcard).join('')}`:'')+relVocab(e.k,null);
    }else{
      const chars=hanOf(e),found=chars.flatMap(c=>kanjiMap[c]||[]);
      h=`<p class="big">${esc(e.k||e.w)}</p><p class="dsub">${e.k?esc(e.w):'&nbsp;'}</p><dl>${row('Từ vựng',e.w,'jp')}${row('Hán tự',e.k,'jp')}${row('Âm Hán',e.h)}${row('Phát âm',e.r)}${row('Nghĩa',e.m)}${row('Vị trí','Bài '+e.l+(e.s?' · '+e.s:'')+' · PDF trang '+e.p)}</dl>`
        +(found.length?`<h3>Chữ Hán trong từ này</h3>${found.map(kcard).join('')}`:'')+(chars[0]?relVocab(chars[0],e):'');
    }
    el.innerHTML=h;el.scrollTop=0;
  }
  function select(id){
    sel=id;renderDetail();
    document.querySelectorAll('.item').forEach(b=>b.toggleAttribute('aria-current',+b.dataset.id===id));
    $('tra').classList.add('show-detail');
    history.replaceState(null,'','#tra/'+id);
  }
  const closeDetail=()=>$('tra').classList.remove('show-detail');

  $('q').addEventListener('click',closeDetail);
  $('q').addEventListener('input',e=>{closeDetail();q=e.target.value;limit=80;renderList();$('list').scrollTop=0});
  $('list').addEventListener('click',e=>{
    if(e.target.id==='more'){limit+=120;renderList();return}
    const b=e.target.closest('.item');if(b)select(+b.dataset.id);
  });
  $('detail').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)select(+b.dataset.id)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('tra').hidden)closeDetail()});

  renderList();renderDetail();
  return {open(arg){if(arg&&items[+arg]&&sel!==+arg)select(+arg)}};
})();
