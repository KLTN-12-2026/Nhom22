# Prompt cho session mới: test toàn diện vòng 2 (người dùng + admin + designer)

Dán toàn bộ phần dưới vào session mới (mở trong thư mục `C:\doantotnghiep\khoa_luan_tot_nghiep`).

---

Bạn là QA lead cho dự án VocabLearning (repo `C:\doantotnghiep\khoa_luan_tot_nghiep`, nhánh `huynh_gia_pho_be`). Trả lời bằng tiếng Việt; code, mã lỗi, tên file giữ tiếng Anh. Không thêm comment vào code/config, không commit. Đọc `CLAUDE.md`, `AGENTS.md`, `frontend/design/YEU_CAU_GIAO_DIEN.md`, `frontend/src/styles/mockup-tokens.css` trước khi đánh giá giao diện. Không đọc nguyên file `docs/*.md` (rất lớn): grep theo ID/heading rồi đọc đoạn cần.

## Bối cảnh
- Đã có đợt test vòng 1 với 7 vòng sửa lỗi (U1–U10, T1–T4, V1–V5, W1–W8, X1–X2, B1–B4, C1–C3, D1–D3, xem `BAO_CAO_TEST_TOAN_DIEN.md` và `CODEX_VONG_2..7.md`). Đọc mục 1–19 của báo cáo đó để biết lỗi nào đã sửa, đừng báo lại. Mục đích vòng này: kiểm tra hồi quy sau khi gộp tất cả các sửa và tìm lỗi còn sót.
- Stack: Spring Boot 4 (Java 21, MySQL 8.4, Redis, RustFS/S3) cổng 8080; Next.js (JS, route tiếng Việt) cổng 3000; Mailpit `http://localhost:8025` (API `/api/v1`). Kiểm tra bằng `curl http://localhost:8080/actuator/health` và `http://localhost:3000`. Nếu chưa chạy, xem `README.md`, `backend/README.md`, `frontend/README.md`, `huong-dan/` để khởi động (dùng `preview_start`/`.claude/launch.json`, không chạy dev server bằng Bash trực tiếp nếu có công cụ preview).
- Tài khoản dev (xem README): học viên `an@vocab.local`, quản trị `admin@vocab.local`, mật khẩu dev `Vocab@12345`. Provider dev: AI/TTS/speech = giả; thanh toán mặc định VNPay sandbox. Muốn chạy luồng mua gói tự động: chạy một backend riêng cổng 8081 với `PAYMENT_PROVIDER=fake PAYMENT_FAKE_RESULT=THANH_CONG SERVER_PORT=8081` (đừng dừng tiến trình backend 8080 của người dùng khi chưa được yêu cầu; `paymentUrl` trả về trỏ cổng 8080, đổi thành 8081 khi gọi).
- Giới hạn tốc độ: đăng nhập, quên mật khẩu trả 429 nếu gọi dồn. Đăng nhập một lần rồi lưu `storageState` Playwright để dùng lại; không đăng nhập song song nhiều ngữ cảnh.

## Công cụ đề xuất
- Playwright (Chrome channel) đã cài trong `frontend/node_modules/@playwright/test`. Từ script `.mjs` ngoài repo, import bằng URL: `file:///C:/doantotnghiep/khoa_luan_tot_nghiep/frontend/node_modules/@playwright/test/index.mjs`.
- Thư mục tạm của session (scratchpad) dùng cho script, ảnh chụp, kết quả; không đặt file tạm vào repo. Chỉ báo cáo/handoff (.md) mới đặt ở gốc repo.
- Chế độ tối: `localStorage 'vocab:theme' = 'dark'` (đặt bằng `addInitScript`). Mobile 390×844, tablet 768×1024, desktop 1440×900.
- API: `GET /api/v1/auth/csrf` rồi gửi `X-XSRF-TOKEN` cho mọi request ghi, giữ cookie phiên. Spec API: `docs/api/openapi.json`. Xóa bộ thẻ cần `?version=`; sửa/hủy cần `version` (khóa lạc quan).
- Bẫy khi dùng bộ quét tự động (tránh báo sai): OFFSCREEN-RIGHT ở bảng admin/mobile là false positive nếu bảng nằm trong vùng cuộn ngang có chủ ý; SMALL-TARGET của `input` checkbox 22×22 là false positive nếu nhãn ≥ 44px; bộ kiểm tương phản đọc sai màu `color(srgb …)`; ảnh chụp trắng thường do chụp trước khi trang vẽ xong, hãy chờ `networkidle` + 800ms rồi mở lại để xác nhận trước khi báo lỗi; biểu tượng "N" nổi của Next dev chỉ có ở chế độ dev.

