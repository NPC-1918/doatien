/*
 * Đọa Tiên – save.js (v1)
 * Module lưu / nạp độc lập. Giữ nguyên định dạng save hiện tại:
 *   { v, t, name, S, mc, ls }
 *
 * Sửa các nguyên nhân gây reset:
 *  1. Lưu ĐỒNG BỘ (localStorage) + tự lưu khi ẩn/thoát app, không chỉ khi đột phá.
 *  2. Không ghi đè save cũ bằng dữ liệu khởi tạo (autosave bị khóa tới khi nạp xong
 *     hoặc người chơi chủ động bắt đầu ván mới).
 *  3. Ghi an toàn: bản chính + bản sao lưu + bản IndexedDB. Hỏng bản này dùng bản kia.
 *  4. Không bỏ save khi khác phiên bản; chỉ migrate/bổ sung trường còn thiếu.
 */
(function (global) {
  'use strict';

  var KEY = 'doa-tien-save';
  var KEY_BAK = 'doa-tien-save.bak';
  var KEY_TMP = 'doa-tien-save.tmp';
  var VERSION = '3.1.0';
  var EXTRA_KEYS = ['vktt', 'vkttl', 'vkttb']; // các key phụ nằm trong "ls" của save
  var IDB_NAME = 'doa-tien', IDB_STORE = 'save';

  var hooks = null;     // do game cung cấp qua init()
  var armed = false;    // chỉ true khi đã nạp xong HOẶC bắt đầu ván mới
  var dirty = false;
  var timer = null;

  /* ---------- IndexedDB (bản sao dự phòng, bất đồng bộ) ---------- */
  function idb() {
    return new Promise(function (res, rej) {
      if (!global.indexedDB) return rej(new Error('no idb'));
      var r = indexedDB.open(IDB_NAME, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(IDB_STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function idbSet(str) {
    return idb().then(function (db) {
      return new Promise(function (res) {
        var tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(str, KEY);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { res(); };
      });
    }).catch(function () {});
  }
  function idbGet() {
    return idb().then(function (db) {
      return new Promise(function (res) {
        var q = db.transaction(IDB_STORE).objectStore(IDB_STORE).get(KEY);
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { res(null); };
      });
    }).catch(function () { return null; });
  }

  /* ---------- tiện ích ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function valid(str) {
    if (!str) return null;
    try {
      var d = JSON.parse(str);
      if (d && typeof d === 'object' && d.S && typeof d.S === 'object') return d;
    } catch (e) {}
    return null;
  }

  function build() {
    var st = hooks.getState();                 // { S, mc }
    var ls = {};
    EXTRA_KEYS.forEach(function (k) { ls[k] = lsGet(k); });
    return {
      v: VERSION,
      t: Date.now(),
      name: hooks.getName ? hooks.getName() : '',
      S: st.S,
      mc: st.mc,
      ls: ls
    };
  }

  /* ---------- LƯU ---------- */
  function save(force) {
    if (!hooks) return false;
    if (!armed && !force) return false;        // chống ghi đè save cũ bằng ván trống
    var str;
    try { str = JSON.stringify(build()); } catch (e) { return false; }

    // ghi tạm -> kiểm tra -> chuyển bản chính cũ thành backup -> ghi bản chính
    if (!lsSet(KEY_TMP, str)) { idbSet(str); return false; }
    var old = lsGet(KEY);
    if (valid(old)) lsSet(KEY_BAK, old);
    var ok = lsSet(KEY, str);
    lsDel(KEY_TMP);
    idbSet(str);
    dirty = false;
    return ok;
  }

  function markDirty() { dirty = true; }

  /* ---------- NẠP ---------- */
  function hasSave() {
    return !!(valid(lsGet(KEY)) || valid(lsGet(KEY_BAK)) || valid(lsGet(KEY_TMP)));
  }

  // Trả về Promise<boolean>: true nếu đã nạp thành công
  function load() {
    var d = valid(lsGet(KEY)) || valid(lsGet(KEY_BAK)) || valid(lsGet(KEY_TMP));
    var p = d ? Promise.resolve(d) : idbGet().then(valid);
    return p.then(function (data) {
      if (!data) return false;
      // khôi phục key phụ
      if (data.ls) EXTRA_KEYS.forEach(function (k) {
        if (data.ls[k] != null) lsSet(k, data.ls[k]);
      });
      // migrate: bổ sung trường còn thiếu, KHÔNG vứt save vì khác phiên bản
      var fresh = hooks.defaultState ? hooks.defaultState() : null;
      var S = fresh ? Object.assign({}, fresh.S || fresh, data.S) : data.S;
      if (hooks.migrate) S = hooks.migrate(S, data.v) || S;
      hooks.setState({ S: S, mc: data.mc || (fresh && fresh.mc) || {} });
      armed = true;                            // từ giờ mới cho phép autosave
      return true;
    });
  }

  /* ---------- Ván mới / xóa ---------- */
  function startNewGame() {                    // gọi khi người chơi xác nhận chơi lại
    armed = true;
    save(true);
  }
  function wipe() {                            // chỉ gọi khi người chơi chủ động xóa
    [KEY, KEY_BAK, KEY_TMP].forEach(lsDel);
    idbSet('');
  }

  /* ---------- Xuất / nhập file ---------- */
  function exportJSON() { return JSON.stringify(build()); }
  function importJSON(str) {
    var d = valid(str);
    if (!d) return false;
    lsSet(KEY, str);
    idbSet(str);
    return true;
  }

  /* ---------- Khởi tạo ---------- */
  function init(h) {
    hooks = h;
    if (timer) clearInterval(timer);
    timer = setInterval(function () { if (dirty) save(); }, 5000);

    function flush() { save(); }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flush();
    });
    global.addEventListener('pagehide', flush);
    global.addEventListener('beforeunload', flush);
    document.addEventListener('freeze', flush);

    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(function () {});
    }
  }

  global.DoaSave = {
    init: init, save: save, load: load, hasSave: hasSave,
    markDirty: markDirty, startNewGame: startNewGame, wipe: wipe,
    exportJSON: exportJSON, importJSON: importJSON
  };
})(window);
