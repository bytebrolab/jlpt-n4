/* ================= Trang: Cài đặt ================= */
const Settings=(()=>{
  let editing=false;
  function render(){
    const k=Key.get();
    $('keyBox').innerHTML=k&&!editing
      ?`<p>Key hiện tại: <code>${esc(Key.mask())}</code> <span class="none">(${Key.remembered()?'đã ghi nhớ trên trình duyệt này':'chỉ dùng trong phiên này'})</span></p>
        <div class="row"><button class="btn" data-a="edit">Sửa</button><button class="btn danger" data-a="del">Xóa</button></div>`
      :`<label class="fld">Groq API key<input id="keyIn" type="password" autocomplete="off" spellcheck="false" placeholder="gsk_…"></label>
        <label class="chk"><input type="checkbox" id="keyRem" ${!k||Key.remembered()?'checked':''}> Ghi nhớ trên trình duyệt này</label>
        <div class="row"><button class="btn primary" data-a="save">Lưu</button>${k?'<button class="btn" data-a="cancel">Hủy</button>':''}<button class="btn" data-a="show">Hiện / ẩn</button></div>
        <p class="none" id="keyMsg"></p>`;
  }
  $('keyBox').addEventListener('click',e=>{
    const a=e.target.dataset.a;if(!a)return;
    if(a==='edit'){editing=true;render();$('keyIn').focus()}
    else if(a==='cancel'){editing=false;render()}
    else if(a==='show'){const i=$('keyIn');i.type=i.type==='password'?'text':'password'}
    else if(a==='del'){if(confirm('Xóa Groq API key khỏi trình duyệt này?')){Key.clear();render()}}
    else if(a==='save'){
      const v=$('keyIn').value.trim();
      if(!v){$('keyMsg').textContent='Hãy nhập key trước khi lưu.';return}
      Key.save(v,$('keyRem').checked);editing=false;render();
    }
  });
  return {open(){editing=false;render()}};
})();
