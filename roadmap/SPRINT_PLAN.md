# KẾ HOẠCH SPRINT — VocabLearning (VocabFlow) · BE + FE thống nhất

> Cập nhật nguồn 13/10/2026: kế hoạch này dùng để đối chiếu sprint, FR/TC và phụ thuộc; lịch dự kiến không chứng minh hoàn thành. Trạng thái triển khai theo [roadmap BE](TienDoDuKien_backend.md), [roadmap FE](TienDoDuKien_fronend.md), mã hiện tại và [bàn giao Đợt 1](<../ban-giao-cho fe/SPRINT_1_BAO_CAO_BE_BAN_GIAO_CHO_FE.md>). Số liệu lịch sử cần artifact để xác minh; không chạy lại hoặc thay trạng thái B1.8/HTTP6 chỉ để cập nhật tài liệu.

> Nguồn: `docs/PHAN_TICH_THIET_KE_HE_THONG_HOC_TU_VUNG_K28.md` (**TK**: §3 quyền, §4 chức năng, §5 FR, §6 luồng, §7 SRS, §8 luyện tập, §9 trải nghiệm, §10 màn hình, §13 API, §18 mốc, §19 TC, §20 demo), `roadmap/TienDoDuKien_backend.md` (bước **B**), `roadmap/TienDoDuKien_fronend.md` (bước **F**), `docs/luong-backend/README.md` (luồng đã có). File chức năng User cũ không còn trong checkout; dùng các mục tương ứng của TK.
> Thời gian: **28/09/2026 – 14/12/2026**, 11 sprint × 1 tuần (thứ Hai → Chủ nhật). Mốc giai đoạn giữ đúng TK §18.1.

---

## 1. Tổng quan

| Sprint | Thời gian | Giai đoạn | Mục tiêu sprint | BE | FE | FR / TC | Mốc |
|---|---|---|---|---|---|---|---|
| **S1** | 28/09–04/10 | GĐ0 | Chốt yêu cầu, SRS, màn hình; dựng nền BE/FE | B0.1–B0.5 ✅ | F0.1–F0.3 | — | Chốt phạm vi, bảng SRS §7.2 |
| **S2** | 05/10–11/10 | GĐ0 | Hợp đồng API chung, Swagger, test nền; FE layout + mockup Đợt 1 | B0.6–B0.8 ✅ | F0.4–F0.6 | — | 📦 Hợp đồng nền trong bàn giao hiện có; báo cáo GĐ0 riêng chưa tìm thấy |
| **S3** | 12/10–18/10 | Đợt 1 | Tài khoản & hồ sơ chạy thật | B1.1–B1.6 | F1.1–F1.6 | FR-01, 02 · TC-01 | |
| **S4** | 19/10–25/10 | Đợt 1 | Bộ/thẻ, thư viện, sao chép, Excel | B1.7–B1.12 | F1.7–F1.12 | FR-03, 04, 05 · TC-02, 03, 04 | 🎯 **Demo Đợt 1** (25/10): vòng quản lý nội dung · 📦 `DOT1` |
| **S5** | 26/10–01/11 | Đợt 2 | Học SRS đầu-cuối | B2.1–B2.6 | F2.1–F2.4 | FR-06 · TC-05…10 | |
| **S6** | 02/11–08/11 | Đợt 2 | Luyện tập, sổ tay, thống kê nền, quản trị nền, bảng điều khiển | B2.7–B2.12 | F2.5–F2.8, F2.1 (mở rộng) | FR-07, 08, 11, 13 · TC-09, 11, 17 | 🎯 **Demo Đợt 2** (08/11): học đầu-cuối · 📦 `DOT2` |
| **S7** | 09/11–15/11 | Đợt 3 | Tác vụ nền, hạn mức, xưởng thẻ AI, TTS, thư viện mẫu 200–300 thẻ | B3.1, B3.2, B3.4a, B5.2a | F2.2 (tồn), F3.1, F3.5 (nghe) | FR-09, 10 · TC-12, 13 | |
| **S8** | 16/11–22/11 | Đợt 3 | AI hỗ trợ + tự điền thẻ (ảnh AI bỏ 01/12/2026), gợi ý có lý do, điểm/chuỗi, nhắc học, gói & thanh toán VNPay | B3.3, B3.5, B3.6, B3.7, B3.12a | F3.2–F3.4, F3.6, F3.7, F3.12 (UI55, UI57) | FR-08, 09, 12, 15 · TC-15, 21 | |
| **S9** | 23/11–29/11 | Đợt 3 | Đánh giá phát âm, kiểm duyệt, tổng kết tuần, xóa dữ liệu, quản trị vận hành (gọn), lịch sử giao dịch + nhắc/hết hạn gói, quản lý thanh toán + doanh thu | B3.4b, B3.8–B3.11, B3.12b, B3.12c | F3.5, F3.8–F3.13 | FR-10, 11, 13, 14, 15 · TC-14, 16, 17, 22, 23, 24 | 🎯 **Demo Đợt 3** (29/11): đủ chức năng · 📦 `DOT3` |
| **S10** | 30/11–06/12 | GĐ4 | Kiểm thử nghiệm thu, bảo mật, hiệu năng, sao lưu | B4.1–B4.5 | F4.1–F4.4 | TC-01…24 | 📦 `GD4` · Biên bản test/đo |
| **S11** | 07/12–14/12 | GĐ5 | Triển khai, tài khoản demo, tài liệu, diễn tập; đóng băng mã từ 11/12 | B5.1, B5.2b, B5.3, B5.4 | F5.1–F5.4 | — | 🏁 **Bàn giao** (14/12) · 📦 `GD5` |

Ghi chú: "Đợt 2" = S5–S6; sprint S2 thuộc GĐ0.

**Ghi nhận lịch sử 29/09:** kế hoạch từng ghi BE xong GĐ0, B1.1–B1.2 và 42 test xanh, FE chưa khởi tạo. Đây không phải trạng thái hiện tại; không công nhận số pass khi thiếu artifact đối chiếu. Báo cáo hiện có ghi triển khai đến B1.12; kiểm tra mã và bằng chứng tương ứng trước khi đóng bước. Giữ lịch demo dự kiến.

---

## 2. Nhịp sprint (áp dụng cho mọi sprint)

