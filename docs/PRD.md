# PRD — UniWork Safe

## 1. Problem
- Tân sinh viên năm nhất thiếu kỹ năng thẩm định tin tuyển dụng, dễ dính bẫy cọc tiền, giữ giấy tờ gốc, đa cấp trá hình, "CTV tin nhắn".
- Chưa có vị thế đàm phán với chủ cơ sở, dễ bị ép ca vào mùa thi.
- Làm thêm tự phát gây xung đột lịch học → trượt môn, tốn tiền học lại tín chỉ.
- Phía chủ cơ sở (hộ kinh doanh): khó tìm nhân sự part-time nghiêm túc, tốn thời gian lọc CV, thiếu kênh xây dựng uy tín quanh trường.

## 2. Context
- Bối cảnh dữ liệu mẫu (đã duyệt): sinh viên VNUK – Đại học Đà Nẵng và các cơ sở quanh khu vực Lê Lợi, Hải Châu.
- Sản phẩm demo cho cuộc thi VNUK InTE 2026, trình chiếu trên localhost, không backend.
- Giá trị cốt lõi — **cơ chế bảo vệ 3 tầng**: (1) Thẩm định rủi ro tức thì, (2) Thỏa thuận làm việc 1 trang A4 (0đ cọc + bảo lưu lịch thi), (3) Cân đối lịch học & chi phí cơ hội.
- Người dùng: **Sinh viên** (ứng tuyển, thẩm định, quản lý lịch) và **Nhà tuyển dụng** (đăng tin, duyệt ứng viên, ký thỏa thuận). Một người dùng demo có thể chuyển vai trò tức thì.
- Thiết kế tham chiếu: `Poster.png` (mục "Demo giao diện nền tảng", "Demo UI quản lý lịch học cá nhân").

- Nguồn gốc yêu cầu: Empathy Map, POV, HMW và ma trận truy vết nỗi đau → tính năng ở `docs/DESIGN_THINKING.md`.

## 3. Functional Requirements

### FR-10 Tệp việc làm
- Mỗi tin thuộc một tệp: Ăn uống và cà phê, Bán lẻ, Giải trí và lưu trú, Văn phòng, Gia sư.
- Sinh viên chọn tệp quan tâm (onboarding, bảng tin, Cài đặt). Tin ngoài tệp ẩn, có nút "Xem tất cả tin". Không chọn gì thì xem tất cả.

### FR-11 Quảng bá trả phí (ví demo, không trừ tiền thật)
- Gói Cơ bản 49.000đ/3 ngày/300 lượt; Tiêu chuẩn 99.000đ/7 ngày/1.000; Nổi bật 199.000đ/14 ngày/3.000.
- Chỉ quảng bá tin đang mở, cơ sở đã xác minh, 0đ cọc, nội dung qua bộ thẩm định. Tối đa 2 tin tài trợ đứng đầu, chỉ với sinh viên đúng tệp, có nhãn "Được tài trợ".
- Sinh viên mua "Bài ứng tuyển ưu tiên" 19.000đ. Cài đặt > Thanh toán: số dư, nạp demo, lịch sử.

### FR-12 Ảnh của cơ sở
- Thư viện tối đa 12 ảnh mỗi tài khoản (JPG, PNG, WebP, ≤ 5 MB, thu về 1600px); tối đa 3 ảnh mỗi tin; ảnh cửa hàng làm ảnh bìa hồ sơ.

### FR-13 Nhắn tin
- Chỉ mở được cuộc trò chuyện khi đã có bài ứng tuyển. Cảnh báo nội dung rủi ro; chặn, bỏ chặn (bên đã chặn), báo cáo (sinh viên); số tin chưa đọc trên tab.
- AC-13.1: tin "đặt cọc 200k" hiện cảnh báo đỏ ở cả hai phía. AC-13.2: tài khoản khác không đọc được cuộc trò chuyện.

