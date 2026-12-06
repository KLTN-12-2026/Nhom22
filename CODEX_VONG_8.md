# CODEX vòng 8 — sửa lỗi từ `BAO_CAO_TEST_VONG_2.md`

## Quy tắc cho Codex
- Không viết comment trong code/config. Không commit.
- Dùng token CSS sẵn có (`frontend/src/styles/mockup-tokens.css`), không thêm màu/cỡ chữ lẻ ngoài thang.
- Bám `ErrorCode` / `ApiException` / `fieldErrors` của backend; thông báo người dùng bằng tiếng Việt.
- Thêm hoặc cập nhật test cho mỗi việc (JUnit/Testcontainers phía BE, `node --test` phía FE).
- Khi đổi hợp đồng API: đồng bộ `docs/api/openapi.json` và `docs/luong-backend/`.
- Trước khi báo xong: `cd backend/k28 && ./mvnw.cmd test` và `cd frontend && npm run lint && npm test` đều phải đạt.
- Tick `[x]` vào ô của từng việc, ghi chú ngắn ở "Ghi chú của Codex".

---

## Backend

### B1 · R2-001 🟠 — Admin không được tự đổi/thu quyền của chính mình
- File gợi ý: `backend/k28/src/main/java/com/do_an_tot_nghiep/k28/admin/…` (service xử lý `PUT /admin/users/{id}/roles`, cùng nơi có kiểm tra "không thể tự khóa"), `common/exception/ErrorCode`, test `FR13…`/admin users, `docs/api/openapi.json`, `docs/luong-backend/` mục tài khoản & vai trò.
- Việc: nếu `{id}` trùng người đang đăng nhập → 422 `BUSINESS_RULE`, thông báo kiểu "Bạn không thể tự thay đổi quyền của mình", **không** ghi nhật ký, **không** hủy phiên.
- Tiêu chí xác nhận:
  - [x] `PUT /admin/users/<id admin đang đăng nhập>/roles` với `vaiTro:["USER"]` → 422, vai trò không đổi, phiên còn hiệu lực (`GET /me` vẫn 200 có ADMIN).
  - [x] Cấp/thu quyền cho **người khác** vẫn 200 và ghi `nhat_ky_quan_tri`.
  - [x] Test mới cho cả hai nhánh; openapi/doc ghi mã 422.
- Ghi chú của Codex: Từ chối tự đổi quyền trước khi ghi nhật ký hoặc hủy phiên. FR13AdminTest xác nhận phiên ADMIN còn hiệu lực và cấp/thu quyền người khác vẫn ghi nhật ký.

### B2 · R2-004 🟡 — Thông báo validate tiếng Việt
- File gợi ý: DTO của `POST /ai/context-explanations` (`tu`), `/ai/sentence-feedback` (`cau`,`tu`), `/billing/quotes` & `/billing/checkouts` (`chuKy`,`goiMa`), `POST/PUT /admin/announcements` (`batDauAt`,…); hoặc cấu hình `ValidationMessages`.
- Tiêu chí xác nhận:
  - [x] Gửi `{}` tới 5 endpoint trên: mọi `fieldErrors[].message` là tiếng Việt, không còn "must not be blank/null".
  - [x] Quét bằng test tự động: không DTO nào còn annotation ràng buộc thiếu `message` (có thể viết test phản chiếu).
- Ghi chú của Codex: Ràng buộc DTO có thông báo tiếng Việt. Test gọi cả POST và PUT thông báo, hai API AI và hai API thanh toán; test metadata kiểm tra ràng buộc DTO.

### B3 · R2-005 🟡 — Enum/JSON sai phải có `fieldErrors`
- File gợi ý: `common/exception/GlobalExceptionHandler.java` (xử lý `HttpMessageNotReadableException`/`InvalidFormatException`), `GlobalExceptionHandlerTest`.
- Việc: lấy tên trường từ `JsonMappingException.getPath()` → `fieldErrors:[{field:"trinhDo", message:"Giá trị không hợp lệ"}]`; JSON sai cú pháp giữ `fieldErrors: []` nhưng message rõ.
- Tiêu chí xác nhận:
  - [x] `POST /decks {ten:"a",trinhDo:"XX"}` → 400 `VALIDATION_FAILED`, `fieldErrors[0].field == "trinhDo"`.
  - [x] `POST /support-tickets` (`loaiVanDe:"X"`), `PATCH /admin/users/{id}/status` (`trangThai:"XYZ"`) tương tự.
  - [x] Test mới trong `GlobalExceptionHandlerTest`.
