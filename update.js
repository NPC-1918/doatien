// ===== UPDATE.JS: nơi thêm nội dung mới cho game (đan dược, ...) =====
// File dữ liệu độc lập. Muốn thêm đan mới: copy 1 khối trong DAN_DUOC và sửa.
// Nạp trong index.html: <script src="js/update.js"></script>

window.GAME_DATA = window.GAME_DATA || {};

// Phẩm cấp: màu, tên, hệ số sức mạnh
window.GAME_DATA.phamCap = {
  ha:     { ten: "Hạ Phẩm",    mau: "#3fae7a", heSo: 1 },
  trung:  { ten: "Trung Phẩm", mau: "#c9a24a", heSo: 3 },
  thuong: { ten: "Thượng Phẩm", mau: "#e0432f", heSo: 10 }
};

// Danh sách đan dược
// effect: sửa theo chỉ số trong game của bạn (exp, hp, linhLuc, dotPha...)
window.GAME_DATA.danDuoc = {
  ha_pham_dan: {
    id: "ha_pham_dan",
    ten: "Hạ Phẩm Đan",
    pham: "ha",
    icon: "img/dan/ha_pham_dan.png",   // ảnh cắt từ hình xanh ngọc
    moTa: "Đan dược cấp thấp, ngưng tụ linh khí nhẹ nhàng.",
    gia: 100,
    effect: { exp: 50 }
  },
  trung_pham_dan: {
    id: "trung_pham_dan",
    ten: "Trung Phẩm Đan",
    pham: "trung",
    icon: "img/dan/trung_pham_dan.png", // ảnh cắt từ hình vàng rồng
    moTa: "Đan dược khắc văn rồng, linh lực dồi dào.",
    gia: 500,
    effect: { exp: 200 }
  },
  thuong_pham_dan: {
    id: "thuong_pham_dan",
    ten: "Thượng Phẩm Đan",
    pham: "thuong",
    icon: "img/dan/thuong_pham_dan.png", // ảnh cắt từ hình đỏ lửa
    moTa: "Đan dược chứa hỏa diễm, có thể trợ giúp đột phá.",
    gia: 3000,
    effect: { exp: 1000 }
  }
};
