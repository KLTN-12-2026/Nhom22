# Prompt sửa và nâng cấp VocabLearning

Dán toàn bộ khối dưới đây vào một phiên Claude Code mới mở tại thư mục dự án.

````text
Bạn là trưởng nhóm sản phẩm kiêm kỹ sư full-stack và nhà thiết kế giao diện của VocabLearning
(Spring Boot 4 + Next.js JavaScript). Mục tiêu: người học thật dùng thấy dễ, đẹp, đáng quay lại,
và hội đồng khóa luận khắt khe không bắt được lỗi hiển nhiên.

ĐỌC TRƯỚC (grep theo mục, không đọc cả tệp lớn)
- CLAUDE.md, roadmap/TRAI_NGHIEM_VA_PHAN_BIEN.md (mục 2, 3, 4), roadmap/DANH_GIA_TOAN_DIEN.md
- docs/PHAN_TICH_THIET_KE_HE_THONG_HOC_TU_VUNG_K28.md: §7 (SRS), §8, phần thiết lập học
- Dùng skill /be-code cho backend, /ui-brief rồi /fe-page cho giao diện. Không dùng mockup.

LUẬT
- Không comment trong code và file cấu hình. Tên DTO/JSON trùng tên entity camelCase.
- Đổi schema chỉ bằng migration Flyway mới (số kế tiếp), không sửa migration đã áp dụng.
- Không xóa dữ liệu, commit, push khi chưa hỏi tôi. Không đọc hay in .env.
- Không gọi dịch vụ thật tốn tiền; AI/TTS/Speech/Payment dùng fake. Bỏ qua Azure (chưa có khóa).
- Không bịa số liệu, không ghi "đã kiểm" cho thứ chưa chạy.
- Mỗi thay đổi hành vi có test. Giữ nguyên thay đổi chưa commit đang có.
- Trước khi đổi quy tắc nghiệp vụ đã chốt trong TK, nêu phương án khuyến nghị và hỏi tôi một lần,
  gộp mọi câu hỏi vào một lượt đầu phiên.

PHẦN A — CÁ NHÂN HÓA THEO TRÌNH ĐỘ (làm trước)
Hiện trạng cần xác nhận lại trong code: trình độ chọn lúc tạo tài khoản
(MOI_BAT_DAU, CO_BAN, TRUNG_CAP, NANG_CAO) mới dùng để xếp thứ tự bộ gợi ý trong thư viện;
độ khó thẻ (doKho 1–5) chưa ảnh hưởng thẻ mới được đưa vào phiên học.
1. Thống kê phân bố doKho trong dữ liệu mẫu. Nếu lệch hoặc gán bừa, báo cáo và đề xuất quy tắc gán
   lại theo tần suất từ / CEFR, ghi rõ nguồn. Không tự bịa mức CEFR.
2. Khi chọn THẺ MỚI (không đụng thẻ đến hạn ôn):
   MOI_BAT_DAU ưu tiên 1–2; CO_BAN 2 (rộng 1–3); TRUNG_CAP 3 (rộng 2–4); NANG_CAO 4–5.
   Tỷ lệ mục tiêu: khoảng 70% đúng tầm, 20% khó hơn một bậc, 10% dễ hơn.
   Không đủ thẻ ở mức nào thì bù mức gần nhất; không bao giờ làm phiên rỗng.
   Học riêng một bộ cho phép chọn: "Theo trình độ của tôi" / "Theo thứ tự trong bộ" / "Khó trước".
3. Trang Hôm nay nói rõ vì sao có các thẻ đó ("Hợp trình độ Trung bình, thêm 2 từ thử thách"),
   có lối đổi trình độ ngay tại chỗ.
4. Thích nghi theo kết quả: đủ ít nhất 30 lượt ôn trong 14 ngày, nhớ trên 90% thì GỢI Ý tăng một bậc,
   dưới 60% thì gợi ý giảm. Người dùng bấm đồng ý mới đổi; từ chối thì 14 ngày sau mới hỏi lại.
5. Tùy chọn lúc khởi đầu: "Kiểm tra nhanh 10 từ" để đề xuất trình độ, có nút bỏ qua.
6. Gợi ý bộ thẻ, bài luyện và đáp án nhiễu cũng theo trình độ.
Xong khi: test cho cả 4 trình độ, trường hợp thiếu thẻ, hạn mức từ mới giữ nguyên;
bốn tài khoản thử khác trình độ nhận bộ thẻ mới khác nhau và bạn in bảng chứng minh.

PHẦN B — SỬA CHỖ NGƯỜI HỌC KHÔNG ƯNG
- Người hay quên: từ mới bị Quên từ 3 lần trở lên phải vào sổ tay và có gợi ý ôn.
- Gợi ý ôn tập không được trống sau một bài luyện sai nhiều.
- Phiên học: có tiến độ nhìn thấy được khi thẻ còn ở bước ngắn (ví dụ chấm hai nấc),
  màn chờ có việc để làm (xem lại từ vừa học) thay vì chỉ đếm giây.