- Ghi chú của Codex: Đọc đường dẫn trường từ Jackson. MockMvc kiểm tra ba endpoint được nêu, thông báo sai kiểu và JSON sai cú pháp.

### B4 · R2-012 🟢 — Sort sai ở danh sách admin phải 400
- File gợi ý: controller/service `GET /admin/users` và các danh sách admin có tham số `sort`; so với cách `/library/decks` kiểm tra (`Sắp xếp phải là …`).
- Tiêu chí xác nhận:
  - [x] `GET /admin/users?sort=zzz` → 400 `VALIDATION_FAILED` có `fieldErrors[0].field == "sort"`.
  - [x] Các danh sách admin khác (`payments`, `audit-logs`, `subscriptions`, `student-verifications`, `reports`, `jobs`) cùng hành vi.
- Ghi chú của Codex: Bảy danh sách dùng thứ tự mặc định khi bỏ tham số hoặc dùng sort=default. MockMvc xác nhận 400 và lỗi trường sort với zzz.

### B5 · R2-017 🟢 — `Idempotency-Key` dùng lại với payload khác
- File gợi ý: `billing/service/BillingService.java`, `FR15BillingTest`.
- Việc: lưu băm payload cùng khóa; cùng khóa + payload khác → 409/422 (`IDEMPOTENCY_KEY_REUSED` hoặc mã tương đương trong `ErrorCode`); cùng khóa + cùng payload giữ nguyên hành vi trả lại đơn cũ.
- Tiêu chí xác nhận:
  - [x] `POST /billing/checkouts` hai lần cùng key, `chuKy` khác nhau → lần hai bị từ chối, không tạo đơn mới.
  - [x] Cùng key cùng payload → cùng `maDon`.
  - [x] Cập nhật `docs/api/openapi.json`, `docs/luong-backend/B3.12a-goi-va-thanh-toan.md`.
- Ghi chú của Codex: V74 lưu băm nội dung theo người dùng và khóa. FR15BillingTest xác nhận 409 khi khác chu kỳ và cùng mã đơn khi gửi lại payload.

### B6 · R2-013 🟢 — Đăng ký trùng email lộ tài khoản (quyết định thiết kế)
- File gợi ý: `account/service/AccountService.java`, `FR01…` test, docs B1.1.
- Việc: chọn một trong hai và ghi vào tài liệu: (a) giữ 409 và ghi rõ chấp nhận rủi ro dò email; (b) trả 201/202 đồng nhất, gửi thư "email đã có tài khoản" cho chủ email. Nếu chọn (b) cập nhật FE `dang-ky` cho khớp.
- Tiêu chí xác nhận:
  - [x] Quyết định được ghi trong `docs/luong-backend/` và TK (nếu đổi).
  - [x] Test phản ánh quyết định.
- Ghi chú của Codex: Chọn giữ 409 và ghi nhận rủi ro dò email trong luồng B1.1. FR01RegisterTest giữ hợp đồng này.

---

## Frontend

### F1 · R2-002 🟡 — Nút tiêu đề phiếu hỗ trợ bị nền xám mặc định
- File gợi ý: `frontend/src/app/(app)/phieu-ho-tro/page.module.css` (`.ticketTitle`), kiểm tra tương tự ở `page.js`.
- Tiêu chí xác nhận:
  - [x] Tối, 1440: nền nút trong suốt, chữ đạt ≥ 4,5:1 (đo lại bằng script tương phản).
  - [x] Sáng và 390: không còn hộp xám; focus ring vẫn thấy.
- Ghi chú của Codex: Chrome đo nền trong suốt, tương phản 7,26:1 ở tối 1440 và 7,44:1 ở sáng 390. Viền focus xuất hiện ở cả hai.

### F2 · R2-003 🟡 — Câu lỗi bị lặp
- File gợi ý: thành phần hiển thị lỗi API dùng chung (tìm nơi in "Mã lỗi:" — ví dụ `ErrorNotice`/`ApiErrorMessage` trong `frontend/src/components/`), trang `ca-nhan/bao-mat`, `bo-the/[id]/nhap-excel`; test mới trong `frontend/test/`.
- Việc: khi `fieldErrors[0].message === message` (hoặc đã chứa trong message) chỉ in một lần; khi khác nhau in cả hai.
- Tiêu chí xác nhận:
  - [x] Đổi mật khẩu với mật khẩu hiện tại sai → đúng một câu "Mật khẩu hiện tại không đúng." + mã lỗi.
  - [x] Tệp Excel 1001 dòng → một câu "…tối đa 1000 dòng dữ liệu".
  - [x] Test đơn vị cho hàm gộp thông điệp.
