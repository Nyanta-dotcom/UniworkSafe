# UniWork Safe

Kết nối việc làm bán thời gian và quản trị rủi ro học đường cho sinh viên. Hai loại tài khoản: sinh viên và nhà tuyển dụng.

## Chạy dự án
```
npm install
npm run dev
```
Kiểm tra kiểu: `npm run typecheck`.

Trình diễn trên điện thoại cùng mạng Wi-Fi: `npm run demo:lan`, rồi mở địa chỉ "Network" mà lệnh in ra. Lệnh này chạy bản build tĩnh; không dùng `npm run dev -- --host` trên mạng lạ. Chi tiết bảo mật: `docs/SECURITY.md`. Đóng gói: `npm run build`.

## Tài khoản demo
Trang đăng nhập có nút vào nhanh cho 4 tài khoản. Muốn gõ tay: email và mật khẩu demo nằm trong `src/server/seed.ts`.

## Kịch bản demo (mở hai thẻ trình duyệt)
1. Thẻ 1: vào **The Coffee Haven** → Tổng quan → Ứng viên: xem lịch rảnh, lịch thi của Linh.
2. Thẻ 1: "Mời ký thỏa thuận A4" cho Linh → Gửi cho sinh viên.
3. Thẻ 2: vào **Phạm Khánh Linh** → Thỏa thuận A4 → đọc, đồng ý, in.
4. Thẻ 1: biên bản đã đổi sang "đã đồng ý".
5. Thẻ 2: đăng xuất, vào **Nguyễn Văn An** → Thẩm định tin → "Thử với tin rủi ro" → Lịch an toàn.

## Thử các tính năng mới
- Nhắn tin: một thẻ vào **Highlands Coffee**, một thẻ vào **Phạm Khánh Linh**.
- Quảng bá: The Coffee Haven → Tin của tôi → Quảng bá tin (ví demo, không trừ tiền thật).
- Lọc tệp: Nguyễn Văn An → chip "Loại việc bạn quan tâm".

> **Lưu ý:** tin "Highlands Coffee" là tin mẫu minh họa, không phải tin tuyển dụng của thương hiệu này. Không công khai hoặc deploy khi còn dữ liệu và ảnh này.

Làm lại từ đầu: menu ☰ → "Khôi phục dữ liệu mẫu".

## Lưu ý
Backend hiện là bản giả lập trong trình duyệt, **không phải bảo mật thật**. Xem `docs/DEPLOY.md` trước khi đưa lên mạng.
Dữ liệu mẫu là hư cấu. Tài liệu: thư mục `docs/`.
