# DESIGN THINKING — UniWork Safe

Tài liệu nối khung Design Thinking (5 giai đoạn) với sản phẩm. Mục đích chính: chứng minh mỗi tính năng **sinh ra từ một nỗi đau đã quan sát**, không phải nghĩ tính năng trước rồi viết ngược Empathy Map (tránh Confirmation Bias).

## 1. Bài toán
> Làm thế nào để sinh viên tìm được việc làm thêm an toàn quanh trường mà không đánh đổi kết quả học tập, đồng thời giúp chủ cơ sở tuyển được nhân sự nghiêm túc?

Mục tiêu:
| # | Mục tiêu | Module đáp ứng |
|---|---|---|
| M1 | Bảo vệ tài chính và quyền lợi pháp lý rút gọn (không cọc, không phí, không giữ giấy tờ) | Thẩm định tin, Thỏa thuận A4 |
| M2 | Bảo toàn GPA: định lượng chi phí cơ hội, khóa ca sau 22:00, ưu tiên đổi ca mùa thi | Lịch an toàn, Điều 1 và Điều 4 |
| M3 | Tuyển dụng quanh trường: bỏ rải CV bằng bài tình huống 1 phút, tín nhiệm hai chiều | Cơ hội việc làm, Hồ sơ tín nhiệm |
| M4 | Kiểm chứng bằng MVP web chạy cục bộ cho cả hai nhóm người dùng | Toàn bộ ứng dụng |

## 2. Empathize — hai Empathy Map

> **Trạng thái dữ liệu:** cần ghi rõ nguồn trước khi bảo vệ (số người phỏng vấn, ngày, hình thức). Nếu chưa phỏng vấn thật, các ô dưới đây là **giả thuyết** và phải được kiểm chứng ở bước Test. Mẫu ghi nhận ở mục 7.

### 2.1 Sinh viên tìm việc bán thời gian
| Trục | Nội dung |
|---|---|
| Says | "Em muốn kiếm việc gần trường để tự trang trải sinh hoạt phí." · "Chỗ này bắt đóng 300k tiền đồng phục trước, không biết có uy tín không." · "Tuần sau thi giữa kỳ mà quản lý không cho đổi ca." |
| Thinks | Sợ bị lừa nhưng ngại hỏi người lớn; sợ từ chối tăng ca thì bị ghét hoặc trừ lương; thấy vài triệu là lớn nhưng chưa tính rủi ro trượt môn. |
| Does | Lướt nhóm Facebook tự phát; gửi thông tin cá nhân tràn lan; làm ca đêm rồi ngủ gật, bỏ tiết. |
| Feels | Hào hứng lúc đầu, sau đó hoang mang, thiếu tự tin khi đàm phán, kiệt sức khi lịch chồng chéo. |
| Pains | P-S1 bẫy cọc, đa cấp · P-S2 không có cam kết bảo vệ mùa thi · P-S3 mất cân bằng thời gian, rớt GPA · P-S4 sợ bị trừ lương khi từ chối ca · P-S5 lộ thông tin cá nhân |
| Gains | G-S1 kênh việc đã sàng lọc quanh trường · G-S2 cam kết rõ giờ giấc, tiền lương · G-S3 tự kiểm soát quỹ thời gian học |

### 2.2 Chủ cơ sở / quản lý quán quanh trường
| Trục | Nội dung |
|---|---|
| Says | "Đăng bài cả trăm đứa nhắn hỏi cho vui rồi lặn mất." · "Sinh viên hay xin nghỉ đột xuất mùa thi." · "Quán nhỏ thuê thời vụ ký hợp đồng rườm rà làm gì." |
| Thinks | Cần người làm thật, có trách nhiệm; ngại tuyển năm nhất; không muốn thủ tục phức tạp. |
| Does | Dán giấy trước quán, đăng bài thủ công; phỏng vấn qua loa; tự đặt mức phạt tiền để răn đe đi trễ. |
| Feels | Mệt vì nhân sự nghỉ liên tục theo học kỳ; bực khi bị bùng ca giờ cao điểm. |
| Pains | P-R1 tốn thời gian lọc tin nhắn rác · P-R2 thiếu công cụ kiểm tra nhanh thái độ ứng viên · P-R3 bị động nhân sự mùa thi · P-R4 bị bùng ca · P-R5 ngại thủ tục giấy tờ |
| Gains | G-R1 tuyển nhanh người nghiêm túc · G-R2 biết trước lịch rảnh cố định của nhân viên từ đầu tháng · G-R3 giảm thủ tục |

## 3. Define — POV và HMW

