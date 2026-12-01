# Bảo mật và tương thích — UniWork Safe

Rà soát ngày 01/12/2026. Áp dụng cho bản demo chạy trong trình duyệt (`VITE_API_MODE=local`).

## 1. Mô hình đe dọa
Backend hiện chạy trong trình duyệt nên **người dùng có DevTools đọc và sửa được toàn bộ dữ liệu, kể cả đăng nhập vào tài khoản khác**. Đây là giới hạn cố hữu, không sửa được ở giao diện. Phân quyền trong `src/server/` để:
1. Demo đúng nghiệp vụ: người dùng bình thường không thấy hay làm được việc ngoài quyền.
2. Làm khuôn cho máy chủ thật: cùng các quy tắc đó phải chạy ở máy chủ (xem `DEPLOY.md`).

## 2. Đã có
| Nhóm | Biện pháp | Ở đâu |
|---|---|---|
| Phân quyền | Mỗi lệnh khai vai trò được gọi; kiểm quyền sở hữu tin, bài, biên bản, ảnh, cuộc trò chuyện | `server/commands.ts`, `messaging.ts`, `marketing.ts` |
| Lộ dữ liệu | Snapshot lọc theo tài khoản: SV không thấy ví, reach, giao dịch của cơ sở; NTD chỉ thấy ứng viên của mình; SĐT và MSSV ẩn tới khi duyệt hoặc đồng ý; ẩn mã tác giả đánh giá ẩn danh; ẩn người báo cáo danh sách đen | `server/snapshot.ts` |
| Giả mạo danh tính | Tên hai bên trên biên bản, tác giả đánh giá, người gửi tin nhắn lấy từ phiên, không nhận từ biểu mẫu | `commands.ts` |
| XSS | Mọi nội dung người dùng hiển thị qua React dạng văn bản; không dùng `innerHTML` hay `eval`; không có link ra ngoài | toàn bộ `components/` |
| Ảnh | Chỉ nhận JPEG/PNG/WebP ≤ 5 MB; vẽ lại qua canvas thành JPEG (bỏ siêu dữ liệu như vị trí GPS và mã nhúng); không nhận SVG hay URL ngoài; chỉ ghi vào ngăn của chính tài khoản | `lib/image.ts`, `addMedia` |
| Mật khẩu | Tối thiểu 8 ký tự, có chữ và số; băm SHA-256 có salt riêng; khóa 30 giây sau 5 lần sai | `server/auth.ts`, `localClient.ts` |
| Lạm dụng | Giới hạn độ dài mọi trường văn bản; một lượt báo cáo cho mỗi SV mỗi mục; một đánh giá cho mỗi đối tượng; chỉ nhắn sau ứng tuyển; chặn và báo cáo | `server/core.ts` (`LIMITS`) |
| Lừa đảo | Thẩm định tin, cảnh báo trong tin nhắn, chỉ quảng bá tin an toàn của cơ sở đã xác minh | `data/scamDetector.ts`, `lib/promotion.ts` |
| Phiên | Lưu ở `sessionStorage` (mỗi thẻ một phiên, đóng thẻ là hết); tự đăng xuất khi không hoạt động (tùy chọn) | `server/database.ts`, `AppContext.tsx` |
| Khi deploy | `vercel.json` gửi CSP chặt (chỉ script cùng nguồn, chặn nhúng iframe), `nosniff`, `Referrer-Policy`, `Permissions-Policy` | `vercel.json` |
| Thư viện | `npm audit --omit=dev`: 0 lỗ hổng trong mã gửi tới người dùng | — |

## 3. Giới hạn còn lại
| Vấn đề | Mức | Cách xử lý khi có máy chủ |
|---|---|---|
| Dữ liệu và phiên nằm trong trình duyệt | Cao, cố hữu | Xác thực và kiểm quyền ở máy chủ, token có hạn, cookie HttpOnly |
| SHA-256 nhanh, dễ dò nếu lộ dữ liệu | Trung bình | argon2id hoặc bcrypt ở máy chủ |
| Email `.edu.vn` do người dùng tự khai | Trung bình | Gửi mã xác thực qua email trường |
| Khóa đăng nhập chỉ tính trong một thẻ | Thấp | Giới hạn theo IP và tài khoản ở máy chủ |
| Vite 5 (bản dev) có cảnh báo bảo mật, bản vá nằm ở Vite 8 | Thấp, chỉ khi chạy `npm run dev` | Chạy dev ở localhost (mặc định); trình diễn qua mạng LAN thì dùng `npm run demo:lan` (bản build tĩnh) thay cho dev server |
| Dữ liệu mẫu dùng thương hiệu thật và ảnh chưa rõ quyền | Pháp lý | Thay bằng dữ liệu hư cấu trước khi công khai |

## 4. Tương thích
| Hạng mục | Trạng thái |
|---|---|
| Trình duyệt | Chrome, Edge, Firefox, Safari từ 14 (mục tiêu build mặc định của Vite). Đã bỏ `structuredClone` (chỉ có từ Safari 15.4). |
| Mở qua IP LAN bằng http | Có bản SHA-256 viết thuần nên đăng nhập được khi trình duyệt chặn `crypto.subtle`; nút sao chép thẻ lịch rảnh báo lỗi nhẹ nhàng nếu không có clipboard. |
| Điện thoại | Bố cục co về một cột; thanh tab cuộn ngang; nhắn tin dùng `dvh` cho chiều cao màn hình di động. |
| Chế độ riêng tư hoặc bộ nhớ đầy | Không ghi được thì báo "Bộ nhớ trình duyệt đã đầy", không báo thành công giả; ảnh hiện khung giữ chỗ khi IndexedDB bị chặn. |
| Trợ năng | Hỗ trợ bàn phím: hộp thoại giữ tiêu điểm, đóng bằng Esc, có viền tiêu điểm; nhãn cho ô nhập; công tắc `role="switch"`; số tin chưa đọc có chữ cho trình đọc màn hình; tôn trọng "giảm chuyển động". |
| Giao diện tối, in A4 | Có; bản in luôn nền trắng chữ đen. |

## 5. Chưa kiểm chứng
Chưa thử trên trình duyệt thật hay điện thoại (theo yêu cầu không chạy trình duyệt tự động). Cần xem tay: bố cục trên màn hình nhỏ, độ tương phản ở giao diện tối, đọc bằng trình đọc màn hình.