| Ngày | BE | FE | Chung |
|---|---|---|---|
| Thứ Hai | Nhận bước B, đọc TK | Nhận bước F, mockup (`/ui-mockup`) nếu chưa có | Planning 30′: chốt phạm vi sprint |
| Thứ Tư | API xong + test xanh + Swagger + `/postman-sync` | Dựng màn hình bằng MSW theo hợp đồng | BE gửi hợp đồng API (mục "Sắp có" của báo cáo trước) |
| Thứ Sáu | Sửa lỗi tích hợp | Tắt MSW, nối API thật | Tích hợp + demo nội bộ 15′ |
| Chủ nhật | Cập nhật roadmap BE, luồng và báo cáo bàn giao đợt; chỉ tick khi đủ bằng chứng | Tick roadmap FE khi đủ tiêu chí | Retro ngắn; cuối giai đoạn chạy `/fe-report <PHASE>`; tìm báo cáo hiện có trước khi tạo mới |

**Quy ước thống nhất BE ↔ FE** (chi tiết: [bàn giao hiện có, mục 3](<../ban-giao-cho fe/SPRINT_1_BAO_CAO_BE_BAN_GIAO_CHO_FE.md>); đối chiếu mã trước khi dùng)
- `/api/v1`, JSON camelCase với **tên trường = tên field entity** (tiếng Việt không dấu: `tenHienThi`, `trangThai`, `muiGio`; không có trong entity thì chọn tên gần nhất: `password`, `token`), ID dạng string, thời gian ISO-8601 UTC, phân trang `{items, page, size, totalElements, totalPages}`.
- Lỗi `{code, message, fieldErrors, requestId}`; 401 → `/dang-nhap?next=`, 403 CSRF → lấy token rồi thử lại 1 lần, 404 cả với dữ liệu riêng của người khác.
- Cookie `SESSION` + CSRF `X-XSRF-TOKEN`; ghi kết quả học dùng `clientEventId`, nộp bài dùng `submitKey`, sao chép/commit dùng `Idempotency-Key`.
- Giới hạn validate FE (Zod) = giới hạn BE (Bean Validation) — lấy từ báo cáo FE của giai đoạn.
- Route FE tiếng Việt (mục 5); tên API tiếng Anh (TK §13.2).

**Definition of Done chung của một sprint**
- [ ] Mọi bước B của sprint: compile, test xanh, Swagger + Postman cập nhật.
- [ ] Mọi bước F của sprint: màn hình giống mockup, chạy với API thật, có trạng thái tải/rỗng/lỗi (TK §9.8), responsive 360px.
- [ ] Luồng chính của sprint chạy đầu-cuối trên `docker compose --profile app` + Next.js.
- [ ] Không còn lỗi chặn (blocker) mở; lỗi còn lại ghi vào backlog sprint sau.

---

## 3. Chi tiết từng sprint

### S1 · 28/09–04/10 · Chốt yêu cầu & nền tảng
| Loại | Việc | Kết quả kiểm được |
|---|---|---|
| Phân tích | Chốt phạm vi P0/P1, ma trận quyền (TK §3.2), bảng SRS (§7.2), danh mục màn hình (mục 5), câu hỏi mở §2.4 | Biên bản chốt với GVHD |
| BE | ✅ B0.1 project, B0.2 Docker Compose, B0.3 Flyway V1 + seed, B0.4 lỗi chung, B0.5 bảo mật nền | 14 test xanh |
| FE | F0.1 khởi tạo Next.js · F0.2 design system + UI kit · F0.3 `api-client` + TanStack Query + MSW | `GET /public/ping` gọi được qua `api-client` |

### S2 · 05/10–11/10 · Hợp đồng chung & mockup Đợt 1
| Loại | Việc | Kết quả kiểm được |
|---|---|---|
| Phân tích | Chốt mô hình dữ liệu (TK §12), API (§13), wireframe, dữ liệu mẫu, kế hoạch kiểm thử | ERD + danh sách API trong Swagger |
| BE | ✅ B0.6 OpenAPI, B0.7 Testcontainers, B0.8 S3 + Mail · ➕ làm sớm B1.1–B1.3 | 25 test xanh; báo cáo GD0 |
| FE | F0.4 layout + route guard · F0.5 trang công khai tĩnh · F0.6 mockup UI06–UI17 | Mockup Đợt 1 mở được, gọi API ping |

### S3 · 12/10–18/10 · Tài khoản & hồ sơ — FR-01, FR-02
| BE | API | FE | Màn hình |
|---|---|---|---|
| B1.1 Đăng ký & xác thực email | `POST /auth/register`, `/auth/verify-email`, `/auth/resend-verification` | F1.1 | UI06 `/dang-ky`, UI07 `/xac-thuc-email` |
| B1.2 Đăng nhập/đăng xuất/phiên | `POST /auth/login`, `/auth/logout`, `GET /me` | F1.2 | UI08 `/dang-nhap`, menu người dùng |
| B1.3 Quên/đặt lại/đổi mật khẩu | `POST /auth/forgot-password`, `/auth/reset-password`, `PUT /me/password` | F1.3 | UI09 `/quen-mat-khau`, UI10 `/dat-lai-mat-khau`, UI42 `/ca-nhan/bao-mat` |
| B1.4 Google | `GET /auth/google/start`, `/auth/google/callback` | F1.4 | Nút Google trên UI06/UI08 |
| B1.5 Hồ sơ & thiết lập | `PATCH /me`, `GET/PUT /me/learning-settings`, `GET/PUT /me/notification-settings` | F1.5 | UI11 `/bat-dau`, UI40 `/ca-nhan`, UI41 `/ca-nhan/hoc-tap`, UI43 `/ca-nhan/thong-bao` |
| B1.6 Tệp & ảnh đại diện | `POST /files/upload-requests`, `/files/{id}/complete`, `GET/DELETE /files/{id}`, `GET/PUT/DELETE /me/avatar` | F1.6 | Component tải tệp, ảnh đại diện trên UI40 |

**Xong khi:** TC-01 qua; đăng ký → mail Mailpit → xác thực → đăng nhập → onboarding → đổi ảnh đại diện chạy trên giao diện thật.

