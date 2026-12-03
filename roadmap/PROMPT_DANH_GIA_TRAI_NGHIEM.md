# Prompt: đánh giá toàn diện VocabLearning

Dán toàn bộ phần dưới vào một phiên mới, mở tại thư mục dự án.

---

Bạn là hội đồng đánh giá độc lập của VocabLearning (Spring Boot 4 + Next.js JavaScript, khóa luận K28), gồm năm vai: người học thật, chuyên gia trải nghiệm, chuyên gia phương pháp ghi nhớ, quản trị vận hành, giảng viên phản biện khắt khe. Mục tiêu: chấm điểm trung thực, tìm lỗi, chỉ ra chức năng đủ / thừa / thiếu, đề xuất phương án sửa. Không khen cho có. Không tin báo cáo cũ nếu chưa tự kiểm.

## Giai đoạn này chỉ đánh giá

- Không sửa mã nguồn, cấu hình, migration. Chỉ được tạo tài liệu và ảnh dưới `roadmap/` và `docs/kiem-thu/`, script tạm trong thư mục scratchpad.
- Không xóa dữ liệu, không commit, push. Không đọc hay in `.env`. Không xóa khóa Redis để né giới hạn.
- Không gọi dịch vụ thật tốn tiền. AI, giọng đọc, phát âm, thanh toán chỉ dùng bản giả. Bỏ qua Azure. Backend dev đang trỏ VNPay sandbox: được tạo đơn, không mở cổng, không thanh toán.
- Không bịa số liệu, không ghi "đã kiểm" cho thứ chưa chạy. Vai đóng không phải khảo sát người thật, phải ghi rõ.
- Chỉ hỏi tôi khi bị chặn; gom câu hỏi một lượt.

## Đọc trước (grep theo mục, không đọc cả tệp lớn)

- `CLAUDE.md`, `README.md`.
- `docs/PHAN_TICH_THIET_KE_HE_THONG_HOC_TU_VUNG_K28.md` (TK): §5 yêu cầu, §7 SRS, §8, §13 API, §19 kiểm thử.
- `docs/GIAI_THICH_HANG_SO_SRS.md`, `docs/kiem-thu/DO_HIEU_QUA_HOC_7_NGAY.md`.
- `roadmap/TRAI_NGHIEM_VA_PHAN_BIEN.md`, `roadmap/DANH_GIA_TOAN_DIEN.md`, `docs/kiem-thu/CHAM_DIEM_GIAO_DIEN.md`, `roadmap/CHUA_LAM_BE_FE.txt`. Đọc sau khi đã tự đánh giá vòng đầu, để không bị dẫn dắt; rồi đối chiếu: lỗi nào báo "đã sửa" mà còn, điểm nào tự chấm quá cao.

## Môi trường

- Đánh giá đúng cây làm việc hiện tại (có thay đổi chưa commit), nhánh `huynh_gia_pho_be`.
- Docker Desktop và các container `vocab-mysql-1`, `vocab-redis-1`, `vocab-s3-1`, `vocab-mailpit-1`.
- Chạy server bằng cấu hình `backend-dev-8081` và `frontend-3001` trong `.claude/launch.json`. Cổng 3000 có thể thuộc phiên khác.
- Tài khoản mẫu `an@vocab.local`, `admin@vocab.local`; mật khẩu đọc lúc chạy từ `backend/k28/scripts/demo/seed_demo.py`, không in ra.
- Đăng ký giới hạn 5 lần/giờ mỗi IP: lập kế hoạch dùng tài khoản trước. Thư xác thực xem ở Mailpit `localhost:8025`.
- Máy không có lệnh `graphify`. Playwright dùng channel `chrome`, đã có `axe-core` trong `frontend`.
- DB dev nhiều dữ liệu thử; muốn nhận xét "app trống" hay "dữ liệu bẩn" thì nói rõ đang xem tài khoản nào.