**POV 1 (sinh viên):** Tân sinh viên năm nhất cần một cách kiểm chứng tin tuyển dụng và giữ ranh giới giờ học, vì họ ngại hỏi, thiếu vị thế đàm phán và chưa lượng hóa được thiệt hại khi trượt môn.

**POV 2 (chủ cơ sở):** Chủ quán nhỏ quanh trường cần biết trước thái độ và lịch rảnh thật của ứng viên mà không phải làm hợp đồng rườm rà, vì tin nhắn rác và việc nghỉ đột xuất mùa thi làm họ mất thời gian và doanh thu.

**HMW**
- HMW1: Làm thế nào để sinh viên biết một tin có rủi ro **trước khi** liên hệ?
- HMW2: Làm thế nào để hai bên chốt cam kết bằng văn bản mà chủ quán **không thấy rườm rà**?
- HMW3: Làm thế nào để sinh viên **thấy bằng tiền** cái giá của việc làm quá giờ?
- HMW4: Làm thế nào để chủ quán lọc ứng viên nghiêm túc **mà không cần đọc CV**?
- HMW5: Làm thế nào để chủ quán **biết trước** mùa thi và lịch rảnh của nhân viên?
- HMW6: Làm thế nào để chủ quán xử lý đi trễ, bùng ca **mà không phạt tiền** (Điều 127 BLLĐ 2019 cấm)?

## 4. Ideate — từ nỗi đau đến tính năng (ma trận truy vết)

Đọc theo chiều **nỗi đau → giải pháp**. Đây là bằng chứng chính để trả lời câu hỏi về Confirmation Bias.

| Nỗi đau / mong muốn | HMW | Giải pháp trong MVP | Trạng thái |
|---|---|---|---|
| P-S1 bẫy cọc, đa cấp | HMW1 | Thẩm định tin (điểm rủi ro, tô sáng cụm từ), danh sách đen cộng đồng, tự kiểm tra 5 điểm, lọc "Không cọc" | Có |
| P-S2 không có cam kết mùa thi | HMW2 | Điều 4 thỏa thuận A4 (báo trước 5 ngày được đổi ca), lọc "Linh hoạt lịch thi" | Có |
| P-S3 mất cân bằng, rớt GPA | HMW3 | Máy tính chi phí cơ hội (thu nhập tháng so với học phí học lại 3 tín chỉ), thời gian biểu khóa sau 22:00 | Có |
| P-S4 sợ bị trừ lương | HMW6 | Điều 5: không phạt tiền, không trừ lương; thẩm định tin cảnh báo cụm "phạt", "trừ lương" | Có |
| P-S5 lộ thông tin cá nhân | HMW4 | Ứng tuyển bằng bài tình huống, không gửi CV; MSSV, SĐT chỉ xuất hiện trên biên bản khi đã được mời ký | Có |
| P-R1 tin nhắn rác, hỏi cho vui | HMW4 | Chỉ nhắn tin được sau khi đã nộp bài tình huống | Có (vòng 4) |
| P-S1 bị dụ qua tin nhắn riêng | HMW1 | Cảnh báo nội dung rủi ro ngay trong tin nhắn, chặn và báo cáo | Có (vòng 4) |
| Tin loãng, không đúng nhu cầu | HMW4 | Lọc theo tệp việc; quảng bá chỉ hiện với đúng tệp | Có (vòng 4) |
| G-R1 tuyển nhanh người phù hợp | HMW4 | Ảnh nhận diện cơ sở; gói quảng bá cho tin đủ điều kiện an toàn | Có (vòng 4) |
| G-S1 kênh việc đã sàng lọc | HMW1 | Huy hiệu cơ sở đã xác minh, điểm tín nhiệm cơ sở | Có |
| P-R1, P-R2 tin nhắn rác, khó đánh giá thái độ | HMW4 | Bài tình huống 1 phút do chủ quán tự đặt, quản lý ứng viên (duyệt, từ chối, mời ký) | Có |
| P-R5 / G-R3 ngại thủ tục | HMW2 | Thỏa thuận 1 trang tự điền từ hồ sơ hai bên, in ngay | Có |
| P-R4 bùng ca | HMW6 | Đánh giá sinh viên (đúng giờ, hoàn thành ca, báo trước khi nghỉ), độ tin cậy hiện trong danh sách ứng viên | Có một phần |
| P-R3 / G-R2 biết trước lịch rảnh | HMW5 | Bài ứng tuyển gửi kèm lịch rảnh (sinh viên có thể tắt); chủ quán thấy ca mong muốn xếp được vào ngày nào; Thẻ lịch rảnh để in, sao chép | Có (vòng lặp 2) |
| P-R3 bị động mùa thi | HMW5 | Sinh viên khai lịch thi ở Lịch an toàn; lịch thi đi kèm bài ứng tuyển và Thẻ lịch rảnh; chủ quán được cảnh báo khi có lịch thi trong 14 ngày tới | Có (vòng lặp 2) |