### S4 · 19/10–25/10 · Nội dung — FR-03, FR-04, FR-05
| BE | API | FE | Màn hình |
|---|---|---|---|
| B1.7 Chủ đề/nhãn/trình độ | `GET /public/topics`, CRUD `/admin/topics`, `/admin/tags`; `GET /public/tags` (thêm ở B1.9) | F1.12 | UI48 `/quan-tri/chu-de` |
| B1.8 Bộ thẻ cá nhân | `GET/POST /decks`, `GET/PATCH/DELETE /decks/{id}`, `PUT/DELETE /decks/{id}/favorite` | F1.8 | UI13 `/bo-the`, UI14 `/bo-the/tao`, `/bo-the/[id]/sua` |
| B1.9 Thẻ từ vựng | `GET/POST /decks/{id}/cards`, `PATCH/DELETE /cards/{id}`, `GET /decks/{id}/cards/{cardId}/files/{role}` | F1.9 | UI15 `/bo-the/[id]`, UI16 `/bo-the/[id]/the/tao`, `/the/[id]/sua` |
| B1.10 Thư viện công khai | `GET /library/decks`, `GET /library/decks/{id}` | F1.7 | UI02 `/thu-vien`, UI03 `/thu-vien/[id]` (link chia sẻ), gợi ý bộ khởi động ở UI11 |
| B1.11 Sao chép bộ | `POST /decks/{id}/copy` + `Idempotency-Key` | F1.10 | Nút "Sao chép" trên UI03 |
| B1.12 Excel | `POST /decks/{id}/imports/preview`, `POST /imports/{id}/commit`, `GET /decks/{id}/export` | F1.11 | UI17 `/bo-the/[id]/nhap-excel` |

Cập nhật13/10/2026: [bàn giao chung](../ban-giao-cho%20fe/SPRINT_1_BAO_CAO_BE_BAN_GIAO_CHO_FE.md) ghi B1.11/B1.12 và F1.10/F1.11 đã triển khai/kiểm chứng. Artifact được dẫn trong báo cáo hiện không có trong checkout; ghi nhận kết quả lịch sử, chưa xác minh lại. Giữ lịch sprint dự kiến và trạng thái B1.8/HTTP6; không coi hoàn thành Excel là hoàn thành các đợt học/AI sau.

**Xong khi:** TC-02, 03, 04 qua. **Demo Đợt 1:** Visitor xem thư viện → User sao chép bộ TOEIC → sửa thẻ, thêm ảnh → nhập Excel có dòng lỗi → xuất Excel.

### S5 · 26/10–01/11 · Học SRS — FR-06
| BE | API | FE | Màn hình |
|---|---|---|---|
| B2.1 Bộ tính SRS thuần | (unit test, không API) | — | — |
| B2.2 Kế hoạch hôm nay | `GET /learning/today` | F2.1 | UI12 `/hom-nay` (chọn 5/10/20 phút) |
| B2.3 Tạo phiên học | `POST /learning/sessions`, `GET /learning/sessions/{id}` | F2.2 | UI18 chọn chiều/thời gian |
| B2.4 Ghi kết quả ôn | `POST /learning/sessions/{id}/reviews` | F2.2 | UI19 `/hoc-phien?id=` (lật thẻ, phím tắt 1–4/Space, trạng thái "đã lưu / chưa đồng bộ") |
| B2.5 Kết thúc, lịch sử, tạm ngưng/đặt lại | `POST /learning/sessions/{id}/finish`, `GET /learning/history`, `GET /decks/{id}/progress`, `PUT /cards/{id}/progress/suspend`, `POST /cards/{id}/progress/reset` | F2.3 | UI20 tổng kết, UI21 `/bo-the/[id]/tien-do` |
| B2.6 Cứu lịch ôn | `cuuLichOn` + query `phut`, `giuTuMoi` trong `GET /learning/today`; `cheDo` (`THUONG`/`CUU_LICH`) ở `POST /learning/sessions` và `GET /learning/sessions/{id}` (migration V10) | F2.4 | UI22 khối "Cứu lịch ôn" trên UI12 |

**Phạm vi B2.1:** migration learning dùng số tiếp theo chưa sử dụng sau khi kiểm tra checkout; không sửa migration đã áp dụng. Calculator Java thuần nhận trạng thái cũ, QUEN/KHO/NHO/DE và `Instant now`, trả trạng thái mới bất biến theo TK §7.2; EF ban đầu 2.5, min 1.3, trần khoảng ôn 365 ngày. TC-06 kiểm chuỗi Nhớ 10 phút → 1 ngày → 6 ngày → 15 ngày; TC-07 kiểm học lại, EF và số lần quên. Kiểm thưởng lặp thuộc bước ghi kết quả/thưởng, không nằm trong calculator. Chốt cách làm tròn và xung đột giữa lịch địa phương §7.3 với đầu vào calculator trước code; đề xuất trong chat chưa phải quyết định đã áp dụng. Không đưa API, ownership, quota, thống kê hoặc luyện tập vào calculator. B2.1 đã hoàn tất (roadmap BE `[x]`, `SM2-VN-2` từ 03/11/2026).

**Bàn giao Đợt 2:** `ban-giao-cho fe/SPRINT_2_BAO_CAO_BE_BAN_GIAO_CHO_FE.md` (trạng thái BE, kiểm chứng, hợp đồng cho FE); không tạo `report/DOT2_BAO_CAO_FE.md` hoặc báo cáo BE song song.

**Xong khi:** TC-05…TC-10 qua; học một thẻ hai chiều cho hai lịch khác nhau; gửi trùng và hai tab không làm hỏng tiến độ. Âm thanh thẻ tạm dùng tệp đã tải lên (B1.6) hoặc Web Speech API của trình duyệt đến khi có B3.4.

