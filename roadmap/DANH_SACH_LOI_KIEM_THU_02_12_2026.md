# Danh sách lỗi và việc cần làm — kiểm thử trình duyệt 02/12/2026

Môi trường: FE `:3000` (dev), BE `:8080` (profile dev), MySQL/Redis/S3/Mailpit Docker. Tài khoản: `an@vocab.local` (PRO), `admin@vocab.local`, người dùng mới `qa.641432@vocab.local` (Free).

## 0. Phạm vi đã kiểm và giới hạn trung thực

Đã làm:
- Quét 52 trang người dùng + 15 trang admin + 6 trang công khai: lỗi console, request 4xx/5xx, tiêu đề, text `undefined/NaN`, ảnh vỡ, tràn ngang.
- Script tự bấm (hover + click) mọi nút/tab/radio/summary không phá hủy trên 21 trang người dùng và 15 trang admin.
- Luồng thật: đăng ký → thư xác thực (Mailpit) → đăng nhập → khảo sát 5 bước → tạo bộ (tên chứa HTML) → thêm thẻ từ từ điển → phiên học (lật, chấm 1–4) → AI giải thích (bản mô phỏng).
- 55 lời gọi API tiêu cực (thiếu CSRF, JSON hỏng, phân trang sai, id sai, thiếu quyền, tên 5000 ký tự).
- Lint bố cục 390 px trên 15 trang (tràn ngang, vùng bấm nhỏ, chữ bị cắt).
- Đối chiếu 220 endpoint BE với lời gọi FE.

Chưa làm được / không đảm bảo:
- Nhấn giữ (long-press), kéo thả, ghi âm phát âm thật, upload CSV/ảnh, thanh toán VNPay, popup Premium sau chuỗi 7 ngày: chưa thử.
- Các thao tác phá hủy/gửi (xóa bộ, khóa tài khoản, duyệt, phản hồi phiếu, tạo thông báo hệ thống, tạo ưu đãi, đổi hạn mức): script cố ý bỏ qua, chưa bấm xác nhận.
- Ảnh chụp màn hình của pane bị thu nhỏ và có lúc `visibilityState=hidden`, nên đánh giá "xấu/dính khối" chỉ dựa trên DOM, chưa nhìn mắt đầy đủ. Cần một lượt xem bằng mắt ở 390/768/1280 px.
- Console hook chỉ bắt `console.error`, `error`, `unhandledrejection` từ lúc iframe tải; lỗi hydration có thể lọt.

## 1. Kết quả tích cực (không cần sửa)
- 0 lỗi console, 0 request 4xx/5xx do UI trên các trang đã quét (trừ mục 2.1).
- 0 phản hồi 500 trong toàn bộ API tiêu cực; mã lỗi và thông báo tiếng Việt nhất quán.
- XSS qua tên bộ thẻ bị escape đúng (`<img onerror>` không chạy).
- Đăng nhập tài khoản chưa xác thực bị chặn (`EMAIL_NOT_VERIFIED`), token sai bị từ chối, CSRF bắt buộc.
- Không tràn ngang ở 390 px trên 15 trang.

## 2. Lỗi và điểm lệch (ưu tiên cao → thấp)

### 2.1 Chức năng / API
1. `GET /learning/today?ngay=2026-13-45` trả 200 và bỏ qua giá trị sai, trong khi `/statistics/weekly-summary?ngay=abc` trả 400 → không nhất quán validate `ngay`.
2. `/thanh-toan-goi`: bấm gửi xác minh sinh viên khi form trống vẫn bắn `POST /me/student-verifications` → 422; FE nên chặn trước khi gửi.
3. Phiên học: bắn liên tiếp 5 cặp (Space, số) chỉ ghi nhận 1 lượt (2→3 trên 26 thẻ); nghi ngờ phím bị bỏ khi thẻ kế tiếp chưa sẵn sàng. Cần tái hiện bằng gõ phím thật (có thể do pane ẩn).
4. Phiên học: tổng thẻ đổi từ `/25` sang `/26` giữa phiên (thẻ chấm "Quên" được xếp lại) nhưng không giải thích cho người học.
5. Hộp thoại "Xong nhiệm vụ đầu tiên!" (onboarding) vẫn hiện lại ở `an@` (đã `daHoanTatKhoiDau=true`) sau khi bấm "Về trang Hôm nay", và còn nằm trong DOM của trang `/dang-ky` khi chưa đăng nhập.
6. Bộ thẻ rỗng (0 thẻ) vẫn có nút "Học bộ này" bật, dẫn tới `/hoc?boTheId=264` không có gì để học.
7. Gợi ý từ điển khi thêm thẻ liệt kê "environment" hai lần (một nhóm "TỪ TIẾNG ANH" + một mục thường). Chọn "environmental" không điền phiên âm.
8. `FR04LibrarySearchTest`: tìm tác giả không có bộ trả 200 thay vì 404 (đã ghi trong CHUA_LAM).
9. AI không khóa (mô phỏng): vẫn hiện nút "Tạo thẻ từ kết quả" cho nội dung "mô phỏng" → có thể lưu thẻ giả vào bộ thật. Nên khóa hoặc cảnh báo khi `provider=fake`.
10. Bài tập `an@`: sau khi script bấm, có thêm phiên học (id 74) và nhiều thông báo đã đọc; dữ liệu test lẫn vào tài khoản mẫu.

