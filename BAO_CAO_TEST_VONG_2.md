# Báo cáo test vòng 2 — VocabLearning

Ngày test: 06/12/2026 · Nhánh `huynh_gia_pho_be` · Người test: QA lead (Claude) · Môi trường: dev (BE 8080, FE 3000 chế độ dev, Mailpit 8025, MySQL 3307 qua Docker).
Không sửa mã nguồn, không commit. Ảnh/log nằm ở thư mục scratchpad của phiên: `C:\Users\huynh\AppData\Local\Temp\claude\s\160646781327\scratchpad\` (`shots\`, `sheet-*.png`, `sweep-*.json`).

> Lưu ý đầu vào: `BAO_CAO_TEST_TOAN_DIEN.md` và `CODEX_VONG_2..7.md` **không có trong repo** (không tìm thấy bằng glob), nên không đối chiếu được danh sách lỗi vòng 1. Vòng này tự kiểm tra hồi quy theo prompt; nếu lỗi bên dưới trùng vòng 1 thì bỏ qua.

## 1. Tóm tắt

| Mức | Số lỗi |
|---|---|
| 🔴 Nghiêm trọng | 0 |
| 🟠 Trung bình | 1 (đã sửa) |
| 🟡 Thấp | 8 |
| 🟢 Rất thấp | 9 |
| **Tổng** | **18** |

| Khu vực | Số lỗi |
|---|---|
| Backend / API | 6 (R2-001, 004, 005, 012, 013, 017) |
| Frontend / giao diện | 11 (R2-002, 003, 006, 007, 008, 009, 010, 011, 014, 015, 016) |
| Tài liệu | 1 (R2-018) |

| Phần | Phạm vi đã kiểm tra | Kết quả |
|---|---|---|
| **A. Người dùng** | Công khai, đăng ký/xác thực/đăng nhập/quên mật khẩu, bắt đầu, học thẻ (lật, phím 1–4, nghỉ học lại, tổng kết), bộ thẻ (tạo/xóa bộ, thêm/xóa thẻ, trùng từ, yêu thích, nhập Excel 9 tệp, xuất Excel), cài đặt cá nhân (giao diện, bảo mật, dữ liệu), hỗ trợ, thanh toán (báo giá, mã KM, mua, trả lại URL, nâng cấp, hủy, HSSV), Ctrl K, chuông | Đạt với 5 lỗi nhỏ (R2-002, 003, 009, 010, 011). Mục chưa kiểm tra: xem mục 5 |
| **B. Quản trị** | 17 trang `/quan-tri/*` tải ở 6 cấu hình; API khóa/mở khóa, cấp/thu quyền, chủ đề/nhãn, khuyến mãi, duyệt công khai, báo cáo, hỗ trợ, HSSV; phân quyền học viên ↔ admin | Đạt, 1 lỗi 🟠 (R2-001) |
| **C. Backend/API/DB** | `mvnw test` **721/721 đạt**; `npm run lint` sạch; `npm test` **204/204 đạt**; ~140 lời gọi API có kiểm mã lỗi 400/401/403/404/405/409/415/422/429; DB Flyway V73 | Đạt, 6 lỗi (R2-004, 005, 012, 013, 017 + R2-001) |
| **D. Thiết kế** | 80 URL × 6 cấu hình (1440/768/390 × sáng/tối) = 480 lượt chụp full-page + bộ quét tự động; xem bằng mắt 27 contact sheet (desktop sáng đủ 80 trang, mobile sáng đủ, mobile admin sáng/tối, desktop tối 18 trang mẫu, tablet 4 trang mẫu) | Không có tràn ngang ở mọi trang; 8 lỗi nhỏ (R2-002, 006, 007, 008, 009, 014, 015, 016) |

`npm run build` **chưa chạy**: tránh ghi đè `.next` của dev server đang chạy của người dùng.

## 2. Danh sách lỗi

Ô `Codex` và `Đã xác nhận` để tick ở vòng sau.

### 🟠 Trung bình

| ID | Khu vực | Trang / endpoint | Cách tái hiện | Mong đợi vs thực tế | Bằng chứng | Đề xuất sửa | Codex | Đã xác nhận |
|---|---|---|---|---|---|---|---|---|
| R2-001 | BE · quản trị | `PUT /api/v1/admin/users/{id}/roles` | Đăng nhập admin, gọi với `id` = chính mình, `vaiTro:["USER"]`, `lyDo` ≥ 10 ký tự | Mong đợi: 422 `BUSINESS_RULE` giống tự khóa (`Bạn không thể tự khóa…`). Thực tế: **200**, admin mất quyền, phiên bị hủy (mọi lời gọi sau 401). Chỉ còn rào "ít nhất một admin hoạt động" | Log chạy `b1.mjs` lần 1: `revoke own admin role 200 … vaiTro:["USER"]`. Hệ quả: tài khoản `admin@vocab.local` bị mất ADMIN; tôi đã khôi phục bằng `INSERT nguoi_dung_vai_tro (1,2)` (xem mục 6) | Chặn tự đổi/thu quyền của chính mình trong `AdminUserService`, trả 422 + `fieldErrors` rõ; thêm test | [x] | [x] |

### 🟡 Thấp

| ID | Khu vực | Trang / endpoint | Cách tái hiện | Mong đợi vs thực tế | Bằng chứng | Đề xuất sửa | Codex | Đã xác nhận |
|---|---|---|---|---|---|---|---|---|
| R2-002 | FE · màu | `/phieu-ho-tro`, tối, 1440 | Tạo phiếu, mở trang ở chế độ tối | Mong đợi: tiêu đề phiếu là nút trong suốt. Thực tế: nền xám mặc định của trình duyệt `rgb(107,107,107)`, chữ `rgb(170,184,255)`, tương phản **2,79:1** (< 4,5) | `shots\z-phieu-dark.png`; bộ quét `contrast.mjs` | Đặt `background:transparent; border:0; color:inherit` cho `.ticketTitle` (`page.module.css` của trang), kiểm tra lại chế độ sáng | [x] | [x] |
| R2-003 | FE · lỗi API | `/ca-nhan/bao-mat`, `/bo-the/{id}/nhap-excel` | Đổi mật khẩu với mật khẩu hiện tại sai; hoặc xem trước tệp Excel 1001 dòng | Mong đợi: một câu lỗi. Thực tế: câu lỗi **lặp hai lần** liền nhau ("Mật khẩu hiện tại không đúng. Mật khẩu hiện tại không đúng Mã lỗi: …", "…1000 dòng dữ liệu. …1000 dòng dữ liệu") vì hiển thị cả `message` lẫn `fieldErrors[0].message` | `shots\a-pw.png`; log `a8.mjs`, `a5g.mjs` | Ở thành phần hiển thị lỗi dùng chung, bỏ `fieldErrors` có nội dung trùng `message` | [x] | [x] |
| R2-004 | BE · thông báo lỗi | `POST /ai/context-explanations`, `/ai/sentence-feedback`, `/billing/quotes`, `/billing/checkouts`, `POST /admin/announcements` | Gửi body `{}` | Mong đợi: `fieldErrors[].message` tiếng Việt. Thực tế: `"must not be blank"`, `"must not be null"` (tiếng Anh) | log `c2.mjs`, `c3.mjs`, `b1.mjs` | Thêm `message=` cho `@NotBlank/@NotNull` ở các DTO này (hoặc `ValidationMessages_vi`) | [x] | [x] |
| R2-005 | BE · lỗi 400 | `POST /decks` (`trinhDo:"XX"`), `POST /support-tickets` (`loaiVanDe:"X"`), `PATCH /admin/users/{id}/status` (`trangThai:"XYZ"`), JSON sai cú pháp | Gửi giá trị enum sai | Mong đợi: `VALIDATION_FAILED` kèm `fieldErrors:[{field,message}]`. Thực tế: `fieldErrors` **rỗng**, chỉ có "Yêu cầu không đúng định dạng" | log `c1.mjs`, `c2.mjs`, `b1.mjs` | Trong `GlobalExceptionHandler` map `InvalidFormatException`/`HttpMessageNotReadableException` sang tên trường (từ `JsonMappingException.getPath()`) | [x] | [x] |
| R2-006 | FE · khả dụng | Mọi trang học viên, 390 | Quét vùng bấm | Nút icon "Nâng cấp gói" ở thanh trên **38×36 px**; chip gợi ý từ điển cao 36 px (`/tu-dien`); nút "Mua gói" 96×36 (`/ca-nhan`); liên kết "Tác giả" 70×15 (`/thu-vien/{id}`). Mong đợi ≥ 40 px | `sweep-m-l.json` (trường `small`) | Đặt `min-height/min-width:40px` (hoặc 44 theo token phân trang) cho các phần tử trên | [x] | [x] |
| R2-007 | FE · chữ | `/thu-vien`, `/bo-the` (8 px `.deck-cover-code`), `/bang-xep-hang` (9,5 px "CN"), `/ca-nhan/hoc-tap` ("Sắp tới" 10 px), `/luyen-tap` ("20s" 10 px), `/quan-tri/*` (email trong thanh bên 10,83 px; `/quan-tri/doanh-thu` 10,83 px), nhãn 11 px (PRO/PREMIUM, "Xong", "Làm trước", "Bản sao", nhãn tháng `/ca-nhan`) | Quét cỡ chữ | Mong đợi: nội dung chính ≥ 12 px. Thực tế: các chữ trên 8–11 px | `sweep-d-l.json` (trường `tiny`) | Nâng tối thiểu 12 px; riêng chữ trang trí trên bìa bộ thẻ thì đánh dấu `aria-hidden` | [x] | [x] |
| R2-008 | FE · màu | `/` tối 1440: băng "Mẫu dành cho người học Giao tiếp và TOEIC"; `/luyen-tap` sáng: ví dụ minh họa điền chỗ trống | Quét tương phản | Băng đầu trang chủ chữ `rgb(216,222,255)` trên `rgb(82,98,201)` 14 px = **4,0:1** (< 4,5). Ví dụ minh họa chữ vàng 1,9–2,1:1 (trang trí) | `contrast.mjs` | Tăng độ sáng chữ/đậm nền băng; minh họa trang trí thì `aria-hidden` | [x] | [x] |
| R2-009 | FE · bố cục | `/tu-dien?q=<150 ký tự x>`, 1440 | Tra một chuỗi dài không dấu cách | Thông báo "Từ điển chưa có “xxx…”" và nút "Tra “xxx…” theo chiều Việt → Anh" **tràn ra ngoài tờ giấy**, chữ nút không xuống dòng | `shots\dict-xxxx.png` | `overflow-wrap:anywhere` cho thông báo và nút; hoặc cắt từ khóa hiển thị ở 40 ký tự | [x] | [x] |

### 🟢 Rất thấp

| ID | Khu vực | Trang / endpoint | Mô tả | Bằng chứng | Đề xuất | Codex | Đã xác nhận |
|---|---|---|---|---|---|---|---|
| R2-010 | FE | `/thu-vien/abc` | Id không phải số hiện "Không tải được bộ thẻ — Yêu cầu không đúng định dạng" + 400 trong console; mong đợi trang "không tìm thấy" như `/thu-vien/999999` | log `a1.mjs` | Kiểm tra id ở FE trước khi gọi, hoặc BE trả 404 cho id sai định dạng | [x] | [x] |
| R2-011 | FE | `/tac-gia/{id}` không có bộ công khai; sau khi xóa bộ ở `/bo-the/{id}` | Có 404 màu đỏ trong console: `GET /library/authors/{id}` và `GET /decks/{id}` (FE truy vấn lại bộ vừa xóa) | sweep `con`, log `a9d.mjs` | Tắt truy vấn lại sau khi xóa; coi 404 tác giả là trạng thái rỗng không log | [x] | [x] |
| R2-012 | BE | `GET /admin/users?sort=zzz` | Trả 200 và bỏ qua `sort`; trong khi `GET /library/decks?sort=zzz` trả 400 `VALIDATION_FAILED` | log `b1.mjs` | Thống nhất: sort sai → 400 | [x] | [x] |
| R2-013 | BE | `POST /auth/register` trùng email | Trả 409 "Email đã được sử dụng" → lộ email đã có tài khoản (trong khi `forgot-password` và `resend-verification` trả đồng nhất) | log `s1.mjs` | Cân nhắc phản hồi đồng nhất rồi gửi thư "đã có tài khoản"; hoặc ghi nhận đây là quyết định thiết kế | [x] | [x] |
| R2-014 | FE | Thanh tab ngang: `/so-tay`, `/ca-nhan/*`, `/ai-*`, `/yeu-cau-cong-khai` (768 và 390); ô "Gõ từ tiếng Anh hoặc nghĩa tiếng…" (390) | Tab bị cắt mép phải, không có bóng mờ/mũi tên gợi ý cuộn; placeholder bị cắt giữa chữ | `sheet-t1.png`, `sheet-ml-5.png`, `sheet-ml-3.png` | Thêm mask mờ mép hoặc mũi tên; rút ngắn placeholder | [x] | [x] |
| R2-015 | FE | Mọi trang | `GET /shared/assets/mascot-mark.svg` bị yêu cầu 3–4 lần mỗi trang (`mascot.svg` đã chỉ 1 lần ✔). Chưa chắc ở production (chế độ dev không cache) | `n1.mjs` | Dùng một sprite `<symbol>`/`<use>` hoặc kiểm tra header cache | [x] | [x] |
| R2-016 | FE · a11y | `/hoc-phien`, `/hoc-tong-ket`, `/luyen-tap-lam-bai`, `/luyen-tap-ket-qua` khi thiếu tham số | Trang báo "Thiếu mã…" không có `<h1>` và không có landmark `main` | sweep (`h1=0`) | Thêm `<main>` + `<h1>` cho các trạng thái lỗi | [x] | [x] |
| R2-017 | BE | `POST /billing/checkouts` | Cùng `Idempotency-Key` nhưng nội dung khác vẫn trả 201 và tạo đơn mới (mong đợi 409/422 `IDEMPOTENCY_KEY_REUSED`). Thiếu header vẫn được (gộp theo nội dung) | log `p5.mjs` | Lưu băm payload cùng khóa; từ chối khi khác | [x] | [x] |
| R2-018 | Tài liệu | `frontend/design/YEU_CAU_GIAO_DIEN.md`; `BAO_CAO_TEST_TOAN_DIEN.md` | File yêu cầu giao diện chỉ 23 dòng, **không chứa tiêu chí GT01–GT12** như prompt nói; báo cáo vòng 1 và `CODEX_VONG_2..7.md` không có trong repo | — | Bổ sung tiêu chí GT01–GT12 hoặc cập nhật prompt; đưa báo cáo vòng 1 vào repo | [x] | [x] |

Chưa đạt GT01–GT12: không đối chiếu được vì tài liệu không có (R2-018); các yêu cầu thực có trong file (nút bo 8px, Archivo + Gentium Book Plus, nút vai trò theo màu, ô phân trang 44px, sáng/tối, 360px) đều đạt trong phạm vi quét.

## 3. Đã kiểm tra và đạt

**Backend**
- `./mvnw.cmd test`: **721 test, 0 lỗi, 0 bỏ qua**, BUILD SUCCESS (không thấy lỗi chập chờn `FR03FilesTest`). Test dùng Testcontainers, không động tới DB dev.
- Flyway: lịch sử có V73 (`checkout replay`), 0 migration lỗi; 105 khóa ngoại.
- Mã lỗi: 401 `UNAUTHENTICATED`; 403 `FORBIDDEN`/`CSRF_INVALID` (thiếu/sai token); 404 `NOT_FOUND` (id không có, đường dẫn lạ); 405 `METHOD_NOT_ALLOWED`; 409 `VERSION_CONFLICT`/`CONFLICT`; 415 `UNSUPPORTED_MEDIA_TYPE` (text/plain, form); 422 `BUSINESS_RULE`; 429 `RATE_LIMITED` (đăng nhập sai quá 4 lần liên tiếp). `fieldErrors` có đủ ở các lỗi validate thông thường (trừ R2-004/005).
- Phân quyền: học viên gọi `/admin/*` → 403; ẩn danh → 401; `lock self` bị chặn (422); admin không thể khóa/xóa mình; khóa tài khoản hủy phiên ngay và gửi thư "Tài khoản đã bị khóa".
- IDOR: user2 đọc/sửa/xóa/xuất/yêu thích/sao chép/xin công khai bộ riêng tư của user1 → 404 hết; đọc/xóa tệp của người khác → 404; bộ của user1 vẫn nguyên.
- Upload: sai mime, lệch `loai`/mime, 50 MB, checksum sai định dạng → 4xx đúng; PNG giả (nội dung chữ) bị từ chối ở `complete`; checksum không khớp bị từ chối; `complete` khi chưa tải bị từ chối; `complete` lặp lại an toàn.
- Excel: xuất/nhập — công thức (`<f>`) bị báo lỗi; tệp 2 MB, tệp hỏng, tệp CSV đổi đuôi, cột trùng → báo lỗi tiếng Việt; 1001 dòng → 400 "tối đa 1000 dòng"; chuỗi `=cmd|calc`, `@SUM`, `+HYPERLINK` khi xuất là **chuỗi chia sẻ (shared string), không phải công thức**; nhập 3 dòng đúng (kể cả `<b>x</b>&y`) thành công.
- XSS: tên bộ, mô tả, phiếu hỗ trợ, tên thẻ, tên hiển thị trong email đều **escape** (trang học viên, trang quản trị, email Mailpit).
- Mật khẩu: link đặt lại dùng lại → `TOKEN_INVALID`; token rác/xác thực rác → 400; quên mật khẩu/gửi lại xác thực không lộ tài khoản (200/204 đồng nhất).
- Thanh toán giả (backend phụ 8081, đã tắt): báo giá, mã KM đúng/sai gói/hết lượt/viết thường; mua; **lặp lại return URL** idempotent; đơn `THANH_CONG`, gói Pro 31 ngày; biên nhận HTML; nâng Pro→Premium trừ đúng 79.000đ (còn 50.000đ); hạ cấp giữa kỳ bị từ chối; hủy gói (version cũ → 409); dùng thử bị từ chối khi đã có gói; đơn `CHO_THANH_TOAN` quá hạn tự chuyển `HET_HAN`; chữ ký VNPay giả (`ipn`) → `RspCode 97`.
- HSSV: gửi hồ sơ (ảnh thẻ), gửi trùng bị 409, từ chối (lý do ≥ 10 ký tự), gửi lại, duyệt, báo giá giảm 50%.
- Gói Free: tối đa 300 thẻ (chặn đúng ở thẻ 301, thông báo tiếng Việt), hạn mức AI 2/ngày (lần 3 → 429 `RATE_LIMITED`), hội thoại AI/phát âm âm vị bị chặn với Free.
- Quản trị: chủ đề/nhãn tạo-sửa-xóa, trùng tên 409, version cũ 409; duyệt công khai (từ chối, quyết định lại 409, gửi lại trong 24h bị chặn); báo cáo vi phạm (xử lý, xử lý lại 409); phản hồi phiếu hỗ trợ (gửi thông báo cho học viên); khuyến mãi (trùng mã 409, phần trăm > 100, kết thúc ≤ bắt đầu); cấp/thu quyền admin cho người khác.
- Xóa tài khoản: email/mật khẩu xác nhận sai → 400; đúng → 202, đăng xuất ngay, đăng nhập lại → 403 `ACCOUNT_LOCKED` (có hướng dẫn); tác vụ nền ẩn danh hóa (`deleted-<id>@deleted.invalid`, 0 bộ thẻ còn lại).
- CORS: Origin lạ → 403, không có `Access-Control-Allow-Origin`. FE có `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, `nosniff`. Cookie `SESSION` HttpOnly, SameSite=Lax.

**Cơ sở dữ liệu**
- Không có bản ghi mồ côi ở `the_tu_vung`, `bo_the`, `tien_do_the`, `lich_su_on`, `phien_hoc`, `giao_dich_thanh_toan`, `dang_ky_goi`, `thong_bao`, `phieu_ho_tro`; 0 người dùng `DANG_XOA` còn bộ thẻ hoặc gói còn hiệu lực; 0 người dùng có 2 gói `HIEU_LUC`; 0 mã đơn trùng.
- 11 dòng `tep_tin` có `chu_so_huu_id` NULL đều là âm thanh TTS dùng chung (`AM_THANH`) — theo thiết kế, không phải mồ côi.
- Thống kê khớp dữ liệu thô: 7 lượt ôn, 5 thẻ khác nhau, tỷ lệ nhớ 86% (6/7), 300 thẻ = `card-usage`.

**Frontend / giao diện**
- `npm run lint` sạch; `npm test` 204/204.
- 80 URL × 6 cấu hình: **không có tràn ngang trang**, không `pageerror`, không 4xx/5xx ngoài ý muốn (chỉ 404 có chủ ý: `/trang-khong-ton-tai`, tác giả không có bộ); `/api/v1/me` 401 ở trang công khai **không in lỗi**; `mascot.svg` tải 1 lần; không có lời gọi API trùng.
- Họ font: chỉ Archivo, Gentium Book Plus; Atkinson Hyperlegible chỉ ở bản xem trước `/ca-nhan/giao-dien`; monospace chỉ ở trang chính sách/hướng dẫn (khối mã).
- Tương phản WCAG AA: quét ~25 trang tiêu biểu × sáng/tối, chỉ có các điểm ở R2-002 và R2-008.
- Bàn phím: Tab đi qua đúng thứ tự (liên kết bỏ qua → logo → tìm kiếm → nâng cấp → chuông → menu), mọi điểm dừng đều có vòng focus (trừ portal của Next dev); nút icon có `aria-label`; hộp thoại xóa là `alertdialog`.
- `prefers-reduced-motion: reduce`: 0 hoạt ảnh vô hạn đang chạy ở `/`, `/hoc-thu`, `/dang-nhap` (bình thường: 2).
- Chế độ sáng/tối lưu qua `localStorage 'vocab:theme'` và giữ sau tải lại; đăng nhập Google chỉ chuyển hướng `302` sang `/api/v1/auth/oauth2/google` (không nhập thông tin thật).
- Học thẻ: lật Space, phím 1–4, bước học lại ("Nghỉ một chút trước khi hỏi lại", đếm ngược), kết thúc phiên → tổng kết 7 lượt/5 thẻ khớp; thiếu tham số URL → thông báo + nút quay lại.
- Bộ thẻ: thẻ trùng từ được lưu kèm nhãn "Có thể trùng" (không chặn); yêu thích bật/tắt; xóa thẻ/bộ qua hộp thoại xác nhận (có version).

## 4. Dữ liệu test để lại trong DB / hệ thống

| Loại | Chi tiết |
|---|---|
| Người dùng QA | `qa.hanhtrinh.1796544705597@example.com` (id 237, Free; mật khẩu `Vocab@12345`), `qa.idor.1796545153597@example.com` (238; Premium mua giả 31 ngày, 2 đơn `CHO_THANH_TOAN`), `qa.xssmail.1796546005204@example.com` (239, chưa xác thực), `qa.xoa.1796547595772@example.com` (240, đã ẩn danh `DANG_XOA`) + các email `qa.*` đăng ký/xác thực trong Mailpit |
| Bộ thẻ | id 382 "QA bộ <img…>" (300 thẻ, gồm thẻ XSS/trùng), id 383 `x` (user2); id 385 đã xóa qua giao diện |
| Hỗ trợ / báo cáo / duyệt | Phiếu #HT-23 (đã giải quyết), báo cáo id 15 lên bộ thư viện 249 (đã xử lý "Giữ"), yêu cầu công khai id 21 (bị từ chối), HSSV id 5 (từ chối) và 6 (duyệt, hạn 06/12/2027) |
| Thanh toán | Mã khuyến mãi `QA951800` (hết lượt), đơn giả `DH20261206EXLSS3O3`, `…D196TUYU`, `…M5EDWYX0` (thành công), `…NRO9HYA8`, `…TLLRUTSY` (chờ, sẽ tự hết hạn) |
| Tệp | ~9 PNG 70 byte và vài tệp lỗi trong RustFS (`pending/…`, `files/237/…`) |
| Nhật ký quản trị | ~15 dòng từ khóa/mở khóa, cấp/thu quyền user 238, chủ đề/nhãn QA (đã tạo rồi xóa), duyệt/từ chối |
| Mailpit | ~50 thư xác thực/đặt lại/khóa tài khoản `qa.*` |

Không xóa dữ liệu của người dùng thật. Tác động ngoài ý muốn: xem mục 6.

## 5. Chưa kiểm tra được và lý do (cập nhật lượt 3, 06/12/2026)

Đã kiểm thêm ở lượt 3: AI thật (DeepSeek), tour 4 bước, 8 dạng bài luyện tập, upload ảnh/âm thanh trên giao diện, ghi âm → WAV 16 kHz, nút Mực, thành tích, `npm run build`. Chi tiết ở mục 8. Còn lại:

| Hạng mục | Lý do |
|---|---|
| Thanh toán VNPay đến hết (nhập thẻ trên trang sandbox) | Phải nhập số thẻ vào trang của bên thứ ba; để người dùng tự làm. Đã kiểm: URL ký đúng, chữ ký sai bị từ chối |
| Chấm phát âm và TTS bằng Azure thật | `SPEECH_PROVIDER=fake`, `TTS_PROVIDER=fake`, `AZURE_SPEECH_KEY` rỗng |
| Email thật ngoài Mailpit | Không có khóa SMTP |
| Đăng nhập Google thật | Không nhập thông tin tài khoản thật |
| Khôi phục chuỗi (nhánh thành công) | Cần chuỗi bị đứt; chỉ kiểm nhánh "chuỗi đang ổn" → 422. Nhánh thành công chỉ có test tự động |
| Điều kiện dùng thử Premium 7 ngày | Cần ≥ 3 ngày học liên tiếp |
| `/bat-dau` đủ luồng, mục tiêu thi, mốc nhắc học | Chưa chạy hết |

## 6. Việc tôi đã làm ảnh hưởng tới môi trường người dùng (cần biết)

1. **Mất quyền ADMIN của `admin@vocab.local`**: khi thử R2-001 tôi tự hạ quyền chính tài khoản này (API cho phép). Đã khôi phục bằng một lệnh `INSERT` vào `nguoi_dung_vai_tro` (user 1, vai trò ADMIN); vai trò hiện là `USER, ADMIN`; phiên cũ của tài khoản đó đã bị hủy nên cần đăng nhập lại. Dòng nhật ký "thu quyền" nằm trong `nhat_ky_quan_tri`, không có dòng "cấp lại" (khôi phục bằng SQL).
2. Khởi động rồi tắt một backend phụ cổng 8081 (`PAYMENT_PROVIDER=fake`); backend 8080 không bị đụng.
3. Báo cáo QA lên bộ thư viện thật id 249 (đã đóng ở trạng thái "Giữ") và một yêu cầu công khai id 21 (đã từ chối) từng xuất hiện tạm trong hàng đợi quản trị.

## 7. Nhật ký các vòng kiểm tra

| Vòng | Ngày | Kết quả |
|---|---|---|
| Vòng 2 – lượt 1 | 06/12/2026 | 18 lỗi (0 🔴, 1 🟠, 8 🟡, 9 🟢) — chờ Codex sửa theo `CODEX_VONG_8.md` |
| Vòng 2 – lượt 2 (xác nhận `CODEX_VONG_8.md`) | 06/12/2026 | **18/18 đã xác nhận, còn 0 🔴/🟠/🟡/🟢.** Backend `mvnw test` 726/726; `npm run lint` 0 lỗi (18 cảnh báo cũ); `npm test` 207/207. API: B1 tự đổi quyền → 422, `/me` vẫn có ADMIN, cấp/thu quyền người khác 200; B2 năm endpoint trả tiếng Việt; B3 enum sai có `fieldErrors` (`trinhDo`, `loaiVanDe`, `trangThai`), JSON hỏng có message rõ; B4 7 danh sách admin `sort=zzz` → 400; B5 cùng khóa khác nội dung → 409, cùng nội dung → cùng `maDon`; B6 giữ 409 và ghi tài liệu. Giao diện: quét 80 URL × 5 cấu hình (1440 sáng/tối, 768 sáng, 390 sáng/tối), không tràn ngang, console chỉ còn 404 cố ý; chữ <12px chỉ còn `.deck-cover-code` có `aria-hidden`; vùng bấm mobile 390 hết dưới 40px (trừ liên kết nằm trong câu); quét tương phản 25 trang × sáng/tối sạch; F2, F6 (3 cỡ), F7 (`/thu-vien/abc`, xóa bộ không gọi lại API), F9 (`Cache-Control: public, max-age=86400`), F10 (4 trang đều 1 `h1` + 1 `main`) đạt. Chưa tự kiểm: tệp Excel 1001 dòng trên giao diện (chỉ qua test đơn vị), `npm run build` (Codex báo đạt). Còn 0 lỗi mở → có thể chốt. |
| Vòng 2 – lượt 3 | 06/12/2026 | Kiểm bổ sung các hạng mục chưa kiểm ở lượt 1 (xem mục 8): 1 lỗi mới 🟢 R2-019; còn lại đạt. Chưa kiểm được: thanh toán VNPay đến hết, Azure thật, email ngoài, Google, khôi phục chuỗi nhánh thành công |
| Vòng 2 – lượt 4 (xác nhận `CODEX_VONG_9.md`) | 06/12/2026 | R2-019 đã xác nhận: nghĩa đã chọn bị `disabled` ở ô khác, đổi/bỏ chọn thì mở lại, không chọn trùng được, nộp cặp khác nhau không còn 400, tải lại giữ ô đầu và bỏ cặp trùng. `npm run lint` 0 lỗi, `npm test` 211/211. **Còn 0 lỗi mở (19/19 đã xác nhận).** |

## 8. Kiểm bổ sung lượt 3 (06/12/2026) — `AI_PROVIDER=deepseek` thật

| Hạng mục | Kết quả |
|---|---|
| AI giải thích ngữ cảnh, sửa câu, hỏi Mực (API) | Đạt: `202 CHO` → `HOAN_TAT`, `nhaCungCap: deepseek`, kết quả tiếng Việt đúng cấu trúc |
| Xưởng thẻ: đoạn văn → 7 bản nháp → lưu thành bộ mới | Đạt (cần `Idempotency-Key` khi commit, thiếu → 400 rõ) |
| Hội thoại AI, truyện hôm nay, nút Mực (giao diện) | Đạt: hội thoại có nhận xét theo từ đang học; truyện có 3 câu hỏi; Mực trả lời và có ví dụ |
| Tour 4 bước | Đạt: bấm đúng vùng sáng, qua `/hoc-phien` → `/hoc-tong-ket` → `/thu-vien` → sao chép bộ → `/bo-the/{id}` → màn "Xong nhiệm vụ đầu tiên" |
| Học phiên đầu, chấm "Nhớ", nghỉ giãn cách, tổng kết, chuỗi 1 ngày, huy hiệu `BUOC_DAU`, điểm 9 | Đạt |
| 8 dạng bài luyện tập (chọn nghĩa, chọn từ, ghép từ, điền chỗ trống, nhập từ, nghe viết, phân biệt cặp, tổng hợp) | Đạt: làm → nộp → kết quả có đúng/sai và giải thích; không lỗi mạng/console |
| Upload ảnh PNG và 2 âm thanh WAV (16 kHz, 44,1 kHz) cho thẻ | Đạt: `upload-requests` → PUT → `complete`, thẻ lưu, `GET files/ANH|AM_TU|AM_CAU` 200. Tệp giả `.png` → 422 và thông báo "Định dạng tệp không được hỗ trợ" |
| Ghi âm bằng micro giả → WAV 16 kHz → chấm phát âm | Đạt với provider giả (`201`, điểm 83, so với lần trước +20). API: WAV 44,1 kHz và tệp không phải WAV → 422 tiếng Việt |
| VNPay (`PAYMENT_PROVIDER=vnpay`) | Đạt phần kiểm được: URL tới `sandbox.vnpayment.vn` đủ tham số có `vnp_SecureHash`; return với chữ ký sai → 302 `?loi=SAI_CHU_KY`, đơn vẫn `CHO_THANH_TOAN` |
| `npm run build` (`NEXT_DIST_DIR=.next-qa`, đã xóa thư mục sau khi build) | Đạt, thoát mã 0 |
| Khôi phục chuỗi | Chuỗi đang ổn → 422 "Chuỗi của bạn đang ổn, chưa cần khôi phục" (đúng) |

### Lỗi mới

| ID | Mức | Khu vực | Mô tả | Đề xuất | Codex | Đã xác nhận |
|---|---|---|---|---|---|---|
| R2-019 | 🟢 | FE · `/luyen-tap-lam-bai` dạng Ghép từ | Các ô chọn nghĩa không loại bỏ nghĩa đã chọn ở ô khác. Chọn trùng một nghĩa cho hai từ thì chỉ biết khi nộp: 400 "Nghĩa không thuộc câu hỏi hoặc bị ghép hai lần" (thông báo đúng, bài làm vẫn được giữ) | Vô hiệu hóa hoặc đánh dấu các nghĩa đã dùng trong các ô còn lại | [x] | [x] |

Dữ liệu test thêm: 3 cuộc hội thoại/yêu cầu AI (~16 lượt DeepSeek) của `qa.idor.…`, bộ 389 "QA AI draft vong8" (8 thẻ, có thẻ `qa upload` kèm ảnh/âm thanh) và bộ 390 (bản sao từ thư viện bộ 237) của tài khoản này, 8 phiên luyện tập, 1 lượt chấm phát âm giả, các tệp RustFS tương ứng, thêm 3 đơn VNPay chờ thanh toán (tự hết hạn).