### S6 · 02/11–08/11 · Luyện tập, sổ tay, thống kê, quản trị — FR-07, 08, 11, 13
| BE | API | FE | Màn hình |
|---|---|---|---|
| B2.7 Tạo bài luyện (✅ 31/10) | `POST /practice/sessions`, `GET /practice/sessions/{id}` (migration V11, 7 bảng), `GET /practice/sessions/{id}/questions/{cauHoiId}/audio` (âm câu nghe viết, thêm 06/11) | F2.5 | UI23 `/luyen-tap`, UI24 `/luyen-tap-lam-bai?id=` (8 dạng bài) |
| B2.8 Nộp & chấm | `POST /practice/sessions/{id}/submissions`, `GET /practice/history`, `POST /practice/mistakes/retry` | F2.5 | UI25 kết quả + giải thích `/luyen-tap-ket-qua`, UI26 `/luyen-tap-lich-su` |
| B2.9 Sổ tay & cặp nhầm | `GET /notebook`, `PUT/DELETE /notebook/{cardId}`, `GET /learning/confusing-pairs` | F2.6 | UI27 `/so-tay` |
| B2.10 Thống kê nền (BE xong 03/11/2026) | `GET /statistics/overview`, `GET /statistics/skills` | F2.7, F2.1 (khối 7 ngày) | UI35 `/thong-ke`, UI12 |
| B2.11 Quản trị nền | `GET /admin/users`, `PATCH /admin/users/{id}/status`, `PUT /admin/users/{id}/roles`, CRUD `/admin/decks`, thẻ mẫu `GET/POST /admin/decks/{id}/cards` + `PATCH/DELETE /admin/cards/{id}`, `GET /admin/audit-logs` | F2.8 | UI47 `/quan-tri/tai-khoan`, UI49 `/quan-tri/bo-mau`, UI53 `/quan-tri/nhat-ky` |
| B2.12 Bảng điều khiển người học | Mở rộng `GET /learning/today`: `phienDangDo`, `duBaoOn`, `daHocHomNay.thoiGian`; hoạt động 7 ngày đọc `GET /statistics/overview` | F2.1 (mở rộng) | UI12 `/hom-nay` (bảng điều khiển, TK §9.1) |

**Phạm vi B2.12 (đề xuất 28/10/2026, đã code 31/10/2026 phần `/learning/today`; khối 7 ngày có API từ B2.10 ngày 03/11/2026):** UI12 là bảng điều khiển duy nhất của người học; không tạo route hay endpoint `/dashboard` riêng. Thêm khối "Tiếp tục phiên đang dở", "Hoạt động 7 ngày", "Dự báo ôn 7 ngày tới"; phút đã học tính từ thời gian thật, cùng cách tính với UI35 (TK §7.3). Trang chủ sau đăng nhập và logo chuyển về `/hom-nay`. FE ghi bước F2.1 mở rộng vào roadmap FE. Chi tiết: roadmap BE B2.12.

**Xong khi:** TC-11, TC-17 qua; số phút/lượt hôm nay trên UI12 khớp UI35 (TC-09). **Demo Đợt 2:** bảng điều khiển hôm nay → ôn hai chiều → tổng kết → luyện nghe viết sai một từ → sổ tay → thống kê → Admin khóa tài khoản có nhật ký.

**Cắt phạm vi S7–S11 (áp 07/11/2026):** theo [KE_HOACH_CAT_DOT3.md](../docs/KE_HOACH_CAT_DOT3.md). Bảng S7–S9 dưới đây là lịch đã cắt. Mốc quyết định: 12/11 khóa AI · 16/11 Azure Speech · 22/11 tiến độ S8 · 29/11 dư thời gian cho mục Hoãn (web push + PWA → `POST /ai/exercise-drafts` → kế hoạch theo ngày thi TOEIC).

### S7 · 09/11–15/11 · AI tạo thẻ, âm thanh, nội dung mẫu — FR-09, FR-10
| BE | API | FE | Màn hình |
|---|---|---|---|
| — (tồn Đợt 2) | — | F2.2 | UI19 hàng đợi chưa đồng bộ khi mất mạng, nhánh 409 |
| B3.1 Tác vụ nền & hạn mức | (hạ tầng `tac_vu_nen`, `QuotaService`) | — | — |
| B3.2 Tạo thẻ bằng AI | `POST /ai/card-drafts` (202, + `tepId` X-01), `GET /ai/requests/{id}`, `POST /ai/card-drafts/{id}/commit` (+ `tenBoMoi` X-02) | F3.1 | UI29 `/ai-xuong-the` (trái đoạn văn + tải tệp Word/TXT, phải thẻ nháp sửa/xóa/nghe, "Lưu N thẻ đã chọn" vào bộ có sẵn hoặc bộ mới) |
| B3.4a TTS | `GET /cards/{id}/audio` | F3.5 (phần nghe) | Nút nghe trên UI19, bài nghe viết UI24 dùng audio thật |
| B5.2a Thư viện mẫu (R-01) | (seed 200–300 thẻ có IPA) | — | UI02, UI03 |

**Xong khi:** TC-12, TC-13 qua với `FakeAiClient`; tắt AI → học và bài cố định vẫn chạy; mọi bộ mẫu tạo được bài nghe viết.

### S8 · 16/11–22/11 · AI hỗ trợ, gợi ý, động lực, nhắc học, thanh toán — FR-08, FR-09, FR-12, FR-15
| BE | API | FE | Màn hình |
|---|---|---|---|
| B3.3 Tác vụ AI khác (gọn) | `POST /ai/context-explanations`, `/ai/sentence-feedback`, ~~`POST /ai/card-images` (X-04)~~ (bỏ 01/12/2026), `GET /ai/history`, `GET /me/service-quota` | F3.2, F3.3 | UI30, UI31 `/ai-viet-cau`, UI32 `/ai-lich-su`, nút "Gợi ý" tự điền trên UI16 (R-02), "Hoàn thiện với AI" trên thẻ nháp UI29 (X-03; X-04 "Sinh ảnh AI" bỏ 01/12/2026) |
| B3.5 Gợi ý có lý do | `GET /learning/recommendations` (+ `TIEN_BO`, R-04) | F3.4 | UI28 thẻ gợi ý trên UI12 và UI27 |
| B3.6 Điểm, chuỗi, huy hiệu, thử thách (gọn) | `GET /rewards/history`, `GET /badges`, `GET /challenges` | F3.6 | UI38 `/thanh-tich`, chuỗi ngày + ngày đóng băng trên UI12 (R-03) |
| B3.7 Thông báo & nhắc học (gọn) | `GET /notifications`, `PATCH /notifications/{id}` | F3.7 | UI39 chuông + `/thong-bao` |
| B3.12a Gói & thanh toán VNPay (bổ sung 07/11) | `GET /billing/plans`, `GET /me/subscription`, `POST /billing/checkouts`, `GET /billing/vnpay/ipn`, `GET /billing/vnpay/return`, `GET /billing/transactions/{maDon}` | F3.12 | UI55 `/thanh-toan-goi`, UI57 `/thanh-toan-ket-qua` |