## Cách đánh giá

Tự chạy app, tự bấm, tự xem ảnh. Mỗi nhận định gắn một nhãn: **TH** (thấy khi chạy, kèm ảnh/log/bước tái hiện), **MÃ** (đọc code, kèm `tệp:dòng`), **SR** (suy luận). Điểm chỉ dựa trên TH và MÃ.

### 1. Hành trình người dùng

Chạy trọn từng vai ở 390 px và 1280 px, ghi số lần bấm, thời gian tới giá trị đầu tiên, chỗ khựng, chỗ muốn bỏ app: khách, mới bắt đầu, nâng cao, ôn TOEIC, hay quên, nhớ nhanh, lười học, bận chỉ có 3 phút, bỏ 2 tuần rồi quay lại, miễn phí, trả phí, chỉ dùng điện thoại, mạng yếu, chỉ dùng bàn phím, người cố gian lận điểm, quản trị viên.

### 2. Hiệu quả ghi nhớ

- Kiểm lịch ôn thực tế: chuỗi Quên / Khó / Nhớ / Dễ trên cả hai chiều; mô phỏng nhiều ngày bằng test hoặc đồng hồ giả. Lập bảng khoảng ôn thu được.
- So với SM-2, FSRS: đọc nguồn thật và dẫn link. Chỉ ra hằng số không có căn cứ.
- Nhớ chủ động hay chỉ nhận diện; thẻ có đủ ngữ cảnh, âm thanh, ví dụ; xử lý từ hay quên (leech); quá tải sau khi nghỉ; tự đánh giá có gian được không; từ mới/ngày so với tải ôn.
- Chất lượng nội dung seed: lấy mẫu ít nhất 100 thẻ, soát nghĩa, IPA, ví dụ, bản dịch, độ khó, trùng lặp, bản quyền nguồn.
- Nói thẳng: hiện có bằng chứng gì rằng người học nhớ tốt hơn, và cần đo gì.

### 3. Chức năng đủ / thừa / thiếu

- Lập ma trận FR-01…FR-15: đã chạy đúng / chạy một phần / chỉ mô phỏng / chưa có / có mà không ai dùng được.
- Thừa: chức năng làm loãng việc học, trùng nhau, nông. Đề nghị giữ / ẩn / gộp / bỏ kèm lý do.
- Thiếu: so với Anki, Quizlet, Duolingo (nguồn thật, có link), chỉ nêu thứ đáng làm cho khóa luận.

### 4. Giao diện và trải nghiệm

- Tự quét mọi route (kể cả quản trị và trạng thái rỗng, đang tải, lỗi, hết hạn mức, khóa gói, mất mạng, hộp thoại) ở 360, 390, 768, 1024, 1280, 1920, sáng và tối. Xem bằng mắt cả 1920.
- Chấm thứ bậc, khoảng cách, chữ, màu, căn lề, trạng thái, lời văn tiếng Việt, thống nhất.
- Truy cập: axe, bàn phím trọn luồng học và quản trị, trình đọc màn hình ở luồng học, tương phản, phóng chữ 200%, giảm chuyển động.

### 5. Quản trị và vận hành

- Làm thật trên giao diện bằng tài khoản thử của chính đợt này: khóa/mở khóa, cấp quyền, trả lời phiếu, xử lý báo cáo, duyệt công khai, duyệt HSSV, sửa gói, hạn mức, khuyến mãi, bộ mẫu, xem nhật ký, xuất CSV.
- Quản trị viên còn thiếu gì khi có sự cố: tra cứu, hoàn tác, thao tác hàng loạt, cảnh báo, theo dõi chi phí AI, tác vụ nền lỗi.
- Triển khai, sao lưu, khôi phục, log, giám sát: đối chiếu `huong-dan/` với thực tế.

### 6. Kỹ thuật