### 2.2 Dữ liệu mẫu bẩn (nên dọn trước demo)
- Bộ "AI smoke 231130", "B110-1472f7b7ca48 Bộ từ vựng giao tiếp với tên dài…" (tên lặp 3 lần) hiện trong danh sách học của `an@`.
- Thư viện có tác giả thử "Gia Pho - admin", "Leonel Messi".
- Phiếu hỗ trợ không dấu: "SSE test", "Kiem tra thong bao", "QA kiem tra".
- Tài khoản thử `free.ui@test.local`, `premium.ui@test.local` (đã nêu trong CHUA_LAM mục C), và `qa.641432@vocab.local` vừa tạo.
- Chủ đề trùng nghĩa/không nhất quán: "Khoa học & vũ trụ" và "Khoa học và Công nghệ" (kiểu `&` lẫn `và`), thêm "Công nghệ & máy tính".
- Trang chủ có "Nhận xét minh hoạ · dữ liệu demo" (4 lời chứng thực giả) — đã gắn nhãn demo nhưng cần bỏ hoặc thay trước khi nộp.

### 2.3 Giao diện / bố cục
1. Màn hình ~900 px: mascot "Mực" che số "10 thẻ / ~6 phút" ở dòng đầu "Lộ trình hôm nay" (cố định góc phải dưới, không né nội dung).
2. Thanh điều hướng dưới (mobile): badge dev "N" của Next đè lên tab "Tôi" (chỉ dev, nhưng gây hiểu nhầm khi chụp ảnh demo).
3. Bảng giá `/thanh-toan-goi`: ô "0 đ" và "dùng mãi" dính liền trong text (`0 đdùng mãi`) — kiểm tra khoảng cách thực tế.
4. Tiêu đề `h1` của nhiều trang admin gộp số đếm không khoảng cách ("Bộ mẫu & thẻ8", "Nhật ký thao tác1.029", "Tác vụ nền18", "Tài khoản & vai trò140", "Chủ đề & nhãn32") → trình đọc màn hình đọc dính.
5. 390 px: nhiều vùng bấm < 32 px: logo 28×44, liên kết "Xem tất cả" 61×21, "tạo bộ mới" 74×17, ô chọn dòng 18×18, nút sắp xếp bảng admin cao 20 px, radio 13×13 ở `/thanh-toan-goi`, 12 mục ở `/thu-vien`, 17 mục ở `/luyen-tap` (INPUT 1×1 là radio ẩn, bỏ qua).
6. 390 px: `/thu-vien` có 3 nút vượt biên phải (r=410/502/621), `/so-tay` tab "count" vượt biên (r=550–681) → cần xác nhận là vùng cuộn ngang có chủ ý, kèm gợi ý cuộn.
7. Chữ bị cắt không có dấu `…` ở 390 px: ô tìm "Tìm trong bộ của tôi", "Mức làm chủ theo kỹ năng", "Quyền lợi", "Tìm theo email hoặc tên", "Tìm theo người làm, đối tượng…", các tiêu đề bảng admin "Hành động/Đối tượng/Trạng thái/Vai trò".
8. `/quan-tri`: thẻ liên kết "Mở sổ doanh thu", "Quản lý bộ mẫu", "Tất cả tài khoản", "Mở nhật ký" cao 23 px.
9. Nhãn nút theme (☀ Sáng / ☾ Tối / ◐ Theo thiết bị) dùng ký tự ký hiệu làm chữ; trên header có radio "Giao diện" bị đếm là nút không tên 3 lần ở mọi trang.