## Việc cần làm (không bỏ sót mục nào)

### Phần A. Người dùng thật trải nghiệm hết mọi chức năng
Tạo một người dùng mới (đăng ký qua giao diện, xác thực email qua Mailpit) và đi hết hành trình, ghi lại từng bước đạt/lỗi, kèm ảnh chụp ở các bước có vấn đề:
1. Công khai: trang chủ, giới thiệu, chính sách, hướng dẫn, học thử, thư viện (lọc, sắp xếp, phân trang, xem bộ công khai, sao chép), tìm kiếm, tra từ điển (Anh–Việt, Việt–Anh, từ không có), chọn khu vực, 404.
2. Tài khoản: đăng ký (sai định dạng, trùng email, thiếu đồng ý điều khoản), xác thực email (link hợp lệ/hết hạn/dùng lại), đăng nhập (sai mật khẩu, tài khoản chưa xác thực, tài khoản chờ xóa), quên/đặt lại mật khẩu, đăng xuất, đăng nhập Google (chỉ kiểm tra nút/điều hướng, không nhập thông tin thật).
3. Khởi đầu: màn thiết lập `/bat-dau` (làm hết và bỏ qua), onboarding tour.
4. Học: Hôm nay, chọn phiên học, học thẻ (lật, Quên/Khó/Nhớ/Dễ, phím tắt, phát âm), tổng kết phiên, thiếu tham số URL.
5. Bộ thẻ: tạo bộ, sửa, xóa (version), thêm/sửa/xóa thẻ (kể cả trùng từ phải có cảnh báo, không chặn), nhãn/chủ đề, ảnh/âm thanh thẻ (upload hợp lệ và không hợp lệ), nhập/xuất Excel (đúng mẫu, sai cột, file hỏng, file lớn), yêu thích, sao chép bộ công khai, gửi duyệt công khai, giới hạn thẻ gói Free.
6. Luyện tập: các dạng bài, làm bài, kết quả, lịch sử, ôn riêng từ hồ sơ lỗi, sổ tay từ khó, mục tiêu thi, gợi ý ôn tập, bản đồ làm chủ, thống kê, tổng kết tuần, thành tích, bảng xếp hạng (avatar, quyền riêng tư).
7. AI: giải thích ngữ cảnh, viết câu, xưởng thẻ, truyện hôm nay, hội thoại AI (Premium), lịch sử và hạn mức; hết hạn mức; gói không đủ quyền.
8. Phát âm: góc phát âm, âm vị, lịch sử, so sánh lượt, giới hạn gói.
9. Cá nhân: tổng quan, thiết lập học, giao diện (sáng/tối, màu nhấn, chữ), bảo mật (đổi mật khẩu), quyền riêng tư, thông báo (kênh, nhắc học, mốc nhắc), dữ liệu (tải JSON, yêu cầu xóa tài khoản), thẻ thành viên.
10. Hỗ trợ: phiếu hỗ trợ (tạo, theo dõi, phản hồi), góp ý, yêu cầu công khai bản sao.
11. Thanh toán: gói dịch vụ, báo giá, mã khuyến mãi (đúng/sai/hết lượt), mua gói, kết quả, lịch sử, biên nhận, gia hạn, nâng cấp, hủy gói, dùng thử, ưu đãi học sinh sinh viên (gửi hồ sơ, bị từ chối, được duyệt).
12. Thông báo trong ứng dụng (chuông), tìm kiếm toàn cục (Ctrl K), thanh điều hướng, nút mascot.