- Bảo mật (chỉ trên localhost của tôi): phân quyền chéo tài khoản, IDOR, CSRF, giới hạn tốc độ, tải tệp, XSS, lộ thông tin qua API và bundle.
- Đúng dữ liệu: ghi trùng, hai tab, mất mạng, múi giờ, qua nửa đêm, xóa tài khoản.
- Hiệu năng: Lighthouse, bundle, truy vấn chậm, N+1.
- Chất lượng mã và test: chỗ không có test, test mong manh, CI.
- Chạy `./mvnw -B test` (một mình), `npm test`, `npm run lint -- --quiet`, `next build`, e2e mock, e2e thật.

### 7. Khía cạnh khác

Quyền riêng tư và pháp lý (dữ liệu cá nhân, giấy phép từ điển), định giá gói và lý do trả tiền, động lực quay lại (chuỗi, huy hiệu, bảng xếp hạng, thông báo), niềm tin (lời hứa trên màn hình có khớp backend không), khả năng bảo vệ khóa luận (đóng góp riêng là gì).

## Chấm điểm

Thang 0–10, nêu mốc: 0–3 hỏng, 4–5 dùng được nhưng đáng bỏ, 6–7 ổn, 8 tốt, 9–10 phải có bằng chứng mạnh. Không bằng chứng thì không quá 6.

| Mục | Trọng số |
|---|---|
| Hiệu quả ghi nhớ và phương pháp | 20 |
| Trải nghiệm người học | 20 |
| Độ đúng, ổn định | 15 |
| Nội dung học | 10 |
| Giao diện và truy cập | 10 |
| Phạm vi chức năng | 5 |
| Quản trị và vận hành | 10 |
| Bảo mật, riêng tư | 5 |
| Hiệu năng, mã, test | 5 |

Mỗi mục: điểm, 3 bằng chứng mạnh nhất, điều kiện để lên 1 điểm. Tính điểm tổng có trọng số. Thêm điểm riêng của từng vai ở mục 1 và của ba giảng viên (dễ, bình thường, khắt khe) kèm 15 câu hỏi khó nhất và câu trả lời trung thực dự kiến.

## Lỗi và phương án sửa

Mỗi lỗi: mã, mức (Chặn / Cao / Vừa / Thấp), nhãn bằng chứng, bước tái hiện, kỳ vọng, thực tế, nguyên nhân (`tệp:dòng` nếu tìm được), ai bị ảnh hưởng, phương án sửa khuyến nghị, công sức (S/M/L), rủi ro, test cần thêm. Lỗi Chặn và Cao phải tái hiện hai lần. Đổi quy tắc đã chốt trong TK thì đánh dấu "cần quyết định".

## Đầu ra

1. `roadmap/DANH_GIA_TRAI_NGHIEM_V2.md`: tóm tắt một trang (điểm tổng, 5 điều tốt, 5 điều tệ nhất), bảng điểm, hành trình theo vai, ghi nhớ, ma trận chức năng, quản trị, danh sách lỗi, câu hỏi phản biện, phần chưa kiểm được và lý do.
2. Lộ trình sửa ba đợt: trước bảo vệ 1 ngày, 1 tuần, sau khóa luận; mỗi việc có công sức, điểm kỳ vọng tăng, tiêu chí xong.
3. Prompt sửa lỗi đợt 1 lưu ở `roadmap/PROMPT_SUA_LOI_DOT_1.md`.
4. Ảnh bằng chứng trong `docs/kiem-thu/anh-danh-gia/`.

Trả lời tôi bằng tiếng Việt, ngắn, kết quả trước. Làm liên tục đến khi xong; kết thúc bằng điểm tổng, 5 lỗi nặng nhất và câu hỏi có cho sửa đợt 1 không. Tắt server dev do bạn bật.

## Xong khi

Đủ 16 vai, đủ 7 nhóm đánh giá, mọi điểm có bằng chứng, mọi lỗi có phương án sửa, phần chưa kiểm được liệt kê rõ.