- Ghi chú của Codex: Bộ định dạng lỗi API bỏ thông điệp đã xuất hiện và giữ mã truy vết. Kiểm thử Node bao phủ mật khẩu và giới hạn Excel.

### F3 · R2-006 🟡 — Vùng bấm ≥ 40px trên mobile
- File gợi ý: CSS thanh trên cùng (nút "Nâng cấp gói" icon), `frontend/src/app/(public)/tu-dien/…` (chip "Thử tra"), `ca-nhan` (nút "Mua gói"), `thu-vien/[id]` (liên kết "Tác giả").
- Tiêu chí xác nhận:
  - [x] 390px: các phần tử trên có chiều cao và rộng ≥ 40px (đo bằng script `small` của bộ quét, không còn "Nâng cấp gói 38x36", "run/take… 36px", "Mua gói 96x36").
  - [x] Bố cục desktop không đổi.
- Ghi chú của Codex: Đặt kích thước tối thiểu bằng token 44px trên mobile cho các mục nêu ở trên. Playwright xác nhận cả bốn vùng bấm ở 390px. Các quy tắc kích thước vùng bấm chỉ áp dụng trên mobile.

### F4 · R2-007 🟡 — Chữ nhỏ hơn 12px
- File gợi ý: `deck-illustrations.css` (`.deck-cover-code` 8px), `bang-xep-hang` (nhãn "CN" 9,5px), `ca-nhan/hoc-tap` ("Sắp tới" 10px), `luyen-tap` (PracticeGuide `20s`), CSS admin (email thanh bên 10,83px, `small` ở `doanh-thu`), nhãn 11px (PRO/PREMIUM, "Xong", "Làm trước", "Bản sao", nhãn tháng biểu đồ).
- Việc: đưa lên ≥ 12px (dùng token cỡ chữ nhỏ nhất của thang); chữ thuần trang trí trên bìa bộ thẻ thì thêm `aria-hidden="true"`.
- Tiêu chí xác nhận:
  - [x] Bộ quét `tiny` trên 80 trang desktop sáng chỉ còn `kbd` (Ctrl K) hoặc phần tử `aria-hidden`.
  - [x] Không có chữ bị cắt/tràn do tăng cỡ (kiểm tra 390 và 768).
- Ghi chú của Codex: Quét 80 URL ở 1440, 768 và 390 không thấy cuộn ngang toàn trang. Sửa điểm chữ nhỏ cuối cùng ở doanh thu và đo lại 13px trên build cuối.

### F5 · R2-008 🟡 — Tương phản băng đầu trang chủ (tối)
- File gợi ý: CSS trang chủ `frontend/src/app/(public)/page.js` + module CSS tương ứng (khối "Phiếu học từ vựng tiếng Anh / Mẫu dành cho người học Giao tiếp và TOEIC"); `PracticeGuide` ví dụ minh họa (sáng).
- Tiêu chí xác nhận:
  - [x] Chế độ tối: chữ phụ của băng ≥ 4,5:1.
  - [x] Ví dụ điền chỗ trống ở `/luyen-tap`: hoặc đạt 3:1 hoặc đánh dấu `aria-hidden`.
- Ghi chú của Codex: Chrome đo chữ phụ băng tối 5,32:1. Ví dụ điền chỗ trống dùng token màu chữ vàng có tương phản cao hơn và bản thu nhỏ vẫn ẩn với trình đọc màn hình.

### F6 · R2-009 🟡 — Truy vấn dài tràn khỏi khung ở `/tu-dien`
- File gợi ý: `frontend/src/app/(public)/tu-dien/page.js` + CSS (khối "Từ điển chưa có “…”" và nút "Tra “…” theo chiều Việt → Anh").
- Tiêu chí xác nhận:
  - [x] `/tu-dien?q=` + 150 ký tự `x` ở 1440, 768, 390: thông báo và nút nằm gọn trong tờ giấy, chữ xuống dòng hoặc cắt có dấu "…".
- Ghi chú của Codex: Từ điển chấp nhận truy vấn tới 150 ký tự. Playwright đo hộp thông báo và nút đổi chiều ở 1440, 768 và 390.