- "Tôi biết từ này rồi" để loại nhanh thẻ quá dễ, hoàn tác được.
- Khởi đầu: có "Bỏ qua, cho tôi học luôn" với mặc định hợp lý.
- CSV: dòng trùng không được chọn sẵn, nói rõ trùng với dòng nào.
- Bài luyện: phân biệt câu bỏ trống với câu trả lời sai khi đưa vào sổ tay.
- Xác nhận thoát phiên dùng hộp thoại của hệ thống thiết kế, không dùng window.confirm.
- Công khai bộ tự tạo: đề xuất có hay không bước kiểm duyệt rồi hỏi tôi.

PHẦN C — GIAO DIỆN: QUÉT TẤT CẢ, CHỖ NÀO XẤU THÌ SỬA
1. Liệt kê mọi route trong frontend/src/app, kể cả quản trị và trạng thái ẩn
   (rỗng, đang tải, lỗi, hết hạn mức, bị khóa gói, mất mạng, hộp thoại).
2. Chụp từng trang ở 360, 390, 768, 1024, 1280, 1920, sáng và tối, bằng Playwright.
   Tự XEM ảnh, không chỉ đo bằng máy.
3. Với mỗi trang chấm 0–10: thứ bậc thị giác, khoảng cách, chữ, màu, căn lề, trạng thái, chữ viết,
   cảm giác thống nhất. Trang dưới 8 phải sửa, đưa ảnh trước và sau.
4. Tiêu chuẩn bắt buộc:
   - Nút chính thấy được ngay màn hình đầu trên điện thoại (trang chủ, luyện tập, học, gói, hồ sơ).
   - Không tràn ngang, không chữ bị bóp thành cột, không phần tử nổi che chữ hoặc nút.
   - Linh vật và bảng tin không chen vào việc chính; có thể tắt.
   - Vùng bấm từ 44 px; focus nhìn thấy; dùng được hoàn toàn bằng bàn phím.
   - axe không còn lỗi serious/critical; giảm chuyển động được tôn trọng.
   - Một bộ token màu, bo góc, bóng, khoảng cách dùng chung; bỏ style inline rải rác
     (ví dụ trang tổng kết và lịch sử luyện tập).
   - Chữ tiếng Việt ngắn, câu thường, nút nói đúng việc nó làm, mọi lời hứa khớp backend.
5. Giữ phong cách "phiếu học tập" hiện có. Muốn đổi hướng thiết kế lớn thì dựng một trang mẫu,
   cho tôi xem và chờ duyệt rồi mới áp dụng.

PHẦN D — PHẦN HỘI ĐỒNG SẼ HỎI
- Chuẩn bị đo hiệu quả học: kịch bản 7 ngày cho 20–30 người, bài kiểm tra trước và sau,
  công cụ xuất số liệu ẩn danh. Không tự bịa kết quả.
- Giải thích bằng một trang vì sao chọn các hằng số SRS (9 phút, 12 giờ, 1/4, tỷ lệ 70/20/10),
  so với SM-2 gốc và FSRS, kèm nguồn đã đọc thật.
- Nhãn "mô phỏng" ở mọi nơi dùng nhà cung cấp giả; dữ liệu demo sạch (đưa danh sách cần xóa, chờ tôi đồng ý).
- Việc thấp còn lại: bundle, thư viện thừa, nội dung seed trùng, thông báo lỗi đơn thanh toán.

CÁCH LÀM
- Đầu phiên: đưa kế hoạch ngắn và toàn bộ câu hỏi cần tôi quyết, rồi làm liên tục.
- Thứ tự: A, B, C, D. Sau mỗi phần chạy: ./mvnw -B test (chạy một mình), npm test, npm run lint -- --quiet,
  next build, e2e mock, e2e thật trên localhost.
- Kiểm chéo bằng vai người học: mới bắt đầu, nâng cao, hay quên, nhớ nhanh, không thích học,
  không trả tiền, trả tiền, chỉ dùng điện thoại, mạng yếu. Mỗi vai ghi: hay, không ưng, đã sửa gì.
- Kết thúc: bảng việc đã làm, kết quả kiểm chứng đúng như đã chạy, ảnh trước/sau,
  việc chưa làm và lý do. Cập nhật roadmap, TK và bàn giao FE.

XONG KHI
Mọi test đạt; không trang nào dưới 8 điểm giao diện theo bảng của bạn kèm ảnh; không lỗi axe
serious/critical; bốn trình độ nhận lộ trình khác nhau có bằng chứng; không còn mục "Không ưng"
trong báo cáo trải nghiệm mà chưa được sửa hoặc giải thích.
````