### 2.4 Trợ năng (a11y)
1. Form đăng ký/đăng nhập: input không có `aria-invalid` và `aria-describedby`; thông báo lỗi `.notice-error` nằm ngoài form.
2. Validate native hiện tiếng Anh ("Please fill out this field.") khi để trống ô vì form chưa `noValidate` → lẫn ngôn ngữ.
3. `/bat-dau`: 3 phần tử bấm không nhãn; `/so-tay`: 11 phần tử không nhãn; `/huong-dan`: 2.
4. Tiêu đề tab (`<title>`) là "VocabLearning" chung cho hầu hết trang (chỉ `/gioi-thieu` có tiêu đề riêng) → lịch sử trình duyệt và tab không phân biệt được.
5. Nút avatar ở header (button không nhãn ở desktop) ref không có tên truy cập.

### 2.5 Riêng tư / bảo mật nhẹ
1. Email người dùng nằm trong URL `/xac-thuc-email?email=...`; token xác thực nằm trong URL và còn lại trong lịch sử sau khi dùng.
2. Mật khẩu mẫu `Vocab@12345` chung cho 4 tài khoản dev, không có trong README (chỉ trong báo cáo bàn giao S1).
3. Nhiều console "Failed to load resource 401" ở trang công khai khi chưa đăng nhập (`/me`, `/notifications`…): đúng logic nhưng gây nhiễu khi demo F12; nên chặn gọi khi chưa có phiên.

### 2.6 Nội dung / chữ cũ
1. `/quan-tri/dich-vu`: "lượt dùng AI, ảnh, đọc và chấm phát âm" và `/quan-tri/tac-vu`: "AI, ảnh, xóa tài khoản" còn nhắc "ảnh" dù tạo ảnh AI đã bỏ 01/12/2026.
2. `/quan-ly-thanh-toan`, `/quan-ly-thong-ke` chuyển hướng sang `/quan-tri/*` nhưng nếu không phải admin hiện "Không có quyền truy cập" — route cũ nên bỏ hoặc 404.
3. `/luyen-tap` trộn dữ liệu minh họa cố định ("receipt") ngay trang chọn dạng bài.

## 3. API thừa / thiếu

BE có nhưng FE không gọi (không có màn hình): 
- Quản trị thẻ nhãn: `GET/POST/PUT/DELETE /admin/tags` (trang `/quan-tri/chu-de` có tab "Nhãn" nhưng gọi API khác? cần xác nhận).
- `GET/POST/PUT /admin/badges`, `/admin/challenges`, `/admin/promotions`: trang `/quan-tri/dong-luc` và `/quan-tri/uu-dai` không dùng đường dẫn này (có thể dùng `/admin/offers`) → endpoint cũ/trùng chức năng.
- `/admin/student-verifications` (+decision): FE chỉ có phía người dùng; admin chưa có màn hình duyệt thẻ học sinh/sinh viên.
- `POST /admin/subscriptions/expiry-check`, `PATCH /admin/subscriptions/{id}/expiry`, `PATCH /admin/users/{id}/status|avatar`: không thấy gọi.
- `GET /dictionary/entries/{id}`, `GET /billing/vnpay/return|ipn` (IPN đúng là BE-only).
Thiếu: 
- API/ màn hình đặt lại `daHoanTatKhoiDau`/tour sau khi hoàn tất (hộp thoại lặp ở mục 2.1.5).
- Không có endpoint dọn tài khoản/dữ liệu thử (mục 2.2).
(Danh sách trên suy ra bằng so khớp chuỗi đường dẫn nên có thể có dương tính giả; cần xác nhận từng endpoint trước khi xóa.)

## 4. Việc chặn do thiếu khóa dịch vụ (đã biết)
DeepSeek (giải thích, tạo thẻ, hội thoại, sửa câu), Azure Speech/TTS, VNPay sandbox: chưa gọi thật; app đang chạy bản mô phỏng và gắn nhãn "mô phỏng".

## 5. Gợi ý thứ tự sửa
1. Mục 2.1.5, 2.1.9, 2.1.6, 2.1.2, 2.1.1 (hành vi sai/khó hiểu).
2. Dọn dữ liệu mẫu (2.2) trước khi demo.
3. a11y và title (2.4), h1 số đếm (2.3.4), chữ cũ (2.6.1).
4. Lượt xem bằng mắt 390/768/1280 px cho mascot đè nội dung và vùng bấm nhỏ.
5. Quyết định giữ/bỏ endpoint thừa (mục 3).
