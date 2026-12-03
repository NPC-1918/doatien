// ===== BÍ CẢNH ĐẶC BIỆT: 200 năm xuất hiện 1 lần =====
// Nạp trong index.html, đặt SAU các thẻ <script> của game:
//   <script src="js/bicanh.js"></script>
(function () {
  var CHU_KY = 200;               // số năm giữa 2 lần cổng xuất hiện
  var VIDEO = 'video/bicanh.mp4'; // đường dẫn video

  // ---------- CSS ----------
  var st = document.createElement('style');
  st.textContent =
    '.cong{display:flex;flex-direction:column;align-items:center;gap:6px;padding:12px;cursor:pointer;text-align:center}' +
    '.cong .vong{width:110px;height:110px;border-radius:50%;background:conic-gradient(from 0deg,#2a1a5e,#7a4fd6,#38c6e8,#7a4fd6,#2a1a5e);' +
    'box-shadow:0 0 22px 6px rgba(122,79,214,.65),inset 0 0 26px 10px #0b0620;animation:congq 4s linear infinite;position:relative}' +
    '.cong .vong::after{content:"";position:absolute;inset:22%;border-radius:50%;background:radial-gradient(circle,#000 30%,#1b0f45 100%)}' +
    '@keyframes congq{to{transform:rotate(360deg)}}' +
    '.bc-ovl{position:fixed;inset:0;z-index:100000;background:#000;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none}' +
    '.bc-ovl video{width:100%;height:100%;object-fit:contain;pointer-events:none;transition:opacity 1.2s}' +
    '.bc-ovl.xong video{opacity:0}' +
    '.bc-back{position:absolute;color:#e8dcc0;font:700 24px/1.4 "Ma Shan Zheng","Noto Serif CJK SC",serif;letter-spacing:3px;' +
    'opacity:0;transition:opacity 1.5s;pointer-events:none;padding:16px}' +
    '.bc-ovl.xong .bc-back{opacity:1;pointer-events:auto;cursor:pointer}';
  document.head.appendChild(st);

  // ---------- Điều kiện xuất hiện ----------
  function coCong() {
    return typeof S !== 'undefined' && S && Math.floor(S.age / CHU_KY) > (S.bcN || 0);
  }

  // ---------- Xem phim, không tua, không tương tác ----------
  function moBiCanh() {
    var o = document.createElement('div');
    o.className = 'bc-ovl';
    var v = document.createElement('video');
    v.src = VIDEO;
    v.playsInline = true;
    v.controls = false;
    v.disablePictureInPicture = true;
    v.setAttribute('controlsList', 'nodownload noplaybackrate noremoteplayback');
    var back = document.createElement('div');
    back.className = 'bc-back';
    back.textContent = 'Trở về';
    o.append(v, back);
    document.body.appendChild(o);

    var ended = false, t = 0;
    function ketThuc() {
      if (ended) return;
      ended = true;
      o.classList.add('xong');
    }
    v.addEventListener('timeupdate', function () { if (!v.seeking) t = v.currentTime; });
    v.addEventListener('seeking', function () { if (!ended && Math.abs(v.currentTime - t) > .5) v.currentTime = t; });
    v.addEventListener('pause', function () { if (!ended) v.play().catch(function () {}); });
    v.addEventListener('ended', ketThuc);
    v.addEventListener('error', ketThuc);          // video lỗi thì vẫn cho thoát
    ['click', 'dblclick', 'contextmenu', 'touchstart'].forEach(function (ev) {
      o.addEventListener(ev, function (e) { if (!ended) e.preventDefault(); }, { passive: false });
    });

    back.addEventListener('click', function () {
      if (!ended) return;
      o.remove();
      S.bcN = Math.floor(S.age / CHU_KY);          // đánh dấu đã vào bí cảnh lần này
      render();
    });

    v.play().catch(function () { v.muted = true; v.play().catch(ketThuc); });
  }

  // ---------- Gắn cánh cổng vào giao diện chính ----------
  var _render = render;
  render = function () {
    _render.apply(this, arguments);
    try {
      if (mode !== 'idle' || !coCong()) return;
      var a = document.querySelector('#acts');
      if (!a || a.querySelector('.cong')) return;
      var c = document.createElement('div');
      c.className = 'card pan cong';
      var vong = document.createElement('div'); vong.className = 'vong';
      var ten = document.createElement('b'); ten.textContent = 'Cổng Không Gian';
      var ghi = document.createElement('small'); ghi.textContent = 'Hai trăm năm mới mở một lần. Chạm để bước vào.';
      c.append(vong, ten, ghi);
      c.onclick = moBiCanh;
      a.prepend(c);
    } catch (e) {}
  };
})();
