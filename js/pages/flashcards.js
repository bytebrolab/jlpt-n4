/* ================= Trang: Học từ ================= */
const Hoc=(()=>{
  const S={mode:'jp',lesson:'',shuf:true,deck:[],i:0,flip:false};
  const src=()=>S.mode==='kanji'?D.kanji:D.vocab;
  const aiKey=e=>e.l+':'+e.w;
  let AI=store.get('hoc-ai-v1',{});   // cache kết quả AI theo từng từ

  /* ----- Khối thông tin mặt sau ----- */
  const exHtml=xs=>xs.map(x=>`<div class="ex"><div class="j">${esc(x.jp).replace(/\[(.*?)\]/g,'<mark>$1</mark>')}</div>${x.ro?`<div class="ro">（${esc(x.ro)}）</div>`:''}<div class="v">（${esc(x.vi)}）</div></div>`).join('');

  function aiBlock(e){
    if(S.mode==='kanji')return '';
    const r=AI[aiKey(e)];
    if(!r)return '<div class="ai"><h3>Câu ví dụ</h3><button class="btn aibtn">Tạo 5 câu ví dụ + đồng/trái nghĩa</button><p class="none" id="aimsg"></p></div>';
    const list=(a,cls)=>(a||[]).map(s=>chipFromStr(String(s),cls)).join('');
    return `<div class="ai"><h3>Câu ví dụ (do AI tạo)</h3>${exHtml(r.ex||[])}${chips('Đồng nghĩa / gần nghĩa (AI)',list(r.syn))}${chips('Trái nghĩa (AI)',list(r.ant,'a'))}</div>`;
  }
  function kanjiBox(e){
    const cs=hanOf(e);if(!cs.length)return '';
    const cards=cs.flatMap(c=>kanjiMap[c]
      ?kanjiMap[c].map(k=>`<div class="kc"><div class="kb">${esc(k.k)}</div><div><div class="kt">${esc(k.h)}${k.m?' — '+esc(k.m):''}</div>${k.n?`<div class="kn">${esc(k.n)}</div>`:''}${k.ex?`<div class="kx"><span class="jp">${esc(k.ex)}</span>${k.r?'（'+esc(k.r)+'）':''}${k.em?' — '+esc(k.em):''}</div>`:''}</div></div>`)
      :[`<div class="kc"><div class="kb">${esc(c)}</div><div class="none">Chưa có giải thích chi tiết cho chữ này trong dữ liệu.</div></div>`]);
    return `<h3>Giải thích chữ Hán</h3>${cards.join('')}`;
  }
  function relBox(e){
    const x=S.mode!=='kanji'&&SYN[aiKey(e)];
    let h='';
    if(S.mode!=='kanji'){
      h=x?chips('Đồng nghĩa / gần nghĩa',(x.s||[]).map(s=>chipFromStr(s)).join(''))+chips('Từ trái nghĩa',(x.a||[]).map(s=>chipFromStr(s,'a')).join(''))
         :'<h3>Gần nghĩa / trái nghĩa</h3><p class="none">Chưa có dữ liệu gần nghĩa, trái nghĩa cho từ này.</p>';
    }
    const auto=vocabWith(hanOf(e),e).slice(0,10).map(v=>chip(withKanji(v),v.m));
    return h+chips('Từ liên quan',((x&&x.r)||[]).map(s=>chipFromStr(s)).concat(auto).join(''));
  }
  // Từ có chung nghĩa tiếng Việt (kể cả khác loại từ)
  let meaningIndex=null;
  function meanBox(e){
    if(!meaningIndex){meaningIndex={};D.vocab.forEach(v=>segs(v.m).forEach(s=>(meaningIndex[s]??=[]).push(v)))}
    const seen=new Set([e.w]),out=[];
    for(const s of segs(e.m)){
      const a=meaningIndex[s]||[];
      if(a.length>12)continue;
      for(const v of a)if(!seen.has(v.w)&&!/[（）。]/.test(v.w)){seen.add(v.w);out.push(v)}
    }
    out.sort((x,y)=>Math.abs(x.l-e.l)-Math.abs(y.l-e.l));
    return chips('Từ cùng nghĩa trong dữ liệu (kể cả khác loại từ)',out.slice(0,15).map(v=>chip(withKanji(v),v.m)).join(''));
  }
  // Từ đồng âm / đọc gần giống / viết gần giống
  function simBox(e){
    const r=rom(e),k=kanjiOnly(e),same=[],near=[],look=[];
    for(const v of D.vocab){
      if(v===e||v.w===e.w||/[（）。]/.test(v.w))continue;
      const rv=rom(v);
      if(r.length>=3&&rv.length>=3){
        if(r===rv)same.push([0,v]);
        else{const d=lev(r,rv);if(d<=(Math.min(r.length,rv.length)>=6?2:1)&&Math.abs(r.length-rv.length)<=1)near.push([d,v])}
      }
      const kv=kanjiOnly(v);
      if(k.length>=2&&kv.length===k.length&&k.filter((c,i)=>c!==kv[i]).length===1)look.push([0,v]);
    }
    const fmt=(a,n)=>a.sort((x,y)=>x[0]-y[0]||Math.abs(x[1].l-e.l)-Math.abs(y[1].l-e.l)).slice(0,n).map(x=>chip(withKanji(x[1]),x[1].m)).join('');
    return chips('Đồng âm (đọc giống hệt, khác từ)',fmt(same,8))+chips('Đọc gần giống (dễ nhầm)',fmt(near,10))+chips('Viết gần giống (khác 1 chữ Hán)',fmt(look,8));
  }

  /* ----- Mặt trước / mặt sau ----- */
  const front=e=>S.mode==='jp'?`<div class="q">${esc(e.w)}</div>`:S.mode==='kanji'?`<div class="q k">${esc(e.k)}</div>`:`<div class="q vi">${esc(e.m)}</div>`;
  function back(e){
    if(S.mode==='kanji')return `<p class="big k">${esc(e.k)}</p><dl>${row('Âm Hán',e.h)}${row('Nghĩa',e.m)}${row('Cách nhớ',e.n)}${row('Ví dụ',e.ex,'jp')}${row('Cách đọc',e.r)}${row('Nghĩa ví dụ',e.em)}${row('Ghi chú',e.x)}</dl>`+relBox(e);
    const dash=(l,v,c)=>row(l,v||'—',c);
    return (S.mode==='vi'?`<p class="big">${esc(e.k||e.w)}</p>`:'')
      +`<dl>${S.mode==='vi'?dash('Từ vựng',e.w,'jp'):''}${dash('Hán tự',e.k,'jp')}${dash('Âm Hán',e.h)}${dash('Phát âm',e.r)}${dash('Nghĩa',e.m)}${dash('Vị trí','Bài '+e.l+(e.s?' · '+e.s:''))}</dl>`
      +aiBlock(e)+kanjiBox(e)+relBox(e)+meanBox(e)+simBox(e);
  }

  /* ----- Gọi Groq ----- */
  async function genAI(){
    const e=S.deck[S.i],btn=document.querySelector('.aibtn'),msg=$('aimsg');
    if(!e)return;
    const key=Key.get();
    if(!key){msg.innerHTML='Chưa có Groq API key. Hãy nhập key tại <a href="#caidat">Cài đặt</a>.';return}
    btn.disabled=true;btn.textContent='Đang tạo…';
    const prompt=`Bạn là giáo viên tiếng Nhật cho người Việt. Từ: ${e.w}${e.k?'（'+e.k+'）':''}, nghĩa: ${e.m||''}.
Chỉ trả về JSON hợp lệ đúng dạng: {"ex":[{"jp":"","ro":"","vi":""}],"syn":[""],"ant":[""]}.
- ex: đúng 5 câu ví dụ phức tạp (ngữ pháp N4 như て-form, ので, たら, ために, ておきます), chủ yếu dùng từ vựng N5-N4, mỗi câu chứa từ đã cho và đặt đúng dạng từ đó trong [ ].
- ro: romaji Hepburn có dấu ngang, tách từ, chữ cái đầu viết hoa.
- vi: nghĩa tiếng Việt.
- syn: tối đa 8 từ đồng nghĩa hoặc gần nghĩa, kể cả khác loại từ, dạng "かな 漢字 — nghĩa tiếng Việt".
- ant: các từ trái nghĩa cùng dạng, mảng rỗng nếu không có.`;
    try{
      const res=await fetch(GROQ_URL,{
        method:'POST',
        headers:{'Content-Type':'application/json',Authorization:`Bearer ${key}`},
        body:JSON.stringify({model:GROQ_MODEL,messages:[{role:'user',content:prompt}],response_format:{type:'json_object'},temperature:0.7,max_tokens:4096}),
      });
      if(!res.ok){const err=new Error('http');err.status=res.status;throw err}
      const text=(await res.json()).choices[0].message.content.replace(/^```(?:json)?|```$/g,'').trim();
      const r=JSON.parse(text);
      if(!r||!Array.isArray(r.ex)||!r.ex.length)throw new Error('bad format');
      AI[aiKey(e)]=r;store.set('hoc-ai-v1',AI);
      if(S.deck[S.i]===e)render();
    }catch(err){
      btn.disabled=false;btn.textContent='Thử lại';
      const s=err.status;
      msg.textContent=s===401||s===403?'Key Groq không hợp lệ hoặc chưa được cấp quyền.'
        :s===429?'Đã hết lượt gọi Groq, hãy thử lại sau ít phút.':'Chưa tạo được, hãy kiểm tra key và mạng rồi thử lại.';
      console.error(err);
    }
  }

  /* ----- Điều khiển ----- */
  function build(){
    const a=src().filter(e=>!S.lesson||String(e.l)===S.lesson);
    S.deck=S.shuf?shuffle(a.slice()):a;S.i=0;S.flip=false;render();
  }
  function render(){
    const n=S.deck.length,e=S.deck[S.i];
    document.querySelectorAll('#modes .btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
    $('nav').hidden=!n;
    $('prog').textContent=n?`${S.i+1}/${n}`:'';
    if(!n){$('card').innerHTML='<div class="done">Không có thẻ nào ở bài này.</div>';return}
    $('card').innerHTML=S.flip?back(e):`<div class="front">${front(e)}<div class="hint">Nhớ nghĩa trước, rồi bấm vào thẻ để lật</div></div>`;
    $('flip').textContent=S.flip?'Úp thẻ':'Lật thẻ';
    $('prev').disabled=S.i===0;$('next').disabled=S.i>=n-1;
    if(S.flip)$('hoc').scrollTop=0;
  }
  const toggle=()=>{if(S.deck.length){S.flip=!S.flip;render()}};
  const go=d=>{const j=S.i+d;if(j>=0&&j<S.deck.length){S.i=j;S.flip=false;render()}};

  $('card').addEventListener('click',ev=>{
    if(ev.target.closest('.aibtn')){genAI();return}
    if(ev.target.closest('.ai,a')||String(getSelection()))return;   // không lật khi bấm vào khối AI hoặc đang bôi đen chữ
    toggle();
  });
  $('flip').addEventListener('click',toggle);
  $('prev').addEventListener('click',()=>go(-1));
  $('next').addEventListener('click',()=>go(1));
  $('modes').addEventListener('click',e=>{const b=e.target.closest('.btn');if(b){S.mode=b.dataset.m;build()}});
  $('lesson').addEventListener('change',e=>{S.lesson=e.target.value;build()});
  $('shuf').addEventListener('change',e=>{S.shuf=e.target.checked;build()});
  addEventListener('keydown',e=>{
    if($('hoc').hidden||['SELECT','BUTTON','INPUT','TEXTAREA'].includes(e.target.tagName))return;
    if(e.key===' '||e.key==='Enter'){e.preventDefault();toggle()}
    else if(e.key==='ArrowRight')go(1);
    else if(e.key==='ArrowLeft')go(-1);
  });
  $('lesson').innerHTML=lessonOptions('');
  build();
  return {open:render};
})();
