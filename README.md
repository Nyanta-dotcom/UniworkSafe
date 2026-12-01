# UniWork Safe

Nền tảng kết nối việc làm bán thời gian và quản trị rủi ro học đường cho sinh viên.
Đồ án môn Design Thinking, bản demo cho cuộc thi VNUK InTE 2026.

**Dùng thử:** https://uniwork-safe.vercel.app

> Đây là bản demo. Mọi cơ sở, tin tuyển dụng, đánh giá và số tiền đều là dữ liệu minh họa, không có tuyển dụng hay thanh toán thật.

## Vấn đề

Làm thế nào để sinh viên tìm được việc làm thêm an toàn quanh trường mà không đánh đổi kết quả học tập, đồng thời giúp chủ cơ sở tuyển được người nghiêm túc?

Ba lớp bảo vệ:
1. **Thẩm định** tin tuyển dụng trước khi liên hệ.
2. **Thỏa thuận** một trang trước ca đầu tiên: không cọc, không giữ giấy tờ, được đổi ca khi thi, không phạt tiền.
3. **Cân đối** giờ làm với lịch học suốt học kỳ.

## Tính năng

| Sinh viên | Nhà tuyển dụng |
|---|---|
| Việc làm lọc theo loại việc quan tâm | Tổng quan việc cần làm |
| Ứng tuyển bằng bài tình huống 1 phút, không cần CV | Đăng tin, đóng tin, gắn ảnh cơ sở |
| Thẩm định tin, danh sách đen cộng đồng | Duyệt ứng viên, xem lịch rảnh và lịch thi |
| Đọc, đồng ý và in thỏa thuận A4 | Soạn và gửi thỏa thuận |
| Máy tính chi phí cơ hội, thời gian biểu khóa sau 22:00 | Quảng bá tin bằng ví demo |
| Nhắn tin sau khi ứng tuyển | Nhắn tin với ứng viên |
| Đánh giá cơ sở | Đánh giá sinh viên đã nhận |

Cả hai có trang Cài đặt: giao diện sáng/tối, đổi mật khẩu, nhắc nhở, ví demo.

## Thử nhanh

Trang đăng nhập có nút vào ngay, không cần gõ mật khẩu:

| Tài khoản | Vai trò | Có sẵn |
|---|---|---|
| Nguyễn Văn An | Sinh viên | Biên bản đang chờ đồng ý |
| Phạm Khánh Linh | Sinh viên | Bài nộp đang chờ duyệt, tin nhắn |
| Nest Sleepbox Đà Nẵng | Nhà tuyển dụng | Ứng viên và lịch thi cần xếp |
| Bong Coffee | Nhà tuyển dụng | Tin đang quảng bá, tin nhắn |
| Pixel Arena Game Lounge | Nhà tuyển dụng | Chưa xác minh nên không quảng bá được |

**Kịch bản demo** (mở hai thẻ trình duyệt trên cùng một máy):
1. Thẻ 1 vào **Nest Sleepbox Đà Nẵng** → Ứng viên: xem lịch rảnh, lịch thi của Linh.
2. Bấm "Mời ký thỏa thuận A4" cho Linh → "Gửi cho sinh viên".
3. Thẻ 2 vào **Phạm Khánh Linh** → Thỏa thuận A4 → đọc, đồng ý, in.
4. Thẻ 1 thấy biên bản chuyển sang "đã đồng ý".
5. Thẻ 2 đăng xuất, vào **Nguyễn Văn An** → Thẩm định tin → "Thử với tin rủi ro" → Lịch an toàn.

Làm lại từ đầu: menu ☰ → "Khôi phục dữ liệu mẫu".

## Chạy trên máy

Cần Node.js 20 trở lên.

```bash
npm install
npm run dev
```

| Lệnh | Việc làm |
|---|---|
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run build` | Đóng gói vào `dist/` |
| `npm run demo:lan` | Chạy bản build cho thiết bị cùng mạng Wi-Fi (mở địa chỉ "Network" được in ra) |

Email và mật khẩu của tài khoản mẫu nằm trong `src/server/seed.ts`.

## Công nghệ

React 18, TypeScript, Vite 5, Tailwind CSS 3, lucide-react. Dữ liệu lưu trong trình duyệt (`localStorage`, ảnh trong `IndexedDB`).

```
src/
├── api/         hợp đồng giữa giao diện và backend
├── server/      backend giả lập: đăng nhập, phân quyền, dữ liệu mẫu
├── media/       lưu ảnh (cục bộ, sẵn chỗ cho cloud)
├── context/     trạng thái ứng dụng
├── lib/, data/  hàm tính toán, bộ thẩm định tin
└── components/  giao diện theo từng chức năng
```

## Giới hạn

- Backend chạy trong trình duyệt nên **không phải bảo mật thật**: người dùng DevTools đọc và sửa được dữ liệu. Đừng nhập thông tin thật.
- Mỗi người xem có dữ liệu riêng; hai máy khác nhau không thấy tin nhắn hay biên bản của nhau.
- Biên bản mẫu không thay thế tư vấn pháp lý; bộ thẩm định dựa trên từ khóa nên có thể bỏ sót.

## Tài liệu

| File | Nội dung |
|---|---|
| [DESIGN_THINKING](docs/DESIGN_THINKING.md) | Empathy Map, POV, HMW, truy vết nỗi đau → tính năng |
| [PRD](docs/PRD.md) | Yêu cầu chức năng và tiêu chí nghiệm thu |
| [ARCHITECTURE](docs/ARCHITECTURE.md) | Kiến trúc và phân quyền |
| [DATABASE](docs/DATABASE.md), [API](docs/API.md) | Dữ liệu và hợp đồng lệnh |
| [SECURITY](docs/SECURITY.md) | Rà soát bảo mật và tương thích |
| [DEPLOY](docs/DEPLOY.md) | Triển khai và việc cần làm khi có máy chủ thật |