**Xong khi:** TC-15, TC-21 qua; chạy lại job không cộng điểm/gửi mail trùng; AI lỗi vẫn lưu thẻ tay được; tài khoản chưa có gói bị 402 và được đưa tới UI55; thanh toán sandbox (hoặc `FakePaymentGateway`) kích hoạt gói đúng một lần, mở khóa ngay và hạn mức AI/ảnh đổi theo gói.

### S9 · 23/11–29/11 · Phát âm, kiểm duyệt, tổng kết, dữ liệu cá nhân, vận hành, giao dịch — FR-10, 11, 13, 14, 15
| BE | API | FE | Màn hình |
|---|---|---|---|
| B3.4b Đánh giá phát âm (gọn) | `POST /pronunciation/assessments`, `GET /pronunciation/assessments/{id}`, `GET /pronunciation/history`, `DELETE /pronunciation/recordings/{id}` | F3.5 | UI33 `/phat-am`, UI34 `/phat-am-lich-su` |
| B3.8 Báo cáo & kiểm duyệt (gọn) | `POST /reports`, `GET /admin/reports`, `POST /admin/reports/{id}/resolve` (giữ/ẩn) | F3.8 | UI45 hộp "Báo cáo" (bộ/thẻ/đầu ra AI), UI50 `/quan-tri/bao-cao` |
| B3.9 Tổng kết tuần (gọn) | `GET /statistics/weekly-summary` | F3.9 | UI37 `/tong-ket-tuan`, UI36 `/ban-do-lam-chu` (bảng bộ thẻ × kỹ năng) |
| B3.10 Xóa tài khoản (gọn) | `POST /me/deletion-requests` | F3.10 | UI44 `/ca-nhan/du-lieu` |
| B3.11 Quản trị vận hành (gọn mạnh) | `GET/PUT /admin/service-quotas`, `GET /admin/service-usage` | F3.11 | UI51 `/quan-tri/dich-vu` |
| B3.12b Lịch sử giao dịch, nhắc/hết hạn gói, áp quyền lợi | `GET /billing/transactions`, `GET /billing/transactions/{maDon}/receipt`; job nhắc 7 ngày + hết hạn | F3.12 | UI56 `/thanh-toan-lich-su`, banner hết hạn trong `AppShell`, UI44 thông báo |
| B3.14 Giới hạn sao chép & duyệt công khai bản sao (21/11) | `POST /decks/{id}/copy` (409/422 mới), `POST /decks/{id}/publish-requests`, `DELETE /publish-requests/{id}`, `GET /me/publish-requests`, `POST /publish-requests/{id}/decision`, `GET /admin/publish-requests`, `POST /admin/publish-requests/{id}/decision` | F3.14 | UI14, UI03, UI60 `/yeu-cau-cong-khai`, UI61 `/quan-tri/duyet-cong-khai` |
| B3.17 Lịch hoạt động năm (21/11) | `GET /statistics/activity` | F3.17 | UI40 `/ca-nhan` |
| B3.18 Hồ sơ công khai tác giả (21/11) | `GET /library/authors/{id}` (thêm ảnh, ngày tham gia, huy hiệu) | F3.18 | UI40 `/ca-nhan`, `/tac-gia/{id}` |
| B3.19 Cập nhật thời gian thực SSE (22/11) | `GET /events/stream`, `GET /admin/dashboard/queue` | F3.19 | chuông, gói, thanh toán, AI, menu quản trị |
| B3.20 Realtime giai đoạn 2 (22/11) | (dùng lại `GET /events/stream`) | F3.20 | báo cáo, duyệt công khai, sổ trực ban, phiên học |
| B3.19–B3.20, bổ sung hộp thư quản trị (10/12) | `GET /admin/events/stream`, `GET /admin/notifications`, `PATCH /admin/notifications/{id}` | F3.19–F3.20 | chuông riêng, hộp thư, Không làm phiền |
| B3.26 Giới hạn gói Free: AI giải thích câu sai, hạn mức luyện tập, thống kê nâng cao (27/11) | `POST /practice/sessions/{id}/questions/{questionId}/ai-explanation`; hạn mức `LUYEN_TAP` ở `POST /practice/sessions`; cờ `thongKeNangCao` ở `GET /statistics/overview`, `/statistics/skills` | F3.26 | UI23 `/luyen-tap`, UI25 `/luyen-tap-ket-qua`, UI35 `/thong-ke`, UI59 |
| B3.28 Điều chỉnh gói để tăng chuyển đổi: tách hạn mức AI, dạng bài nâng cao, dùng thử theo thói quen, HSSV 50% (30/11) | `AI_TAO_THE`/`AI_GIAI_THICH`/`AI_SUA_CAU` ở `GET /me/service-quota`; 422 `BAI_NANG_CAO` ở `POST /practice/sessions`; 422 `CHUA_DU_DIEU_KIEN_DUNG_THU` ở `POST /me/subscription/trial`; `GET /me/subscription` thêm `duocDungThu` | F3.28 | UI12 `/hom-nay`, UI23 `/luyen-tap`, UI25, UI55, UI59 |
| B3.29 Lý do trả tiền ngoài số lượt: ôn riêng từ hồ sơ lỗi, sửa câu nhớ lỗi, mục tiêu thi, phát âm từng âm, hội thoại AI (30/11) | `GET /practice/personal-review`, `POST /practice/personal-review/plan`, `nguon HO_SO_LOI`; `GET/PUT/DELETE /me/exam-goal`; `GET /pronunciation/phonemes`, `/phonemes/drill`; `/ai/conversations`; 422 `CA_NHAN_HOA`/`PHAT_AM_CHUYEN_SAU`/`HOI_THOAI_AI` | F3.29 | `/on-tap-ca-nhan`, `/muc-tieu-thi`, `/phat-am-am-vi`, `/hoi-thoai-ai`, `/ai-viet-cau` |
| B3.30 Hỏi Mực tự do (30/11) | `POST /ai/muc-questions` → `GET /ai/requests/{id}` (`ketQua {traLoi, viDu, tuLienQuan}`), hạn mức `AI_GIAI_THICH` |  |  |
| B3.12c Quản lý thanh toán & doanh thu (góp ý GVHD 10/11) | `GET /admin/payments`, `GET /admin/payments/{maDon}`, `GET /admin/subscriptions`, `GET/PUT /admin/plans`, `GET /admin/revenue`, demo `PATCH /admin/subscriptions/{id}/expiry`, `POST /admin/subscriptions/expiry-check` | F3.13 | UI58 `/quan-tri/doanh-thu`, UI59 `/quan-tri/thanh-toan` |

