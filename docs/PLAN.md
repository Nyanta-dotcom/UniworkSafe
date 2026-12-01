# PLAN — UniWork Safe

Trạng thái: **Đã duyệt** — làm trọn Phase 1–9 trong một lượt, được phép `npm install` + typecheck/build. Mỗi phase: Planning → Review → Code → Kiểm tra. Theo yêu cầu, tôi **không chạy dev server / trình duyệt**; kiểm tra bằng `npx tsc --noEmit` (chỉ khi bạn cho phép chạy `npm install`) và bạn tự chạy `npm run dev` để xem.

**Tiến độ:** Phase 0–9 đã code xong; typecheck và build sạch. Chưa kiểm tra giao diện trên trình duyệt (người dùng tự chạy).

## Vòng 3 — Tách tài khoản và lớp backend (đã code xong)
Đã duyệt: backend giả lập trong trình duyệt; đăng nhập + đăng ký; phân quyền hai vai trò; placeholder Vercel (`DEPLOY.md`). Đã kiểm: typecheck, build, 37 phép thử phân quyền. Chưa kiểm giao diện trên trình duyệt.

## Phase 0 — Init (đã xong)
- `CLAUDE.md`, `docs/PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API.md`, `PLAN.md`.
- Thiết kế mẫu ①: dùng `Poster.png` (Demo giao diện nền tảng + Demo UI lịch học) — không làm prototype riêng.

## Phase 1 — Scaffold & nền tảng
- **Mục tiêu**: dự án build được, khung layout + design token.
- **File**: `package.json` (react 18.3, react-dom 18.3, lucide-react, clsx; dev: vite 5.4, @vitejs/plugin-react 4.3, typescript 5.6, tailwindcss 3.4, postcss 8, autoprefixer 10, @types/react 18, @types/react-dom 18), `index.html`, `vite.config.ts`, `tsconfig*.json`, `tailwind.config.js`, `postcss.config.js`, `src/main.tsx`, `src/index.css` (base + `@media print`), `src/vite-env.d.ts`, `src/types.ts`, `src/lib/{format,calc,validation}.ts`, `src/components/ui/*`.
- **Tham chiếu**: ARCHITECTURE §2–3, API §B, CLAUDE.md design system.
- **Kiểm tra**: `tsc --noEmit` sạch; không có class cấm (grep `gradient|rounded-2xl|rounded-3xl|shadow-lg|shadow-xl`).

## Phase 2 — Dữ liệu & Context
- **Mục tiêu**: state toàn cục + persist + seed.
- **File**: `src/data/mockData.ts` (theo DATABASE §4 đã duyệt), `src/data/guides.ts`, `src/data/scamDetector.ts`, `src/context/AppContext.tsx`.
- **Tham chiếu**: DATABASE §1–4, API §A–B.
- **Kiểm tra**: tự rà các ca AC-2.1, AC-2.2, AC-4.1 bằng cách tính tay trên quy tắc; `tsc` sạch.

## Phase 3 — Layout & điều hướng
- **File**: `App.tsx`, `layout/Navbar.tsx`, `layout/NavigationDrawer.tsx`, `layout/GuideReaderModal.tsx`, `layout/ToastContainer.tsx`.
- **Tham chiếu**: PRD FR-0, Poster (navbar).
- **Kiểm tra**: AC-0.1, AC-0.3 (rà code).

- Bổ sung: `onboarding/Onboarding.tsx`, `onboarding/GuidedTour.tsx` (FR-7, AC-7.1).

## Phase 4 — Module 1: Cơ hội việc làm
- **File**: `jobs/JobBoard.tsx`, `LeftSidebar.tsx`, `RightSidebar.tsx`, `JobCard.tsx`, `MicroTaskModal.tsx`, `PostJobModal.tsx`, `ApplicantManager.tsx`.
- **Tham chiếu**: PRD FR-1, Poster (3 cột).
- **Kiểm tra**: AC-1.1 → AC-1.4.

## Phase 5 — Module 2: Thẩm định tin
- **File**: `scam/ScamScanner.tsx`, `Checklist5Point.tsx`, `BlacklistFeed.tsx`.
- **Kiểm tra**: AC-2.1, AC-2.2.

## Phase 6 — Module 3: Thỏa thuận A4
- **File**: `agreement/AgreementGenerator.tsx`, `AgreementDocument.tsx`.
- **Tham chiếu**: PRD FR-3, NĐ 30/2020 (thể thức), BLLĐ 2019.
- **Kiểm tra**: AC-3.1, AC-3.2 (CSS print).

## Phase 7 — Module 4: Lịch an toàn
- **File**: `schedule/ScheduleBalancer.tsx`, `OpportunityCalculator.tsx`, `DeadZoneTimetable.tsx`, `AvailabilityCardModal.tsx`.
- **Tham chiếu**: PRD FR-4, Poster (Demo UI lịch học).
- **Kiểm tra**: AC-4.1, AC-4.2.

## Phase 8 — Module 5 & 6: Tín nhiệm + Hồ sơ
- **File**: `reputation/ReputationHub.tsx`, `AddReviewModal.tsx`, `profile/ProfilePage.tsx`, `StudentProfileView.tsx`, `RecruiterProfileView.tsx`, `EditStudentModal.tsx`, `EditRecruiterModal.tsx`.
- **Kiểm tra**: AC-5.1, AC-6.1.

## Phase 9 — Rà soát cuối
- Rà toàn bộ AC trong PRD, grep class cấm, `tsc --noEmit`, viết `README.md` (cách chạy).
- Dừng lại, báo bạn chạy `npm install && npm run dev`.

## Tests
Không chạy test trình duyệt và không thêm Vitest (chưa được duyệt). Kiểm tra logic bằng script tạm ngoài dự án (bundle bằng esbuild có sẵn trong Vite).

## Ghi chú môi trường
Dùng Node v26.13.0 và ưu tiên phiên bản thư viện đã có trên máy (theo yêu cầu người dùng).
