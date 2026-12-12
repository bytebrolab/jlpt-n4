/* ================= Cấu hình ================= */
const GROQ_URL='https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL='openai/gpt-oss-120b';

/* ================= Tiện ích dùng chung ================= */
const $=id=>document.getElementById(id);
const esc=s=>(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HAN=/[\u3400-\u9fff]/g;
const hanOf=e=>[...new Set(((e.k||'')+(e.w||'')).match(HAN)||[])];
const withKanji=v=>(v.k&&v.k!==v.w?`${v.w}（${v.k}）`:v.w).replace(/\[.*?\]/g,'');
const chip=(jp,vi,cls='')=>`<span class="chp ${cls}"><span class="jp">${esc(jp)}</span><small>${esc(vi)}</small></span>`;
const chipFromStr=(s,cls)=>{ // "かな 漢字 — nghĩa"
  const i=s.indexOf(' — '),[kana,kanji]=(i<0?s:s.slice(0,i)).split(' ');
  return chip(kana+(kanji?`（${kanji}）`:''),i<0?'':s.slice(i+3),cls);
};
const row=(label,v,cls='')=>v?`<dt>${label}</dt><dd class="${cls}">${esc(v)}</dd>`:'';
const chips=(title,html)=>html?`<h3>${title}</h3><div class="chips">${html}</div>`:'';
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},
  del(k){try{localStorage.removeItem(k)}catch{}},
};
// Từ vựng chứa một chữ Hán (dùng ở cả Tra từ và Học từ)
const vocabWith=(chars,self)=>D.vocab.filter(v=>v!==self&&!/[（）。]/.test(v.w)&&chars.some(c=>(v.k&&v.k.includes(c))||v.w.includes(c)));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const lev=(a,b)=>{let p=Array.from({length:b.length+1},(_,j)=>j);for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
const rom=e=>(e.r||'').toLowerCase().replace(/[^a-z]/g,'').replace(/masu$/,'');
const kanjiOnly=e=>(e.k||'').match(HAN)||[];
const segs=m=>(m||'').toLowerCase().replace(/\[.*?\]|\(.*?\)|（.*?）/g,'').split(/[,;/、]/).map(s=>s.trim()).filter(s=>s.length>=2);
const lessonOptions=sel=>'<option value="">Tất cả các bài</option>'+Array.from({length:50},(_,i)=>50-i).map(n=>`<option value="${n}"${String(n)===sel?' selected':''}>Bài ${n}</option>`).join('');

const items=[...D.vocab,...D.kanji];
items.forEach((e,i)=>e.id=i);
const kanjiMap={};
D.kanji.forEach(k=>(kanjiMap[k.k]??=[]).push(k));

/* ================= Groq API key ================= */
const Key={
  mem:'',
  get(){return this.mem||store.get('groq-key','')},
  remembered(){return !!store.get('groq-key','')},
  save(v,remember){this.mem=v;remember?store.set('groq-key',v):store.del('groq-key')},
  clear(){this.mem='';store.del('groq-key')},
  mask(){const k=this.get();return k?k.slice(0,4)+'…'+k.slice(-4):''},
};