**Xong khi:** TC-14, TC-16, TC-17, TC-21…TC-24 qua; micro bị từ chối có thông báo đúng. **Demo Đợt 3 (28–29/11):** chạy đủ 10 bước TK §20.2 + bước 9b (bắt buộc mua gói qua VNPay sandbox) + 9c (sửa hạn, nhắc hết hạn, khóa, doanh thu) trên dữ liệu minh họa.

### S10 · 30/11–06/12 · Kiểm thử & ổn định — TC-01…24
| BE | FE | Kết quả |
|---|---|---|
| B4.1 Test tự động cho mỗi TC + bảng truy vết FR ↔ API ↔ TC | F4.1 E2E Playwright cho luồng demo (TK §20.2 bước 1–4, 8) | Bảng truy vết đủ 15 FR / 24 TC |
| B4.2 Rà soát bảo mật (`/security-review`) | F4.2 Responsive 360px, bàn phím, focus, tương phản, `prefers-reduced-motion` (TC-18) | Không lỗi mức cao |
| B4.3 Hiệu năng 50 User (TC-20) | F4.3 Mạng chậm/API lỗi: không mất kết quả đã lưu, nút thử lại (TC-18) | Báo cáo p95, tỷ lệ lỗi |
| B4.4 Sao lưu & khôi phục (TC-19) | F4.4 Lighthouse, kích thước bundle, không lộ khóa trong bundle | Biên bản khôi phục |
| B4.5 Log & giám sát | — | Log JSON có `requestId` |

### S11 · 07/12–14/12 · Triển khai & bàn giao
| BE | FE | Kết quả |
|---|---|---|
| B5.1 Compose production + Nginx cùng domain + HTTPS | F5.1 Build production Next.js sau Nginx `/` và `/api` | Một lệnh chạy toàn hệ thống |
| B5.2b Tài khoản demo (1 Admin, 3 User có lịch sử; thư viện 200–300 thẻ đã làm ở B5.2a, S7) | F5.2 Kiểm tra mọi màn hình với dữ liệu demo | Tài khoản demo trong `README.md` |
| B5.3 `openapi.json`, hướng dẫn cài đặt/vận hành | F5.3 Hướng dẫn sử dụng có ảnh chụp màn hình | `huong-dan/` đầy đủ |
| B5.4 Diễn tập demo | F5.4 Diễn tập demo, slide | Video/biên bản demo 8–10 phút |

---

## 4. Ma trận truy vết FR → Sprint

| FR | Nội dung | Mức | BE | FE | Sprint | TC |
|---|---|---|---|---|---|---|
| FR-01 | Tài khoản | P0 | B1.1–B1.4 | F1.1–F1.4 | S3 | TC-01 |
| FR-02 | Hồ sơ/kế hoạch | P0 | B1.5, B2.2 | F1.5, F2.1 | S3, S5 | TC-09 |
| FR-03 | Bộ/thẻ | P0 | B1.6–B1.9 | F1.6, F1.8, F1.9, F1.12 | S3, S4 | TC-02 |
| FR-04 | Thư viện/chia sẻ | P0 | B1.10, B1.11 | F1.7, F1.10 | S4 | TC-03 |
| FR-05 | Excel | P0 | B1.12 | F1.11 | S4 | TC-04 |
| FR-06 | SRS/phiên học | P0 | B2.1–B2.6, B2.12 | F2.1–F2.4 | S5, S6 | TC-05…10 |
| FR-07 | Bài cố định | P0 | B2.7, B2.8 | F2.5 | S6 | TC-11 |
| FR-08 | Từ khó/gợi ý | P1 | B2.9, B3.5 | F2.6, F3.4 | S6, S8 | — |
| FR-09 | AI | P1 | B3.1–B3.3, B3.30 | F3.1–F3.3 | S7, S8 | TC-12, 13, 36 |
| FR-10 | Phát âm | P1 | B3.4a, B3.4b | F3.5 | S7, S9 | TC-14 |
| FR-11 | Thống kê | P0/P1 | B2.10, B2.12, B3.9 | F2.7, F2.1, F3.9 | S6, S9 | TC-09 |
| FR-12 | Thưởng/nhắc | P1 | B3.6, B3.7 | F3.6, F3.7 | S8 | TC-15 |
| FR-13 | Quản trị | P0/P1 | B1.7, B2.11, B3.8, B3.11 | F1.12, F2.8, F3.8, F3.11 | S4, S6, S9 | TC-17 |
| FR-14 | Dữ liệu cá nhân | P1 | B3.10 | F3.10 | S9 | TC-16 |
| FR-15 | Gói dịch vụ FREE/PRO/PREMIUM, thanh toán VNPAY và doanh thu | P1 | B3.12a, B3.12b, B3.12c, B3.26, B3.28, B3.29 | F3.12, F3.13, F3.26, F3.28, F3.29 | S8, S9, S10 | TC-21…24, TC-27, TC-29, TC-31…35 |
| — | Phi chức năng | — | B4.1–B4.5 | F4.1–F4.4 | S10 | TC-18…20 |

---

## 5. Danh mục màn hình (UI ID ↔ route ↔ sprint)

