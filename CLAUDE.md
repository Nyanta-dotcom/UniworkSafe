# CLAUDE.md — UniWork Safe

## Role
Senior frontend developer. Luôn lập kế hoạch trước khi code, bám sát `docs/` (PRD → ARCHITECTURE → DATABASE → API → PLAN). Mỗi phase: Planning → Review Plan → Code → Tests, dừng lại cho người dùng duyệt sau mỗi phase.

## Project
SPA client-side kết nối việc làm bán thời gian & quản trị rủi ro học đường cho sinh viên Việt Nam (demo cuộc thi VNUK InTE 2026). Hai loại tài khoản **Sinh viên** và **Nhà tuyển dụng** với trang, quyền và dữ liệu khác nhau (đăng nhập, không còn nút đổi vai trò).

Đồ án môn Design Thinking: mọi tính năng mới phải truy vết được về một nỗi đau trong `docs/DESIGN_THINKING.md` §4.

Tài liệu nguồn trong thư mục gốc: `Poster.png` (ảnh demo UI = bản thiết kế mẫu), `UniWorkSafe.pdf` (pitch deck).

## Rules (bắt buộc)
1. **KHÔNG chạy dev server, KHÔNG chạy browser test tự động, KHÔNG headless browser, KHÔNG quay màn hình.** Chỉ tạo/sửa file. Người dùng tự chạy `npm install` và `npm run dev`.
2. KHÔNG tự thêm dữ liệu mẫu ngoài danh sách đã được duyệt trong `docs/DATABASE.md` §4.
3. Không code khi phase chưa được duyệt trong `docs/PLAN.md`.
4. Zero placeholders: không TODO, không cắt ngắn mock data, không lỗi TypeScript (`strict: true`).
5. Thiếu thông tin thì hỏi, không đoán.

## Constraints
- **Stack cố định**: Vite 5 + React 18 + TypeScript 5, Tailwind CSS **v3** (`@tailwind base/components/utilities`, `postcss.config.js` dùng `tailwindcss` + `autoprefixer`). **Cấm** Tailwind v4 / `@tailwindcss/postcss`. Máy phát triển dùng Node v26.13.0 (theo yêu cầu người dùng); cấu hình vẫn tương thích Node 20.11.x.
- Thư viện phụ: `clsx`, `lucide-react`. Không thêm router, không thêm state library — điều hướng tab bằng state trong `AppContext`.
- Giao diện chỉ dùng `ApiClient` (`src/api/`), không đọc lưu trữ trực tiếp. Backend giả lập ở `src/server/` (localStorage, key prefix `uws:`). Lệnh mới phải khai ở `api/contract.ts`, kiểm quyền ở `server/commands.ts`, lọc dữ liệu ở `server/snapshot.ts`.
- App đặt ở **thư mục gốc** (`index.html`, `src/`), không tách `frontend/`/`backend/`.

## Design system (LinkedIn corporate flat)
- Nền trang `#f4f2ee`; card `bg-white border border-[#e0e0e0] rounded-lg`; primary `#0a66c2` hover `#004182`; chữ chính `text-slate-900`, phụ `#666666`.
- Giao diện có chế độ tối: dùng token (`bg-surface`, `text-link`, `slate-*`…), không viết `bg-white` hay mã hex cho bề mặt và chữ.
- Semantic phẳng: emerald-700/50 (an toàn), amber (cảnh báo), red (nguy hiểm).
- Font Inter (Google Fonts), antialiased, `tracking-[-0.01em]`.
- **CẤM**: gradient, glow, shadow đậm (tối đa `shadow-sm`), `rounded-2xl`/`rounded-3xl`, hero banner lớn, emoji trong heading, slogan kịch tính.
- Văn phong tiếng Việt trang trọng, chuẩn TopCV/LinkedIn.

## Naming conventions
- Component: `PascalCase.tsx`, một component chính / file, `export default`.
- Hook/hàm tiện ích: `camelCase`. Type/interface: `PascalCase` trong `src/types.ts`.
- Tiền tệ hiển thị: `formatVND()` → `23.000đ`. Ngày: `dd/MM/yyyy`.

## Không được sửa
- `Poster.png`, `UniWorkSafe.pdf`.