Ý tưởng đã cân nhắc và loại (giữ để trình bày bước sàng lọc):
| Ý tưởng | Lý do loại |
|---|---|
| Hợp đồng lao động đầy đủ nhiều trang | Trái mong muốn G-R3 của chủ quán; thay bằng biên bản 1 trang |
| Ứng tuyển bằng CV | Gây P-R1 (tin nhắn rác), P-S5 (lộ thông tin) |
| Cho chủ quán đặt mức phạt (trần 20.000đ) | Trái Điều 127 BLLĐ 2019; thay bằng nhắc nhở, lập biên bản, đánh giá tín nhiệm |
| Thẩm định tin bằng AI trên máy chủ | Cần backend và gửi dữ liệu ra ngoài; MVP dùng quy tắc từ khóa chạy trên trình duyệt |

## 5. Prototype
- Bản web MVP chạy cục bộ (`npm run dev`), dữ liệu mẫu hư cấu bối cảnh Đà Nẵng / VNUK, đổi vai trò tức thì để một người thử được cả hai phía.
- Hướng dẫn người mới (màn hình chào + tour từng bước) giúp người thử tự đi luồng chính mà không cần nhóm giải thích.
- Chi tiết yêu cầu: `PRD.md`; kế hoạch: `PLAN.md`.

## 6. Test — kế hoạch kiểm thử với người dùng thật
Mục tiêu: kiểm chứng (hoặc bác bỏ) các giả thuyết trong Empathy Map, không phải chứng minh app "đúng".

| Nhóm | Số người tối thiểu | Nhiệm vụ giao cho người thử | Đo gì |
|---|---|---|---|
| Sinh viên năm 1 | 5 | (1) Kiểm tra một tin bạn từng thấy trên nhóm Facebook. (2) Ứng tuyển một việc gần trường. (3) Xem làm 25 giờ/tuần thì mất gì. | Hoàn thành không cần trợ giúp? Thời gian? Có hiểu mức rủi ro? |
| Chủ quán / quản lý | 3 | (1) Đăng một tin có câu hỏi tình huống. (2) Chọn một ứng viên và mời ký. (3) In biên bản. | Biên bản có bị coi là "rườm rà"? Câu hỏi tình huống có giúp lọc người? |

Câu hỏi sau buổi thử (không gợi ý đáp án):
- "Lần gần nhất bạn tìm việc (hoặc tuyển người), bạn đã làm những bước nào?"
- "Phần nào trong app bạn sẽ không dùng? Vì sao?"
- "Nếu bỏ đi một tính năng, bạn bỏ cái nào?"

Mọi phát hiện ghi vào bảng ở mục 7 rồi quay lại bước Define nếu POV sai.

## 7. Mẫu ghi nhận phỏng vấn và kiểm thử
| Mã | Ngày | Nhóm | Hình thức | Trích dẫn nguyên văn | Quan sát hành vi | Nỗi đau liên quan | Hành động tiếp theo |
|---|---|---|---|---|---|---|---|
| PV-01 | | | Phỏng vấn / Quan sát / Thử app | | | | |

## 8. Lưu ý khi bảo vệ
- **Confirmation Bias:** dẫn hội đồng đi theo mục 4 từ trái sang phải. Nhấn mạnh hai quyết định do nỗi đau của chủ quán quyết định: bỏ hợp đồng dài (P-R5) và bỏ CV (P-R1) → sinh ra Biên bản 1 trang và Bài tình huống 1 phút.
- **Kể lại vòng lặp:** ở vòng 1, ma trận truy vết lộ ra hai dòng "Thiếu" (P-R3, G-R2). Vòng 2 bổ sung lịch thi và lịch rảnh gửi kèm bài ứng tuyển. Đây là ví dụ cụ thể cho việc quay lại bước Ideate sau khi đối chiếu.
- **Pháp lý:** "biên bản 1 trang" là cách giảm thủ tục, không phải né luật. Theo Điều 13 BLLĐ 2019, thỏa thuận có trả công và có quản lý vẫn được xem là hợp đồng lao động; biên bản ghi đủ nội dung tối thiểu và bỏ phạt tiền (Điều 127).