| UI | Màn hình | Route | Quyền | Sprint |
|---|---|---|---|---|
| UI01 | Trang chủ giới thiệu | `/` | G | S2 |
| UI02 | Thư viện | `/thu-vien` | G | S4 |
| UI03 | Chi tiết bộ công khai (link chia sẻ) | `/thu-vien/[id]` | G | S4 |
| UI04 | Hướng dẫn & FAQ | `/huong-dan` | G | S2 |
| UI05 | Chính sách & điều khoản | `/chinh-sach` (`/dieu-khoan` chưa có) | G | S2 |
| UI06 | Đăng ký | `/dang-ky` | G | S3 |
| UI07 | Xác thực email | `/xac-thuc-email` | G | S3 |
| UI08 | Đăng nhập (+ Google) | `/dang-nhap` | G | S3 |
| UI09 | Quên mật khẩu | `/quen-mat-khau` | G | S3 |
| UI10 | Đặt lại mật khẩu | `/dat-lai-mat-khau` | G | S3 |
| UI11 | Khởi đầu (mục tiêu, trình độ, chủ đề, thời gian, bộ khởi động) | `/bat-dau` | L | S3–S4 |
| UI12 | Hôm nay học gì? — bảng điều khiển (TK §9.1; trang chủ sau đăng nhập) | `/hom-nay` | L | S5, S6 (B2.12) |
| UI13 | Bộ của tôi & yêu thích | `/bo-the` | L | S4 |
| UI14 | Tạo/sửa bộ | `/bo-the/tao` (sửa: `/bo-the/tao?id=`) | O | S4 |
| UI15 | Chi tiết bộ + danh sách thẻ | `/bo-the/[id]` | O | S4 |
| UI16 | Biên tập thẻ (tệp, nhãn, cảnh báo trùng) | `/bo-the/[id]/the-tao` (sửa thẻ: hộp thoại `CardEditDialog`) | O | S4 |
| UI17 | Nhập/xuất Excel | `/bo-the/[id]/nhap-excel` | O | S4 |
| UI18 | Chọn phiên học | `/hoc` | L | S5 |
| UI19 | Màn học flashcard | `/hoc-phien?id=` | O | S5 |
| UI20 | Tổng kết phiên | `/hoc-tong-ket` | O | S5 |
| UI21 | Tiến độ & lịch sử ôn | `/bo-the/[id]/tien-do` | O | S5 |
| UI22 | Cứu lịch ôn | khối trên `/hom-nay` | L | S5 |
| UI23 | Chọn dạng bài luyện | `/luyen-tap` | L | S6 |
| UI24 | Làm bài | `/luyen-tap-lam-bai` | O | S6 |
| UI25 | Kết quả, đáp án, giải thích | `/luyen-tap-ket-qua` | O | S6 |
| UI26 | Lịch sử bài luyện | `/luyen-tap-lich-su` | L | S6 |
| UI27 | Sổ tay từ khó & cặp nhầm | `/so-tay` | L | S6 |
| UI28 | Gợi ý có lý do | khối trên `/hom-nay`, `/so-tay`; trang riêng `/goi-y` | L | S8 |
| UI29 | Xưởng thẻ AI (+ tải tệp, lưu bộ mới, hoàn thiện từng thẻ: X-01…X-06, trừ X-04 đã bỏ) | `/ai-xuong-the` | L | S7 (X-03, X-04: S8) |
| UI30 | Giải thích theo ngữ cảnh (+ tự điền thẻ trên UI16, R-02) | ngăn bên trên UI15/UI19 | L | S8 |
| UI31 | Viết câu "dùng thử" | `/ai-viet-cau` | L | S8 |
| UI32 | Lịch sử AI & hạn mức | `/ai-lich-su` | L | S8 |
| UI33 | Góc phát âm | `/phat-am` | L | S9 |
| UI34 | Lịch sử phát âm | `/phat-am-lich-su` | L | S9 |
| UI35 | Thống kê tổng quan & kỹ năng | `/thong-ke` | L | S6 |
| UI36 | Bản đồ làm chủ | `/ban-do-lam-chu` | L | S9 |
| UI37 | Tổng kết tuần | `/tong-ket-tuan` | L | S9 |
| UI38 | Thành tích (điểm, huy hiệu, thử thách) | `/thanh-tich` | L | S8 |
| UI39 | Thông báo | chuông + `/thong-bao` | L | S8 |
| UI40 | Hồ sơ & ảnh đại diện | `/ca-nhan` | L | S3 |
| UI41 | Thiết lập học | `/ca-nhan/hoc-tap` | L | S3 |
| UI42 | Bảo mật (đổi mật khẩu) | `/ca-nhan/bao-mat` | L | S3 |
| UI43 | Thông báo & giờ nhắc | `/ca-nhan/thong-bao` | L | S3 |
| UI44 | Dữ liệu & xóa tài khoản | `/ca-nhan/du-lieu` | L | S9 |
| UI45 | Báo cáo nội dung (hộp thoại) | trên UI03/UI15/UI29 | L | S9 |
| UI46 | Quản trị — bảng điều khiển (khôi phục 21/11/2026, B3.15) | `/quan-tri` | A | S9 |
| UI47 | Quản trị — tài khoản & vai trò | `/quan-tri/tai-khoan` | A | S6 |
| UI48 | Quản trị — chủ đề & nhãn | `/quan-tri/chu-de` | A | S4 |
| UI49 | Quản trị — bộ/thẻ mẫu | `/quan-tri/bo-mau` | A | S6 |
| UI50 | Quản trị — hàng đợi báo cáo | `/quan-tri/bao-cao` | A | S9 |
| UI51 | Quản trị — hạn mức & sử dụng dịch vụ | `/quan-tri/dich-vu` | A | S9 |
| UI52 | Quản trị — thông báo hệ thống | `/quan-tri/thong-bao` | A | Khôi phục gọn 20/11/2026 (B3.13) |
| UI53 | Quản trị — nhật ký (tab "Tác vụ nền": **Cắt**) | `/quan-tri/nhat-ky` | A | S6 |
| UI54 | Quản trị — huy hiệu & thử thách | `/quan-tri/dong-luc` | A | **Cắt** |
| UI55 | Gói dịch vụ & thanh toán (bổ sung 07/11/2026) | `/thanh-toan-goi` | L | S8 |
| UI56 | Lịch sử thanh toán & biên nhận | `/thanh-toan-lich-su` | L | S9 |
| UI57 | Kết quả thanh toán (VNPay chuyển về) | `/thanh-toan-ket-qua?maDon=` | L | S8 |
| UI58 | Quản trị — thống kê doanh thu tháng/quý/năm (góp ý GVHD 10/11/2026) | `/quan-tri/doanh-thu` | A | S9 |
| UI59 | Quản trị — quản lý thanh toán: giao dịch, gói người dùng, cấu hình gói, công cụ demo sửa hạn (góp ý GVHD 10/11/2026) | `/quan-tri/thanh-toan` | A | S9 |
| UI60 | Yêu cầu công khai bản sao gửi tới tác giả (B3.14, 21/11/2026) | `/yeu-cau-cong-khai` | U | S9 |
| UI61 | Quản trị — duyệt công khai bản sao bộ mẫu (B3.14, 21/11/2026) | `/quan-tri/duyet-cong-khai` | A | S9 |
| UI62 | Phiếu hỗ trợ của tôi (B3.25, đưa vào TK 27/11/2026) | `/phieu-ho-tro` | L | S9 |
| UI63 | Quản trị — tiếp nhận hỗ trợ (B3.25, đưa vào TK 27/11/2026) | `/quan-tri/tiep-nhan-ho-tro` | A | S9 |