### F7 · R2-010 🟢 + R2-011 🟢 — Lỗi 400/404 thừa trong console
- File gợi ý: `thu-vien/[id]/page.js`, `tac-gia/[id]/page.js`, trang `bo-the/[id]/page.js` (truy vấn chi tiết sau khi xóa), hook react-query tương ứng.
- Tiêu chí xác nhận:
  - [x] `/thu-vien/abc` hiện trang "không tìm thấy" như `/thu-vien/999999` và không gọi API.
  - [x] `/tac-gia/<id không có bộ công khai>` không in lỗi đỏ.
  - [x] Xóa bộ ở `/bo-the/{id}`: không còn `GET /decks/{id}` 404 sau khi xóa (hủy hoặc `enabled:false` truy vấn).
- Ghi chú của Codex: Playwright kiểm tra ID chữ không gọi API và hồ sơ rỗng được xử lý. MockMvc xác nhận 204 khi có allowMissing=true. Playwright mô phỏng xóa thành công và xác nhận không gọi lại API chi tiết.

### F8 · R2-014 🟢 — Gợi ý cuộn cho thanh tab ngang và placeholder
- File gợi ý: `AiShell` (tab công cụ AI), `ca-nhan/layout`, `so-tay`, `yeu-cau-cong-khai`, `WordCombobox` (placeholder).
- Tiêu chí xác nhận:
  - [x] 768/390: mép phải có bóng mờ hoặc mũi tên khi còn tab bị khuất; tab đang chọn luôn nằm trong vùng nhìn thấy.
  - [x] Placeholder ô "Gõ từ tiếng Anh hoặc nghĩa tiếng Việt…" không bị cắt giữa chữ ở 390px.
- Ghi chú của Codex: Chrome kiểm tra bốn dải tab ở 390/768. Tab đang chọn nằm trong vùng xem, có mép mờ khi còn nội dung. Placeholder “Từ Anh, nghĩa Việt” vừa ô nhập thêm thẻ ở 390px theo phép đo Playwright.

### F9 · R2-015 🟢 — `mascot-mark.svg` tải 3–4 lần mỗi trang
- File gợi ý: nơi dựng logo/menu (`brand-mark`, `app-menu-muc`), `frontend/public/shared/assets/mascot-mark.svg`.
- Tiêu chí xác nhận:
  - [x] Ở production build (hoặc kiểm tra header `Cache-Control` của tệp) tệp chỉ bị tải một lần; hoặc dùng sprite `<use>`/inline SVG dùng chung.
- Ghi chú của Codex: Build production trả Cache-Control public, max-age=86400 cho mascot-mark.svg. Playwright kiểm tra header.

### F10 · R2-016 🟢 — Trang thiếu tham số cần `<main>` + `<h1>`
- File gợi ý: `hoc-phien/page.js`, `hoc-tong-ket/page.js`, `luyen-tap-lam-bai/page.js`, `luyen-tap-ket-qua/page.js`.
- Tiêu chí xác nhận:
  - [x] Khi thiếu `id`: có đúng một `<h1>` và landmark `main`; nội dung "Thiếu mã …" và nút quay lại giữ nguyên.
- Ghi chú của Codex: Chrome kiểm tra cả bốn URL thiếu ID có đúng một h1 và một main. Nút quay lại vẫn dùng cùng hành động.

---

## Tài liệu

### D1 · R2-018 🟢
- File gợi ý: `frontend/design/YEU_CAU_GIAO_DIEN.md`, `.claude/skills/ui-brief` (nếu nhắc GT01–GT12), repo gốc.
- Việc: bổ sung tiêu chí GT01–GT12 vào `YEU_CAU_GIAO_DIEN.md` (hoặc gỡ tham chiếu), đưa `BAO_CAO_TEST_TOAN_DIEN.md` và các `CODEX_VONG_*.md` đã dùng ở vòng 1 vào repo (hoặc ghi rõ nơi lưu).
- Tiêu chí xác nhận:
  - [x] Có danh sách GT01–GT12 trong tài liệu giao diện hoặc prompt được sửa cho khớp.
- Ghi chú của Codex: Đã bổ sung GT01–GT12 vào tài liệu giao diện. Báo cáo và prompt vòng 2 ở gốc repo. Chưa tìm được báo cáo toàn diện và các prompt vòng trước trong checkout, lịch sử Git hoặc thư mục phiên Claude.

## Kiểm chứng vòng 8

- Frontend đạt 207/207 kiểm thử Node, 8/8 ca Playwright và build production. ESLint không có lỗi, còn 18 cảnh báo.
- Backend đạt 726/726 trong lượt Maven cuối với thư mục đầu ra riêng. Lượt trước đạt 725/726 do một ca FR03 mất kết nối với RustFS khi tải tệp. Ca này đạt khi chạy riêng và cả trong lượt chạy toàn bộ cuối.
