# API — UniWork Safe

Hợp đồng kiểu nằm ở `src/api/contract.ts`. Mọi lệnh trả `Result`:
```ts
type Result<T> = { ok: true; data: T } | { ok: false; error: ErrorCode };
```
Thông báo tiếng Việt của mỗi mã lỗi: `lib/errors.ts`.

## A. ApiClient
`login`, `register`, `logout`, `changePassword` (WRONG_PASSWORD, WEAK_PASSWORD, SAME_PASSWORD), `getSnapshot`, `execute(name, input)`, `resetDemo` (chỉ bản cục bộ), `subscribe`.

## B. Lệnh
| Lệnh | Vai trò | Lỗi chính |
|---|---|---|
| completeOnboarding | cả hai | — |
| postJob | NTD | TITLE_REQUIRED, INVALID_WAGE, BELOW_MIN_WAGE, ADDRESS_REQUIRED, NO_SHIFT, INVALID_SHIFT, SHIFT_AFTER_22, MICROTASK_REQUIRED |
| setJobStatus | NTD (tin của mình) | JOB_NOT_FOUND, FORBIDDEN |
| submitApplication | SV | JOB_CLOSED, ALREADY_APPLIED, ANSWER_TOO_SHORT, NO_SHIFT |
| setApplicationStatus | NTD (bài thuộc tin mình) | APPLICATION_NOT_FOUND, AGREEMENT_LOCKED |
| sendAgreement | NTD | APPLICATION_REQUIRED, AGREEMENT_LOCKED, MISSING_PARTY, HOURS_OVER_LIMIT, BELOW_MIN_WAGE, SHIFT_AFTER_22 |
| acceptAgreement | SV (biên bản của mình) | AGREEMENT_NOT_FOUND |
| deleteAgreement | NTD | AGREEMENT_NOT_FOUND, AGREEMENT_LOCKED |
| toggleSaveJob, setCalculator, toggleCell, clearTimetable, addExam, removeExam, setChecklist | SV | LOCKED_DEAD_ZONE, EXAM_INVALID |
| reportBlacklist | SV | VALUE_REQUIRED, INVALID_PHONE |
| addReview | SV→cơ sở; NTD→SV đã duyệt hoặc mời | FORBIDDEN, EDU_EMAIL_REQUIRED, ALREADY_REVIEWED, RATING_REQUIRED, COMMENT_TOO_SHORT |
| updateStudentProfile | SV | NAME_REQUIRED, INVALID_PHONE, INVALID_EMAIL |
| updateEmployerProfile | NTD | NAME_REQUIRED, INVALID_PHONE, ADDRESS_REQUIRED |
| openConversation, sendMessage, markConversationRead, setConversationBlocked | cả hai (một bên của cuộc trò chuyện) | APPLICATION_NOT_FOUND, CONVERSATION_NOT_FOUND, CONVERSATION_BLOCKED, MESSAGE_INVALID |
| reportConversation | SV | CONVERSATION_NOT_FOUND |
| topUpWallet | cả hai | INVALID_AMOUNT |
| buyJobPromotion | NTD (tin của mình) | PROMOTION_NOT_ALLOWED, ALREADY_PROMOTED, INSUFFICIENT_BALANCE |
| boostApplication, recordImpressions | SV | APPLICATION_NOT_FOUND, ALREADY_PROMOTED, INSUFFICIENT_BALANCE |
| addMedia, removeMedia, setJobImages | NTD (ảnh của mình) | MEDIA_LIMIT, MEDIA_NOT_FOUND, INVALID_IMAGE |
| updateSettings | cả hai | INVALID_SETTING, INVALID_WAGE, BELOW_MIN_WAGE |

Mọi lệnh: `UNAUTHENTICATED` khi chưa đăng nhập, `FORBIDDEN` khi sai vai trò. Hai lệnh cập nhật hồ sơ chỉ nhận trường được phép (không sửa được điểm tín nhiệm hay huy hiệu xác minh).

Đăng ký: REQUIRED_FIELDS, INVALID_EMAIL, EMAIL_TAKEN, WEAK_PASSWORD (≥ 8 ký tự, có chữ và số), INVALID_PHONE. Đăng nhập: INVALID_CREDENTIALS.

## C. HTTP (cho máy chủ tương lai, `api/httpClient.ts`)
| Method, đường dẫn | Body | Trả về |
|---|---|---|
| POST `/auth/login` | `{email, password}` | `Result<{token}>` |
| POST `/auth/register` | `RegisterDraft` | `Result<{token}>` |
| POST `/auth/logout` | `{}` | `Result` |
| POST `/auth/password` | `{current, next}` | `Result` |
| GET `/me/snapshot` | — | `Result<Snapshot>` |
| POST `/commands/{name}` | `{input}` | `Result<output>` |
| POST `/media` | multipart `file` | `{url}` |
| DELETE `/media?url=` | — | 204 |

Xác thực: header `Authorization: Bearer <token>`; 401 khi token hết hạn. Lỗi nghiệp vụ vẫn trả JSON `Result`.

## D. Hàm thuần
### `data/scamDetector.analyzeText(input, blacklist)`
Trả `score` 0–100, `level` (<20 an toàn, 20–60 cảnh báo, >60 nguy hiểm), `matches`, `segments` để tô sáng. Trọng số: đặt cọc 30, thu phí 25, giữ giấy tờ 30, nạp tiền 30, cài app 20, CTV tin nhắn 20, việc nhẹ lương cao 20, lương ngày hoặc tháng bất thường 15, phạt tiền/trừ lương 15, nhắn riêng 10, link rút gọn 10, khớp danh sách đen 40, thiếu địa chỉ 5. Xử lý cả có dấu và không dấu, bỏ qua cụm được phủ định.

### `lib/calc`
Thu nhập tháng = lương × giờ × 4,3; rủi ro GPA `<15 / 15–20 / >20`; `recommendedHours`; lịch rảnh (`availabilitySnapshot`, `daysFittingShift`); `MIN_HOURLY_WAGE` = 22.700đ/giờ (Vùng II, NĐ 293/2025/NĐ-CP, năm 2026; cần cập nhật cho 2027).

### `lib/validation`, `lib/access`
Số điện thoại Việt Nam, email `.edu.vn`, `validateAgreement`; `ROLE_TABS`.