### FR-9 Cài đặt (theo tài khoản)
- Mở từ menu "Tôi" hoặc menu ☰. Bố cục: danh sách mục bên trái, thẻ cài đặt bên phải.
- Chung: tải dữ liệu (JSON); đổi mật khẩu; tự đăng xuất khi không hoạt động; giao diện sáng/tối/theo hệ thống; giảm chuyển động; xem lại hướng dẫn.
- Sinh viên: mặc định gửi kèm lịch; thời điểm cơ sở thấy SĐT và MSSV; ẩn tên khi đánh giá; giới hạn giờ làm tuần (8–20); mức nhạy thẩm định tin; nhắc biên bản chờ và lịch thi.
- Nhà tuyển dụng: giá trị mặc định khi đăng tin (lương, cam kết, câu hỏi mẫu); khoảng nhắc lịch thi của sinh viên.
- AC-9.1: cài đặt giữ sau khi tải lại, riêng từng tài khoản. AC-9.2: chọn "chỉ sau khi đồng ý" thì NTD không thấy SĐT, MSSV kể cả khi đã duyệt. AC-9.3: bản in A4 luôn nền trắng chữ đen dù đang ở giao diện tối.

### FR-8 Tài khoản và phân quyền (vòng 3, thay thế các mô tả "Role Switcher" bên dưới)
- Đăng nhập, đăng ký, đăng xuất; hai loại tài khoản. Bỏ nút đổi vai trò trên navbar.
- Điều hướng, tính năng và dữ liệu khác nhau theo vai trò: bảng ở `ARCHITECTURE.md` §2.
- NTD có Tổng quan, Tin của tôi (đăng, đóng, mở lại), Ứng viên (lọc theo tin, trạng thái), Soạn và gửi thỏa thuận.
- SV nhận biên bản, xác nhận "Tôi đã đọc" rồi đồng ý; biên bản đã đồng ý bị khóa. Đây không phải chữ ký điện tử.
- AC-8.1: đăng nhập SV không mở được trang của NTD và ngược lại. AC-8.2: NTD khác không thấy ứng viên, biên bản của nhau. AC-8.3: NTD gửi biên bản → SV thấy ở thẻ khác → đồng ý → NTD thấy trạng thái.

### FR-0 Khung ứng dụng
- FR-0.1 Navbar sticky 56px: hamburger, logo "UW", ô tìm kiếm, 6 tab (icon + nhãn 11px, tab active có gạch chân), Role Switcher (Sinh viên | Nhà tuyển dụng), avatar "Tôi ▾" → Hồ sơ.
- FR-0.2 Navigation Drawer trượt trái, có backdrop `bg-slate-900/40`; gồm Chuyên mục kỹ năng (3 bài đọc mở dạng modal), Điều hướng nhanh 6 module, nút "Khôi phục dữ liệu mẫu" (có xác nhận).
- FR-0.3 Toast thông báo cho mọi thao tác lưu/gửi/xóa.
- FR-0.4 Ô tìm kiếm navbar lọc danh sách việc làm theo tiêu đề / tên cơ sở / địa chỉ và chuyển về tab Cơ hội việc làm.
- FR-0.5 Toàn bộ dữ liệu đồng bộ `localStorage`; lần đầu tải seed dữ liệu mẫu.