### Phần B. Quản trị viên trải nghiệm hết mọi chức năng
Đăng nhập `admin@vocab.local` và đi qua từng trang `/quan-tri/*` (sổ trực ban, duyệt công khai, tiếp nhận hỗ trợ, báo cáo vi phạm, xác minh HSSV, tài khoản và vai trò, bộ mẫu và thẻ, chủ đề và nhãn, huy hiệu và thử thách, thanh toán và gói, doanh thu, ưu đãi, mã khuyến mãi, dịch vụ và hạn mức, thông báo hệ thống, nhật ký thao tác, tác vụ nền). Với mỗi trang: tải dữ liệu, tìm kiếm, lọc, sắp xếp, phân trang, tạo/sửa/xóa/khóa/mở khóa, xuất Excel, xung đột phiên bản, lý do bắt buộc ≥ 10 ký tự, ghi nhật ký. Kiểm tra phân quyền: người học vào `/quan-tri/*` và API `/api/v1/admin/*` phải bị chặn (403/trang không có quyền); admin không tự khóa/xóa mình; admin vào trang học viên và ngược lại.

### Phần C. Backend, API, cơ sở dữ liệu
1. Chạy `cd backend/k28 && ./mvnw.cmd test` (có thể dài, chạy nền) và `cd frontend && npm run lint && npm test && npm run build`. Ghi số liệu thật; nếu test lỗi chập chờn (ví dụ `FR03FilesTest` khi chạy cả bộ) hãy chạy riêng để xác nhận.
2. Test API trực tiếp theo `docs/api/openapi.json`: mọi endpoint chính, các mã lỗi 400/401/403/404/405/409/415/422, `VALIDATION_FAILED` có `fieldErrors`, CSRF, idempotency, khóa lạc quan, giới hạn tốc độ, gói Free/Pro/Premium, hạn mức dịch vụ, upload (đúng/sai mime, checksum, kích thước), thanh toán giả, hoàn tất và lặp lại return URL, khuyến mãi, ưu đãi HSSV, xóa tài khoản, trạng thái tài khoản.
3. Cơ sở dữ liệu MySQL (thông tin kết nối dev ở `backend/k28/src/main/resources/application-dev.yaml`; không in thông tin bí mật vào báo cáo): kiểm tra migration Flyway đã áp dụng (đến V73), khóa ngoại/ràng buộc/index, dữ liệu mồ côi sau xóa tài khoản, số liệu thống kê khớp dữ liệu thô, đơn thanh toán và đăng ký gói nhất quán, đơn `CHO_THANH_TOAN` quá hạn.
4. Console và mạng của từng trang: không có lỗi đỏ, không có request 4xx/5xx ngoài ý muốn, không gọi trùng, `mascot.svg` chỉ tải một lần, `/api/v1/me` 401 ở trang công khai không in lỗi.
5. Bảo mật cơ bản: XSS qua tên bộ/thẻ/mô tả/phiếu hỗ trợ (hiển thị đã escape, kể cả email và Excel xuất), IDOR (đọc/sửa/xóa dữ liệu người khác bằng id), CSRF thiếu token, tải file người khác, đặt lại mật khẩu link dùng lại.

### Phần D. Designer chuyên nghiệp rà toàn bộ giao diện
Bạn đóng vai Senior Product Designer. Mở **từng trang** (khoảng 75 trang công khai + học viên + quản trị) ở 6 cấu hình: desktop 1440, tablet 768, mobile 390, mỗi cái sáng và tối. Chụp ảnh đủ trang (full page), ghép ảnh (contact sheet) và **xem bằng mắt từng ảnh**, không chỉ dựa vào script. Với mỗi trang kiểm tra và ghi lỗi cụ thể (trang, kích thước, mô tả, đề xuất sửa):
- Màu sắc: dùng đúng token, độ tương phản chữ/nền (WCAG AA), trạng thái hover/focus/disabled/lỗi/thành công, màu nhấn nhất quán giữa sáng và tối, huy hiệu/nhãn gói.
- Bố cục và khoảng cách: margin/padding/gap đồng nhất theo thang trong token, căn lề, độ rộng cột, thẻ giấy kẻ, tràn ngang, chữ bị cắt, phần tử dính nhau hoặc chồng nhau, khoảng trắng thừa, chiều cao không đều, thanh dính (sticky) che nội dung, thanh tab cuộn ngang.
- Chữ: họ font, cỡ chữ, độ đậm, chiều cao dòng theo thang; tiêu đề/nhãn/ghi chú có phân cấp rõ; không có chữ quá nhỏ (< 12px) ở nội dung chính; không lẫn font; tiếng Việt có dấu hiển thị đúng; số liệu căn đều.
- Thành phần: nút (chính/phụ/nguy hiểm) kích cỡ và bo góc, ô nhập, select, checkbox/radio (đã chọn/chưa chọn/focus/disabled), bảng, thẻ, tab, badge, toast, hộp thoại, trạng thái rỗng, đang tải (skeleton), lỗi; icon cùng bộ, cùng độ dày nét; avatar có fallback.
- Đồng bộ: cùng một loại thành phần phải giống nhau ở mọi trang (so sánh chéo các trang học viên, công khai, quản trị); trang quản trị theo ngôn ngữ "sổ sách" riêng nhưng nội bộ nhất quán.
- Khả dụng: vùng bấm ≥ 40px trên mobile, thứ tự Tab, focus nhìn thấy, nhãn cho icon-only, `aria` cơ bản, hoạt động với bàn phím, định dạng ngày/giờ/tiền tệ tiếng Việt.
- Hoạt ảnh và chuyển trạng thái: không giật, tôn trọng `prefers-reduced-motion`.
Nhớ đối chiếu `frontend/design/YEU_CAU_GIAO_DIEN.md` (tiêu chí GT01–GT12) và đánh dấu tiêu chí nào chưa đạt.

