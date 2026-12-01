# ARCHITECTURE — UniWork Safe

## 1. Tổng quan
SPA Vite + React, tách hai lớp: **giao diện** và **backend**. Backend hiện là bản giả lập chạy trong trình duyệt; giao diện chỉ nói chuyện qua hợp đồng `ApiClient`, nên đổi sang máy chủ thật không phải sửa giao diện.

```
components/*  ──>  context/AppContext  ──>  api/client (ApiClient)
                                              ├── server/localClient   (mặc định)
                                              └── api/httpClient       (VITE_API_MODE=http)

server/localClient ─> auth.ts · commands.ts (kiểm quyền) · snapshot.ts (lọc dữ liệu)
                   ─> database.ts ─> localStorage "uws:db:v6"; phiên ở sessionStorage
```

Nguyên tắc:
- Giao diện **không đọc cơ sở dữ liệu**. Nó nhận `Snapshot` đã lọc theo tài khoản.
- Mọi thay đổi đi qua `execute(lệnh, dữ liệu)`; backend kiểm đăng nhập, vai trò, quyền sở hữu và dữ liệu.
- Danh tính (ai đăng tin, ai ký, ai đánh giá) lấy từ phiên đăng nhập, không nhận từ biểu mẫu.

> Rà soát bảo mật và tương thích: `docs/SECURITY.md`.

> **Giới hạn:** bản giả lập không phải bảo mật thật. Người mở DevTools vẫn đọc và sửa được localStorage. Phân quyền ở đây để demo đúng nghiệp vụ và làm khuôn cho máy chủ.

## 2. Phân quyền
| Trang | Sinh viên | Nhà tuyển dụng |
|---|---|---|
| Tổng quan, Tin của tôi, Ứng viên | — | Có |
| Cơ hội việc làm, Thẩm định tin, Lịch an toàn | Có | — |
| Thỏa thuận A4 | Xem, đồng ý, in bản được gửi | Soạn, gửi, thu hồi, in |
| Tín nhiệm | Đánh giá cơ sở; xem đánh giá về mình | Đánh giá sinh viên đã duyệt hoặc mời; xem đánh giá về cơ sở |
| Hồ sơ | Hồ sơ sinh viên | Hồ sơ cơ sở |

Dữ liệu nhìn thấy:
- Sinh viên: tin đang mở (và tin đã nộp), bài nộp, biên bản và lịch của chính mình; đánh giá công khai về cơ sở.
- Nhà tuyển dụng: tin, bài nộp, biên bản của chính cơ sở; ứng viên của mình. **SĐT và MSSV chỉ hiện sau khi duyệt ca hoặc mời ký.** Lịch rảnh, lịch thi chỉ có nếu sinh viên gửi kèm.

## 3. Cấu trúc thư mục
```
src/
├── api/          contract.ts (hợp đồng) · client.ts (chọn bản) · httpClient.ts
├── server/       seed.ts · database.ts · auth.ts · commands.ts · snapshot.ts · localClient.ts
├── context/      AppContext.tsx (phiên, snapshot, điều hướng, toast)
├── lib/          access.ts (trang theo vai trò) · calc · format · validation · errors
├── data/         guides.ts · scamDetector.ts (chạy phía giao diện)
└── components/   auth/ · recruiter/ · jobs/ · agreement/ · schedule/ · scam/
                  reputation/ · profile/ · onboarding/ · layout/ · ui/
```

## 4. Luồng chính
1. Mở app → `getSnapshot()`; null thì hiện trang đăng nhập.
2. Đăng nhập → phiên lưu ở **sessionStorage** (mỗi thẻ một tài khoản) → trang chủ theo vai trò.
3. Thao tác → `run(lệnh)` → backend ghi `localStorage` → tải lại snapshot. Lịch, checklist, máy tính cập nhật hiển thị trước.
4. Thẻ khác nhận sự kiện `storage` và tự tải lại: demo hai vai trò song song trên một máy.
5. Tuyển dụng: nộp bài → duyệt → gửi biên bản (bài chuyển "mời ký") → sinh viên đồng ý → biên bản bị khóa.

## Ảnh
- `src/media/`: `MediaStore` (nội dung tệp). Bản demo lưu IndexedDB `uws-media`, khóa `<chủ sở hữu>/<mã>`; bản cloud là `httpMediaStore`.
- Ảnh đi kèm dự án ở `public/seed-media/`, tham chiếu bằng `seed:<tên file>`.
- Ảnh tải lên chỉ tồn tại trên trình duyệt đó.

## Cài đặt và giao diện
- `server/settings.ts`: giá trị mặc định, danh sách lựa chọn, kiểm hợp lệ. Cài đặt đi kèm `Snapshot.settings`.
- Cài đặt có ảnh hưởng quyền riêng tư (`contactReveal`, `reviewAnonymous`) được áp dụng ở backend (`snapshot.ts`, `commands.ts`), không chỉ ở giao diện.
- Màu là biến CSS trong `index.css`; `lib/appearance.ts` gắn class `dark`, `reduce-motion`. Biến tối chỉ áp dụng cho màn hình nên bản in luôn sáng.

## 5. Tech stack
Vite 5, React 18, TypeScript 5 (strict), Tailwind CSS 3.4, lucide-react, clsx. Node v26.13.0 (tương thích 20.11). Không thêm router hay thư viện state.

## 6. In ấn A4
`AgreementDocument` (class `a4-sheet`) cùng quy tắc `@media print` trong `index.css`. Thẻ lịch rảnh in khi hộp thoại đang mở (`body.print-card`).
