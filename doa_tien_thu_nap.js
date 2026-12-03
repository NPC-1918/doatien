/* Đọa Tiên · Thu/Nạp + Nhật ký cập nhật + Tự động cập nhật. Nạp SAU script game. */
const VERSION='3.1.0';
const LOGS=[['3.1.0','Cập nhật lớn',[
'THU/NẠP: ⚙ Cài đặt › Thu / Nạp. Có 3 ô lưu trong máy: bấm Thu để lưu, Nạp để tải lại. Có thể Xuất file / Nạp từ file để chuyển sang máy khác.',
'HUYỆT ĐẠO: tab 穴 Huyệt. Chạm huyệt trên bóng đen, bấm Khai thông (cần mở huyệt kề trước, đủ cảnh giới và linh thạch). Mỗi huyệt cộng sức chiến, tu vi, đột phá hoặc thọ nguyên.',
'BINH KHÍ & CỐT: tab Túi đồ có ô Binh khí và ô Cốt. Đồ yêu ma rơi khi thắng yêu, ma, quỷ, thi. Cốt thiên tài có từ cơ duyên "Hài cốt thiên tài" khi đi hoang dã, núi, bí cảnh.',
'PHÁP TƯỚNG: từ Hóa Thần, bóng ngồi thiền hiện pháp tướng, số tay tăng theo cảnh giới.',
'AURA: trang bị, công pháp, khách khanh và yêu ma đều có vầng sáng theo loại.',
'CỠ CHỮ: ⚙ Cài đặt › Cỡ chữ (Nhỏ, Vừa, Lớn, Rất lớn).',
'TỰ ĐỘNG CẬP NHẬT: khi mở game, bản lưu cũ tự được vá cho khớp bản mới và nhật ký này tự hiện một lần. Nếu game đặt trên web, game tự kiểm tra bản mới và báo bạn tải lại.']]];
const _vk=()=>{try{return localStorage.getItem('vkver')}catch(e){return null}};
function migrate(){if(typeof S==='undefined'||!S)return;S.hd=S.hd||{};S.eq=S.eq||{};S.gear=S.gear||[]}
function showLog(){const o=h('div','ovl'),b=h('div','bx');b.append(h('h3',null,'📜 Nhật ký cập nhật'));
 LOGS.forEach(l=>{b.append(h('b',null,'v'+l[0]+' · '+l[1]));l[2].forEach(t=>b.append(h('div','det','• '+t)))});
 b.append(h('button','p','Đã hiểu',()=>o.remove()));o.append(b);document.body.append(o)}
const SLK=i=>'vkslot'+i,LSK=['vktt','vkttl','vkttb'];
function snapshot(){if(typeof S==='undefined'||!S)return null;const mc={};Object.keys(LOC).forEach(k=>mc[k]=LOC[k].mc||0);const ls={};LSK.forEach(k=>{try{ls[k]=localStorage.getItem(k)}catch(e){}});
 return{v:VERSION,t:Date.now(),name:'Kiếp '+(S.kiep||1)+' · '+R[S.r]+' · '+Math.floor(S.age)+' tuổi',S:S,mc:mc,ls:ls}}
function applySnap(o){if(!o||!o.S)return false;S=o.S;Object.keys(o.mc||{}).forEach(k=>{if(LOC[k])LOC[k].mc=o.mc[k]});
 Object.keys(o.ls||{}).forEach(k=>{try{if(o.ls[k]!=null)localStorage.setItem(k,o.ls[k])}catch(e){}});
 try{codex=(localStorage.getItem('vkttl')||'').split(',').filter(x=>x!=='').map(Number);seen=(localStorage.getItem('vkttb')||'').split(',').filter(x=>x)}catch(e){}
 mode='idle';view='main';sel='';tab='bag';q=[];choices=[];after=null;note='';migrate();render();return true}
function thuNap(){const o=h('div','ovl'),b=h('div','bx');o.append(b);let msg='';
 const draw=()=>{b.replaceChildren(h('h3',null,'💾 Thu / Nạp'));
  for(let i=1;i<=3;i++){let d=null;try{d=JSON.parse(localStorage.getItem(SLK(i)))}catch(e){}
   const r=h('div','item'),t=h('div','d','Ô '+i);t.append(h('small',null,d?d.name+' · '+new Date(d.t).toLocaleString('vi-VN'):'Trống'));
   r.append(t,h('button','p','Thu',()=>{const s=snapshot();if(!s){msg='Chưa có kiếp nào để thu.';return draw()}try{localStorage.setItem(SLK(i),JSON.stringify(s));msg='Đã thu vào ô '+i+'.'}catch(e){msg='Bộ nhớ đầy, không thu được.'}draw()}),
    h('button',null,'Nạp',()=>{if(applySnap(d)){o.remove()}},!d));b.append(r)}
  const fi=h('input');fi.type='file';fi.accept='.json,application/json';fi.style.display='none';
  fi.onchange=()=>{const f=fi.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{if(applySnap(JSON.parse(rd.result)))o.remove();else{msg='File không hợp lệ.';draw()}}catch(e){msg='File không hợp lệ.';draw()}};rd.readAsText(f)};
  b.append(h('button',null,'Xuất file save',()=>{const s=snapshot();if(!s){msg='Chưa có kiếp nào để xuất.';return draw()}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='doa-tien-save.json';a.click();msg='Đã xuất file.';draw()}),
   h('button',null,'Nạp từ file',()=>fi.click()),fi,h('div','det',msg),h('button',null,'Đóng',()=>o.remove()))};
 draw();document.body.append(o)}
function _newer(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0)}return false}
function checkUpdate(){if(!/^https?:/.test(location.protocol))return;
 fetch(location.href.split('#')[0],{cache:'no-store'}).then(r=>r.text()).then(t=>{const m=t.match(/const VERSION='([\d.]+)'/);if(m&&_newer(m[1],VERSION)){const o=h('div','ovl'),b=h('div','bx');b.append(h('h3',null,'Có bản mới v'+m[1]),h('div','det','Thu vào một ô lưu trước khi tải lại để giữ tiến trình.'),h('button','p','Tải lại để cập nhật',()=>location.reload()),h('button',null,'Để sau',()=>o.remove()));o.append(b);document.body.append(o)}}).catch(()=>{})}
migrate();
if(_vk()!==VERSION){try{localStorage.setItem('vkver',VERSION)}catch(e){}setTimeout(showLog,400)}
checkUpdate();