### FR-1 Cơ hội việc làm (Job Board) — layout 3 cột
- FR-1.1 Cột trái: Mini Profile Card (banner `#a0b4b7`, avatar, tên, trường/công ty, điểm tín nhiệm, thanh giờ an toàn tuần `x/20h`) + Bộ lọc nhanh.
- FR-1.2 Cột giữa: Quick Action Bar (Thẩm định tin / Soạn thỏa thuận A4 / Kiểm tra lịch rảnh hoặc Đăng tin với NTD), pill lọc: Tất cả, Gần trường, Linh hoạt lịch thi, Không cọc.
- FR-1.3 Job card: tiêu đề, cơ sở + badge xác minh, khoảng cách, ca làm, lương theo giờ, điểm tín nhiệm, thẻ cam kết, câu hỏi tình huống 1 phút, nút "Lưu tin", "Xử lý tình huống & Ứng tuyển" (hoặc "Xem lại bài nộp" nếu đã nộp).
- FR-1.4 MicroTaskModal: hiển thị đề tình huống, textarea câu trả lời (≥ 30 ký tự), chọn ca mong muốn (multi-select), tùy chọn "Gửi kèm lịch rảnh và lịch thi" (mặc định bật), cảnh báo nếu ca đã chọn không nằm trong khung rảnh; gửi → tạo Application trạng thái `pending`.
- FR-1.5 (NTD) Nút "+ Đăng tin tuyển dụng": form tiêu đề, lương/giờ (min–max, min ≥ lương tối thiểu theo giờ), ca làm, địa chỉ, khoảng cách tới trường, checkbox 0đ cọc, checkbox linh hoạt lịch thi, câu hỏi Micro-Task. Mặc định lấy từ RecruiterProfile.
- FR-1.6 (NTD) Applicant Manager: danh sách bài nộp cho tin của cơ sở, hiển thị câu trả lời, ca mong muốn, điểm tin cậy SV, lịch rảnh và lịch thi gửi kèm (ca mong muốn xếp được vào ngày nào, cảnh báo lịch thi trong 14 ngày); hành động Duyệt ca / Từ chối / Mời ký thỏa thuận A4 (chuyển sang module 3 với dữ liệu điền sẵn).
- FR-1.7 Cột phải: "Cảnh báo & Tin tức việc làm" (bullet feed), ô Tra cứu rủi ro nhanh (chuyển sang Scam Scanner với nội dung đã nhập), footer link.

### FR-2 Thẩm định tin tuyển dụng
- FR-2.1 Textarea dán nội dung tin / SĐT / link → nút "Thẩm định".
- FR-2.2 `scamDetector.ts` phân tích heuristic/regex các nhóm: đặt cọc, thu phí, giữ CCCD, nạp tiền, cài app, CTV tin nhắn, việc nhẹ lương cao, lương ngày bất thường (≥ 300k/ngày cho việc phổ thông), "ib riêng", link rút gọn, SĐT khớp blacklist.
- FR-2.3 Kết quả: Risk Score 0–100%, mức An toàn (<20) / Cảnh báo (20–60) / Nguy hiểm (>60), highlight từ khóa khớp trong văn bản, danh sách lý do kèm giải thích.
- FR-2.4 Checklist tự kiểm 5 điểm (tương tác, tick/untick, hiển thị số điểm đạt).
- FR-2.5 Blacklist Feed cộng đồng: danh sách SĐT/fanpage bị báo cáo; người dùng có thể "Báo cáo" một mục mới (lưu localStorage).

### FR-3 Thỏa thuận A4
- FR-3.1 Form nhập nhanh, tự điền từ StudentProfile & RecruiterProfile (và Application nếu đến từ "Mời ký"): vị trí, địa điểm, lương/giờ, ca làm, số giờ/tuần (≤ 20), ngày bắt đầu, kỳ thanh toán.
- FR-3.2 Live preview A4 (`AgreementDocument.tsx`) theo thể thức Nghị định 30/2020/NĐ-CP: Quốc hiệu–Tiêu ngữ, địa danh–ngày tháng, tên văn bản "BIÊN BẢN THỎA THUẬN CÔNG VIỆC BÁN THỜI GIAN", căn cứ pháp lý (BLLĐ 2019), Bên A, Bên B, 5 Điều (nội dung theo spec §6 Module 3), khối chữ ký hai bên.
  - **Thay đổi so với spec gốc (đã duyệt):** Điều 5 không còn mức phạt 20.000đ/lần. Điều 127 Bộ luật Lao động 2019 cấm phạt tiền, cắt lương thay cho xử lý kỷ luật, nên Điều 5 chỉ còn nhắc nhở, lập biên bản, bồi thường thiệt hại theo Điều 129 và chấm dứt khi báo trước 3 ngày.
  - Điều 2 ghi tiền công không thấp hơn lương tối thiểu theo giờ.
