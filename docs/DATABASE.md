# DATABASE — UniWork Safe

Bản giả lập: một object `Database` (JSON) ở `localStorage["uws:db:v5"]`. Kiểu đầy đủ trong `src/types.ts`. Khi chuyển sang DBMS thật, mỗi mảng là một bảng.

## 1. Bảng
| Bảng | Khóa chính | Khóa ngoại / ghi chú |
|---|---|---|
| accounts | id | `profileId` → students hoặc employers; `role`; `passwordSalt`, `passwordHash`; `onboarded` |
| students | id | MSSV, trường, ngành, SĐT, email, giới thiệu, điểm tín nhiệm |
| employers | id | Tên, ngành, quản lý, địa chỉ, `verified`, `commitments`, khoảng cách |
| studentData | studentId | Riêng tư: `timetable` (7 ngày × 18 ô), `exams`, `calculator`, `checklist`, `savedJobIds` |
| jobs | id | `employerId`; ca làm; lương; câu hỏi tình huống; `status` = open / closed |
| applications | id | `jobId`, `studentId`; `status` = pending / approved / rejected / invited; ảnh chụp `availability`, `exams` nếu gửi kèm |
| agreements | id | `applicationId` (tối đa 1), `employerId`, `studentProfileId`, nội dung biên bản, `acceptedAt?` |
| reviews | id | `authorId`, `targetId`, `direction`, `ratings`, `comment` |
| blacklist, news | id | Dùng cho sinh viên |
| media | id | `ownerId` (cơ sở), `kind`, `src`; tệp ảnh nằm ngoài cơ sở dữ liệu |
| promotions | id | `ownerId`, đích là tin hoặc bài ứng tuyển, `reach`, `reachGoal`, thời hạn |
| wallets, transactions | ownerId / id | Ví demo giả lập |
| conversations, messages | id | `applicationId`, `studentId`, `employerId`; tin nhắn kèm `risk` |
| impressions | khóa gói:sinh viên:ngày | Chống đếm trùng lượt tiếp cận |
| settings | accountId | `UserSettings` (giao diện, riêng tư, nhắc nhở, mặc định đăng tin) |

Tiêu chí đánh giá SV→cơ sở: `onTimePay`, `examRespect`, `fairPenalty` ("Xử lý vi phạm công bằng"). NTD→SV: `punctuality`, `shiftCompletion`, `advanceNotice`.

## 2. ERD
```
accounts 1──1 students 1──1 studentData
accounts 1──1 employers 1──< jobs 1──< applications >──1 students
applications 1──o agreements
reviews: authorId → targetId (cơ sở hoặc sinh viên)
```

## 3. Quy tắc toàn vẹn (kiểm trong `server/commands.ts`)
- Email tài khoản là duy nhất.
- Mỗi sinh viên một bài cho mỗi tin; mỗi tác giả một đánh giá cho mỗi đối tượng.
- Biên bản đã được đồng ý: không sửa, không thu hồi, không đổi trạng thái bài.
- Từ chối bài thì rút biên bản chưa được đồng ý.
- Tiền công ≥ `MIN_HOURLY_WAGE`; ca không sau 22:00; giờ/tuần 1–20.

## Dữ liệu mẫu vòng 4 (từ 3 ảnh người dùng cung cấp)
| Cơ sở | Ảnh | Ghi chú |
|---|---|---|
| Highlands Coffee - chi nhánh Hải Châu | highlands-store.jpg | **Thương hiệu có thật; tin và tài khoản là bịa để minh họa.** Không công khai hoặc deploy khi còn dữ liệu này. |
| Pixel Arena Game Lounge | pixel-arena.jpg | Hư cấu, chưa xác minh (demo quy tắc quảng bá) |
| Nest Sleepbox Đà Nẵng | nest-sleepbox.jpg | Hư cấu |

Ảnh lấy từ nguồn bên ngoài: cần xác nhận quyền sử dụng trước khi công bố.

## 4. Dữ liệu mẫu (`server/seed.ts`) — đã duyệt, bối cảnh Đà Nẵng / VNUK, toàn bộ hư cấu
| Nhóm | Nội dung |
|---|---|
| Tài khoản | 6 sinh viên + 6 cơ sở, dùng chung một mật khẩu demo (hằng `DEMO_PASSWORD`) |
| Đăng nhập nhanh | Nguyễn Văn An, Phạm Khánh Linh, The Coffee Haven, Quán Cơm Nhà Mộc |
| Tin / bài nộp | 8 tin; 5 bài (Linh chờ, Huy đã duyệt, Vy chờ, An một mời ký và một chờ) |
| Biên bản | 1 biên bản The Coffee Haven gửi An, chờ đồng ý |
| Đánh giá / blacklist / news | 8 / 6 / 4 |
| Lịch | Lịch rảnh và lịch thi cho An, Linh, Huy, Vy |
