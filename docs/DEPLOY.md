# Triển khai bản demo (chưa thực hiện)

## Phương án A: demo tĩnh trên Vercel (không cần máy chủ)
- Giữ `VITE_API_MODE=local`. Mỗi người xem có dữ liệu riêng trong trình duyệt của họ.
- Đã có `vercel.json`. Khi muốn triển khai, chạy `vercel` trong thư mục dự án.
- Người xem **không** thấy dữ liệu của nhau, và nút đăng nhập nhanh vẫn hiện.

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