- FR-3.5 Không lưu hoặc in khi: thiếu tên hai bên hoặc vị trí; giờ/tuần ngoài 1–20; lương dưới mức tối thiểu theo giờ (`MIN_HOURLY_WAGE`); ô "Ca làm" có mốc giờ sau 22:00.
- FR-3.3 Nút "In / Xuất PDF" gọi `window.print()`; `@media print` chỉ in trang A4, đen trên trắng, 1 trang.
- FR-3.4 Lưu thỏa thuận vào danh sách "Biên bản đã lưu".

### FR-4 Lịch an toàn
- FR-4.1 Máy tính chi phí cơ hội: số tín chỉ (slider 10–26), lương/giờ, giờ làm/tuần (slider 5–35), học phí/tín chỉ (mặc định 650.000đ). Output: thu nhập tháng (giờ/tuần × 4.3 × lương), mức rủi ro GPA (<15 An toàn, 15–20 Cảnh báo, >20 Nguy cơ trượt môn), so sánh tổn thất nếu trượt môn 3 tín chỉ, khuyến nghị giờ làm tối đa.
- FR-4.2 Dead-Zone Timetable: lưới 7 ngày × 06:00–24:00 (theo giờ); click ô để chuyển trạng thái Trống → Lịch học → Có thể làm → Trống; ô sau 22:00 khóa đỏ, không chọn được.
- FR-4.3 Tổng giờ "Có thể làm" hiển thị và cảnh báo khi > 20h/tuần.
- FR-4.5 Lịch thi: thêm môn và ngày thi (từ hôm nay trở đi), xóa; đếm ngược và cảnh báo khi còn dưới 5 ngày.
- FR-4.4 Modal "Xuất Thẻ Lịch Rảnh" (kèm lịch thi sắp tới): thẻ tóm tắt khung giờ rảnh theo ngày, nút sao chép văn bản (clipboard) và in.

### FR-5 Hồ sơ tín nhiệm 2 chiều
- FR-5.1 Tab "Sinh viên đánh giá Cơ sở": tiêu chí trả lương đúng hạn, tôn trọng lịch thi, xử lý vi phạm công bằng (1–5 sao); badge "Đã xác thực @edu.vn".
- FR-5.2 Tab "Nhà tuyển dụng đánh giá Sinh viên": đúng giờ, hoàn thành ca, báo trước khi nghỉ.
- FR-5.4 Mỗi tài khoản chỉ gửi một đánh giá cho mỗi đối tượng (`ALREADY_REVIEWED`).
- FR-5.3 Điểm trung bình tổng hợp theo đối tượng; modal "Thêm đánh giá" (chọn đối tượng, chấm sao, nhận xét); SV phải có email đuôi `.edu.vn` mới gửi đánh giá cơ sở.

### FR-6 Hồ sơ cá nhân kép
- FR-6.1 Role = Sinh viên: banner, avatar, tên, MSSV, trường, ngành, SĐT, email, giới thiệu, điểm tín nhiệm, thống kê giờ an toàn, lịch sử bài nộp Micro-Task.
- FR-6.2 Modal "Chỉnh sửa hồ sơ": tên, SĐT (regex VN `^(0|\+84)(3|5|7|8|9)\d{8}$`), MSSV, trường, ngành, email, giới thiệu; báo lỗi inline.
- FR-6.3 Role = NTD: banner, logo vuông, tên cơ sở, badge xác minh, người quản lý, hotline, địa chỉ, khoảng cách tới trường, ngành hàng, cam kết, tin đang tuyển, đánh giá gần đây từ SV.
- FR-6.4 Modal "Chỉnh sửa thông tin cơ sở".
- FR-6.5 Lưu hồ sơ cập nhật ngay: localStorage, Navbar, Mini Profile, form Đăng tin, form Thỏa thuận.

### FR-7 Hướng dẫn người mới
- FR-7.1 Lần đầu mở app (hoặc sau khi khôi phục dữ liệu mẫu): màn hình chào, giới thiệu 3 bước bảo vệ, chọn vai trò Sinh viên / Nhà tuyển dụng. Không có đăng nhập bằng mật khẩu.
- FR-7.2 Tour từng bước theo vai trò: khung sáng chỉ vào nút thật trên thanh điều hướng, tự chuyển sang module tương ứng; có Quay lại / Tiếp theo / Bỏ qua, đóng bằng Esc.
- FR-7.3 Xem lại hướng dẫn từ Drawer hoặc chân cột phải trang chủ.