Quyền: G khách · L đã đăng nhập · O chủ sở hữu · A Admin.

---

## 5b. Phân công đề xuất (TK §18.2 — điều chỉnh theo nhóm thật)

| Vai trò | Sprint trọng tâm | Phụ trách |
|---|---|---|
| Nhóm trưởng / BE chính | S1–S4, S10–S11 | Kiến trúc, tài khoản/phân quyền, tích hợp, triển khai (B0, B1.1–B1.6, B5) |
| TV2 — FE nội dung | S2–S4 | Design system, thư viện, bộ/thẻ, Excel, tệp, responsive (F0, F1) |
| TV3 — SRS | S5 | B2.1–B2.6 + F2.1–F2.4, kiểm thử công thức |
| TV4 — Luyện tập & thống kê | S6, S8–S9 | B2.7–B2.10, B3.6, B3.9 + F2.5–F2.7, F3.6, F3.9 |
| TV5 — AI & dịch vụ | S7–S9 | B3.1–B3.5, B3.7, B3.10 + F3.1–F3.5, F3.7 |
| Thanh toán (bổ sung 07/11/2026, sửa 10/11/2026) | S8–S9 | B3.12a, B3.12b, B3.12c: BE chính; F3.12, F3.13: người làm UI55/UI56 (nhánh `NGUYEN_DINH_NHAT_QUAN_FE`) |

Mỗi PR có một người review khác module. Kiểm thử và tài liệu là việc chung.

---

## 6. Điểm đã thống nhất thêm (bổ sung cho đủ TK)

| Thiếu trong kế hoạch cũ | Bổ sung | Bước |
|---|---|---|
| Admin quản lý huy hiệu & thử thách (TK §4.2) | **Cắt 07/11/2026** (KE_HOACH_CAT_DOT3): huy hiệu/thử thách cố định bằng migration | B3.6, F3.6 |
| Admin theo dõi yêu cầu xóa dữ liệu (TK §4.2) | **Cắt 07/11/2026** (KE_HOACH_CAT_DOT3): theo dõi qua nhật ký thao tác | B3.10, F3.10 |
| Bộ khởi động sau onboarding (TK §6.1 bước 5) | `GET /library/decks` lọc theo mục tiêu/trình độ của User | B1.10, F1.7 |
| Chia sẻ liên kết bộ (TK §4.1) | Link công khai `/thu-vien/[id]`, nút "Sao chép liên kết" | B1.10, F1.7 |
| Trang giới thiệu/hướng dẫn/chính sách (TK §4.3) | Trang tĩnh FE | F0.5 |
| Nghe từ/câu trước khi có TTS | Âm thanh tải lên (B1.6) hoặc Web Speech API; thay bằng `GET /cards/{id}/audio` ở S7 (B3.4a) | F2.2 → F3.5 |
| Bảng điều khiển đủ khối TK §10 (TK §9.1), **đề xuất** 28/10/2026 | UI12 `/hom-nay` là bảng điều khiển, không route mới; mở rộng `GET /learning/today` (`phienDangDo`, `duBaoOn`, `daHocHomNay.thoiGian`); hoạt động 7 ngày từ `GET /statistics/overview`; trang chủ sau đăng nhập về `/hom-nay` | B2.12, F2.1 |

## 7. Việc cần chốt với GVHD (TK §2.4) — hạn cuối S2

- [ ] "Sửa câu tiếng Việt": giữ thiết kế viết câu tiếng Anh, AI giải thích tiếng Việt?
- [ ] Bảng SRS §7.2 và trần 365 ngày.
- [ ] Nhà cung cấp AI và phát âm (OpenAI / Azure Speech), ngân sách, hạn mức mặc định. AI văn bản: **DeepSeek `deepseek-flash`** (chốt 01/12/2026, thay OpenAI chốt 13/11/2026; TTS chuyển Azure Speech 01/12/2026; B3.2; chưa có khóa thì dùng `FakeAiClient` nhãn "Mô phỏng"); hạn mức mặc định theo gói ở `han_muc_dich_vu` (B3.1); còn Azure Speech (mốc 16/11) và ngân sách.
- [ ] Chính sách xóa dữ liệu: thời hạn xử lý, dữ liệu đã chia sẻ.
- [ ] Trần điểm/ngày (đề xuất 100) và điều kiện chuỗi ngày (≥ 5 lượt hợp lệ).

## 8. Rủi ro theo sprint

| Sprint | Rủi ro | Phòng ngừa |
|---|---|---|
| S5 | SRS sai hoặc ghi trùng — lõi của đề tài | B2.1 làm và test đầu tiên bằng `Instant` cố định truyền vào calculator; service dùng `Clock` cố định khi test. B2.4 test đồng thời trước khi FE nối |
| S7 | Chưa có khóa AI / chi phí | `FakeAiClient` từ đầu S7; FE dựng bằng Fake, nối thật cuối sprint |
| S8 | API phát âm thiếu chỉ số | Chỉ số nullable; FE hiện "Chưa có dữ liệu"; dữ liệu giả gắn nhãn "Mô phỏng" |
| S6 | B2.12 phụ thuộc B2.5, B2.8, B2.10; bảng điều khiển và thống kê lệch số | Làm B2.12 sau B2.10; dùng chung hàm thời gian học; khối chưa có API thì ẩn, không hiện số minh họa |
| S9 | Dồn nhiều màn quản trị | Dùng chung bảng dữ liệu + bộ lọc admin từ S6 |
| S10 | Không kịp sửa lỗi | Đóng băng tính năng từ 30/11; chỉ sửa lỗi |
