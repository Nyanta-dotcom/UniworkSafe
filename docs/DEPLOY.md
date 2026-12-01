# Triển khai bản demo

**Đã triển khai:** https://uniwork-safe.vercel.app (01/12/2026, dự án Vercel `nyanta1/uniwork-safe`, chế độ `local`).
Cập nhật bản mới: chạy `vercel deploy --prod` trong thư mục dự án. Dự án **không** tự triển khai khi push GitHub (đã ngắt kết nối).

## Phương án A: demo tĩnh trên Vercel (không cần máy chủ)
- Giữ `VITE_API_MODE=local`. Mỗi người xem có dữ liệu riêng trong trình duyệt của họ.
- Đã có `vercel.json`. Khi muốn triển khai, chạy `vercel` trong thư mục dự án.
- Người xem **không** thấy dữ liệu của nhau, và nút đăng nhập nhanh vẫn hiện.

## Trước khi công khai bản demo
- Không đưa tên thương hiệu thật vào dữ liệu mẫu; kiểm tra quyền sử dụng các ảnh trong `public/seed-media/`.
- Ví và quảng bá là giả lập; thanh toán thật cần cổng thanh toán và đối soát ở máy chủ.
- Ảnh: xây `POST /media` lưu lên cloud, kiểm loại và dung lượng tệp ở máy chủ.

## Phương án B: dùng máy chủ thật (cần xây thêm)
1. Xây máy chủ theo hợp đồng HTTP trong `API.md` §C.
2. Đặt biến môi trường `VITE_API_MODE=http`, `VITE_API_BASE_URL=<địa chỉ máy chủ>`.
3. Giao diện không phải sửa: `src/api/client.ts` tự chọn `httpClient`.

Việc máy chủ **bắt buộc** tự làm, không dựa vào giao diện:
- Băm mật khẩu bằng thuật toán chậm (argon2 hoặc bcrypt), không dùng SHA-256 như bản giả lập.
- Phát token có hạn dùng, kiểm tra quyền và quyền sở hữu cho mọi lệnh (xem `src/server/commands.ts`).
- Lọc dữ liệu theo vai trò như `src/server/snapshot.ts`.
- Giới hạn số lần đăng nhập sai, bật CORS đúng tên miền.
- Dữ liệu sinh viên là dữ liệu cá nhân: cần thông báo và xin đồng ý theo quy định bảo vệ dữ liệu cá nhân.