Ghi chú: thêm đánh giá SV→Cơ sở chỉ ở vai trò Sinh viên; NTD→SV chỉ ở vai trò Nhà tuyển dụng. Mọi ca làm phải kết thúc trước hoặc đúng 22:00.

## 4. Acceptance Criteria
| ID | Tiêu chí |
|---|---|
| AC-0.1 | Chuyển role ở Navbar → Mini Profile, Quick Action Bar, Job Board, Hồ sơ đổi theo vai trò ngay lập tức, không reload. |
| AC-0.2 | Reload trang giữ nguyên role, tab đang mở, hồ sơ, bài nộp, tin đăng, đánh giá, lịch. |
| AC-0.3 | "Khôi phục dữ liệu mẫu" → hỏi xác nhận → toàn bộ dữ liệu trở về seed, toast thông báo. |
| AC-1.1 | Pill "Không cọc" chỉ hiển thị tin có `zeroDeposit = true`; "Gần trường" chỉ tin ≤ 1 km; "Linh hoạt lịch thi" chỉ tin `examFlexible = true`. |
| AC-1.2 | Nộp bài tình huống < 30 ký tự hoặc chưa chọn ca → nút Gửi bị vô hiệu kèm gợi ý. Nộp thành công → card hiển thị "Đã nộp bài giải quyết", NTD thấy bài trong Applicant Manager. |
| AC-1.3 | NTD đăng tin mới → tin xuất hiện đầu danh sách ở cả 2 vai trò. |
| AC-1.4 | "Mời ký thỏa thuận A4" → chuyển tab Thỏa thuận, form điền sẵn tên SV, vị trí, lương. |
| AC-2.1 | Văn bản "Tuyển CTV tin nhắn, việc nhẹ lương cao 500k/ngày, đặt cọc 200k đồng phục, ib riêng" → mức Nguy hiểm (>60%), highlight ≥ 4 cụm từ. |
| AC-2.2 | Tin hợp lệ (lương 25.000đ/giờ, ca 18h–22h, không cọc, địa chỉ rõ) → mức An toàn (<20%). |
| AC-3.1 | Preview A4 thay đổi tức thì khi sửa form; có đủ Quốc hiệu, Tiêu ngữ, 5 Điều, khối chữ ký. |
| AC-3.3 | Điều 5 không có điều khoản phạt tiền; nhập "Ca tối 18:00 - 23:00" hoặc lương 20.000đ → không in/lưu được, hiện lỗi tại ô. |
| AC-3.2 | Bản in (Ctrl+P) chỉ chứa văn bản A4, không có navbar/form, vừa 1 trang, chữ đen nền trắng. |
| AC-4.1 | 16 giờ/tuần × 24.000đ → thu nhập ≈ 1.651.200đ/tháng, mức "Cảnh báo" (khớp Poster). |
| AC-4.2 | Không thể đánh dấu ô sau 22:00; tổng giờ rảnh > 20 → cảnh báo đỏ. |
| AC-5.1 | Thêm đánh giá → xuất hiện ngay đầu danh sách, điểm trung bình cập nhật, còn sau reload. |
| AC-6.1 | SĐT sai định dạng → không lưu, hiện lỗi dưới ô. Lưu hợp lệ → tên mới hiện ở Navbar + Mini Profile + Thỏa thuận A4. |
| AC-7.1 | Người mới thấy màn hình chào đúng một lần; chọn vai trò rồi đi hết tour; reload không hiện lại. |
| AC-4.3 | Thêm lịch thi rồi nộp bài có bật "Gửi kèm" → chuyển sang Nhà tuyển dụng thấy lịch rảnh, lịch thi và dòng "xếp được vào T2, T4" hoặc "không trùng khung rảnh nào". |
| AC-UI | Không có gradient, shadow đậm, rounded-2xl/3xl, emoji trong heading; `tsc --noEmit` không lỗi. |