## Sản phẩm bàn giao
1. `BAO_CAO_TEST_VONG_2.md` (gốc repo), dễ đọc: đầu file là bảng tóm tắt (số lỗi theo mức nghiêm trọng, theo khu vực, tỷ lệ đạt từng phần A/B/C/D), sau đó từng lỗi trong bảng có cột: ID (mã mới, ví dụ R2-001), mức (🔴 nghiêm trọng / 🟠 trung bình / 🟡 thấp / 🟢 rất thấp), khu vực, trang/endpoint, cách tái hiện, kết quả mong đợi so với thực tế, bằng chứng (đường dẫn ảnh hoặc log), đề xuất sửa, cột `Codex [ ]` và `Đã xác nhận [ ]`. Có mục "Đã kiểm tra và đạt", "Chưa kiểm tra được và lý do" (VNPay thật, AI/giọng nói/TTS thật, WAV 16 kHz thật, email thật ngoài Mailpit nếu không có khóa dịch vụ), "Dữ liệu test để lại trong DB".
2. Với lỗi cần sửa, tạo `CODEX_VONG_8.md` (và vòng tiếp theo nếu cần), mỗi file nhóm theo backend/frontend, mỗi việc có: ID, file gợi ý, tiêu chí xác nhận cụ thể, ô tick, mục "Ghi chú của Codex" để trống. Quy tắc cho Codex ghi ở đầu file: không comment trong code, không commit, theo token CSS sẵn có, bám `ErrorCode`/`ApiException`/`fieldErrors`, thêm/cập nhật test, đồng bộ `docs/api/openapi.json` và `docs/luong-backend/` khi đổi hợp đồng, chạy `./mvnw.cmd test` và `cd frontend && npm run lint && npm test`.
3. Người dùng sẽ dán các file `CODEX_VONG_*.md` cho Codex, rồi báo "Codex sửa xong rồi"; khi đó bạn kiểm tra lại từng mục bằng trình duyệt/API/test thật, tick `Đã xác nhận` trong báo cáo và viết thêm một mục kiểm tra vòng. Lặp đến khi không còn lỗi 🔴/🟠.

## Quy tắc làm việc
- Báo cáo trung thực: không đánh dấu "đạt" khi chưa kiểm tra; ghi rõ cái gì chưa kiểm tra được.
- Mỗi lỗi phải có bằng chứng tái hiện. Với lỗi giao diện, mô tả đúng kích thước viewport và theme.
- Không dừng/kill tiến trình của người dùng và không sửa mã nguồn ứng dụng: bạn là tester, Codex là người sửa. Nếu hành động bị hệ thống từ chối, đừng tìm đường vòng; dừng và hỏi người dùng.
- Dữ liệu test: dùng email dạng `qa.<mục>.<timestamp>@example.com`; liệt kê trong báo cáo, không xóa dữ liệu của người dùng thật.
- Cuối mỗi giai đoạn lớn, tóm tắt ngắn gọn cho người dùng bằng tiếng Việt; không cần đợi phản hồi trừ khi bị chặn.
