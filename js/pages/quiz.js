/* ================= Trang: Trắc nghiệm 4 đáp án ================= */
const Quiz=(()=>{
  const cfg={dir:'mix',lesson:'',n:10,...store.get('quiz-cfg',{})};
  let stats=store.get('quiz-stats',{});   // {từ: {bad, streak, last}} để ưu tiên từ hay sai
  let qs=[],i=0,score=0,answered=false,phase='setup';
  const wkey=e=>e.l+':'+e.w;
  const label=(v,dir)=>dir==='jv'?v.m:withKanji(v);

  // Chọn câu hỏi: ưu tiên từ từng sai > từ chưa gặp > từ lâu chưa ôn; từ đã đúng liên tiếp thì xuống thấp
  function pickWords(){
    const pool=D.vocab.filter(v=>v.w&&v.m&&(!cfg.lesson||String(v.l)===cfg.lesson)),now=Date.now();
    const pr=v=>{const s=stats[wkey(v)];return(s?s.bad*30-s.streak*10+Math.min(30,(now-s.last)/864e5*3):50)+Math.random()*15};
    return pool.map(v=>[pr(v),v]).sort((a,b)=>b[0]-a[0]).slice(0,cfg.n).map(x=>x[1]);
  }
  // Đáp án nhiễu: gần giống về cách đọc, chữ Hán, bài; loại các từ trùng nghĩa để không có 2 đáp án đúng
  function distractors(e){
    const r=rom(e),ks=kanjiOnly(e),es=segs(e.m);
    const scored=D.vocab.filter(v=>v!==e&&v.w!==e.w&&v.m&&v.m!==e.m&&!segs(v.m).some(s=>es.includes(s))).map(v=>{
      let s=Math.random()*2;const rv=rom(v);
      if(r&&rv)s+=Math.max(0,6-lev(r,rv)*2);
      if(ks.length&&kanjiOnly(v).some(c=>ks.includes(c)))s+=4;
      s+=v.l===e.l?2:Math.abs(v.l-e.l)<=2?1:0;
      return[s,v];
    }).sort((a,b)=>b[0]-a[0]);
    const out=[];
    for(const[,v]of scored){if(out.length===3)break;if(!out.some(o=>o.m===v.m||o.w===v.w))out.push(v)}
    return out;
  }
  function start(readForm=true){
    if(readForm){Object.assign(cfg,{dir:$('qzDir').value,lesson:$('qzLesson').value,n:+$('qzN').value});store.set('quiz-cfg',cfg)}
    qs=shuffle(pickWords()).map(e=>({e,dir:cfg.dir==='mix'?(Math.random()<.5?'jv':'vj'):cfg.dir,opts:shuffle([e,...distractors(e)])}));
    i=0;score=0;phase=qs.length?'play':'setup';render();
  }
  function answer(k){
    if(answered)return;
    const q=qs[i],ok=q.opts[k]===q.e;answered=true;q.miss=!ok;
    if(ok)score++;
    const s=stats[wkey(q.e)]||{bad:0,streak:0,last:0};
    ok?s.streak++:(s.bad++,s.streak=0);s.last=Date.now();stats[wkey(q.e)]=s;store.set('quiz-stats',stats);
    document.querySelectorAll('.qz-opt').forEach((b,j)=>{b.disabled=true;if(q.opts[j]===q.e)b.classList.add('ok');else if(j===k)b.classList.add('bad')});
    const exp=q.opts.map(v=>`<div class="qz-exp ${v===q.e?'ok':'bad'}"><div><b class="jp">${esc(withKanji(v))}</b>${v.r?' · '+esc(v.r):''} ${v===q.e?'✔ đáp án đúng':''}</div><div class="none">${v.h?'Âm Hán: '+esc(v.h)+' · ':''}Nghĩa: ${esc(v.m)} · Bài ${v.l}</div></div>`).join('');
    $('qzFb').innerHTML=`<p class="qz-res ${ok?'ok':'bad'}">${ok?'✅ Chính xác!':'❌ Chưa đúng. Đáp án đúng: '+esc(label(q.e,q.dir))}</p>${exp}<div class="row"><button class="btn primary" id="qzNext">${i+1<qs.length?'Câu tiếp ›':'Xem kết quả'}</button></div>`;
    $('qzNext').focus();
  }
  function render(){
    const box=$('qzBox');answered=false;
    if(phase==='setup'){
      box.innerHTML=`<h2>Trắc nghiệm 4 đáp án</h2><div class="qz-set">
        <label for="qzDir">Chiều hỏi</label><select id="qzDir"><option value="jv">Từ Nhật → chọn nghĩa Việt</option><option value="vj">Nghĩa Việt → chọn từ Nhật</option><option value="mix">Ngẫu nhiên cả hai chiều</option></select>
        <label for="qzLesson">Phạm vi</label><select id="qzLesson">${lessonOptions(cfg.lesson)}</select>
        <label for="qzN">Số câu</label><select id="qzN">${[10,20,30].map(n=>`<option value="${n}"${n===cfg.n?' selected':''}>${n} câu</option>`).join('')}</select></div>
        <p class="none">Đáp án sai là các từ gần giống (cách đọc, chữ Hán, cùng bài). Câu hỏi ưu tiên từ bạn từng trả lời sai, từ chưa gặp và từ lâu chưa ôn.</p>
        <div class="row"><button class="btn primary" id="qzStart">Bắt đầu</button><button class="btn" id="qzReset">Xóa lịch sử trắc nghiệm</button></div>`;
      $('qzDir').value=cfg.dir;
    }else if(phase==='play'){
      const q=qs[i];
      box.innerHTML=`<p class="none">Câu ${i+1}/${qs.length} · Đúng ${score}</p>
        <div class="qz-q${q.dir==='jv'?'':' vi'}">${esc(q.dir==='jv'?withKanji(q.e):q.e.m)}</div>
        <p class="none" style="text-align:center">${q.dir==='jv'?'Chọn nghĩa tiếng Việt đúng':'Chọn từ tiếng Nhật đúng'} (phím 1–4)</p>
        ${q.opts.map((o,k)=>`<button class="btn qz-opt${q.dir==='jv'?'':' jp'}" data-k="${k}">${k+1}. ${esc(label(o,q.dir))}</button>`).join('')}<div id="qzFb"></div>`;
    }else{
      const wrong=qs.filter(q=>q.miss);
      box.innerHTML=`<h2>Kết quả: ${score}/${qs.length}</h2>${wrong.length?`<h3>Các từ cần ôn lại</h3>${wrong.map(q=>`<div class="qz-exp bad"><b class="jp">${esc(withKanji(q.e))}</b>${q.e.r?' · '+esc(q.e.r):''}<div class="none">${esc(q.e.m)}</div></div>`).join('')}`:'<p class="none">Bạn trả lời đúng hết. Tuyệt vời!</p>'}<div class="row"><button class="btn primary" id="qzStart2">Làm lại</button><button class="btn" id="qzBack">Đổi cài đặt</button></div>`;
    }
  }
  $('qzBox').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.id==='qzStart')start();
    else if(b.id==='qzStart2')start(false);
    else if(b.id==='qzBack'){phase='setup';render()}
    else if(b.id==='qzReset'){if(confirm('Xóa lịch sử trắc nghiệm?')){stats={};store.del('quiz-stats')}}
    else if(b.id==='qzNext'){if(i+1<qs.length){i++;render()}else{phase='end';render()}}
    else if(b.dataset.k!==undefined)answer(+b.dataset.k);
  });
  addEventListener('keydown',e=>{
    if($('quiz').hidden||phase!=='play'||e.target.tagName==='SELECT')return;
    if(/^[1-4]$/.test(e.key))answer(+e.key-1);
  });
  render();
  return {open(){}};
})();
