# Hạn chế đã biết

Cập nhật 03/12/2026. Nguồn: [KE_HOACH_CAT_DOT3.md](../docs/KE_HOACH_CAT_DOT3.md), roadmap backend và [đánh giá V2](../roadmap/DANH_GIA_TRAI_NGHIEM_V2.md).

## 1. Chờ khóa dịch vụ thật

Code đã xong và chạy bằng bản mô phỏng (`fake`). Mỗi mục cần đúng một lượt gọi thật để tick. Cách lấy và gắn khóa: [05_KHOA_DICH_VU.md](05_KHOA_DICH_VU.md).

| Bước | Dịch vụ | Biến cần | Hiện tại |
|---|---|---|---|
| B3.2, B3.3 | DeepSeek `deepseek-flash` (tạo thẻ, sửa câu, giải thích ngữ cảnh và các tác vụ AI văn bản khác) | `DEEPSEEK_API_KEY`, `AI_PROVIDER=deepseek` | Mặc định `FakeAiClient` (`moPhong=true`). Máy dev có `AI_PROVIDER=deepseek` trong `.env` thì gọi thật (đã thấy 03/12/2026); chất lượng chưa đánh giá có hệ thống, bước chưa tick. Kiểm provider ở dòng log khởi động `External providers` |
| B3.4a | Azure TTS (`en-US-AvaNeural`; OpenAI TTS là tùy chọn) | `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `TTS_PROVIDER=azure` | Âm thanh mô phỏng; `AzureTtsClient` đã có, chưa gọi thật |
| B3.4b | Azure Speech | `AZURE_SPEECH_KEY`, `SPEECH_PROVIDER=azure` | Điểm phát âm mô phỏng |
| B3.12a | VNPay sandbox | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, URL IPN công khai, `PAYMENT_PROVIDER=vnpay` | Cổng mô phỏng, giao diện ghi "Mô phỏng" |

## 2. Đã cắt (hướng phát triển)

| Nhóm | Mục |
|---|---|
| Quản trị | Theo dõi chi phí dịch vụ theo tiền, chạy lại tác vụ nền (trang tác vụ chỉ đọc), `GET /admin/deletion-requests` (xem qua nhật ký) |
| Kiểm duyệt | Trạng thái "yêu cầu sửa"; sửa thẻ sau khi bộ được duyệt không duyệt lại; ẩn đầu ra AI chưa có thao tác khôi phục |
| Thống kê | Bản đồ từng từ dạng lưới màu (UI36 chỉ còn bảng bộ thẻ × kỹ năng) |
| Phát âm | Biểu đồ tiến bộ phát âm (chỉ so 2 lần gần nhất cùng từ) |
| Thanh toán | Lưu thẻ, tự gia hạn, MoMo/ZaloPay, chuyển khoản thủ công, đổi gói giữa kỳ (trả 422), hoàn tiền, hóa đơn VAT (chỉ có biên nhận HTML) |
| Hạn mức | Hạn mức theo nhà cung cấp/loại tác vụ (một bảng phẳng theo gói) |
| Kiểm thử | Đo hiệu năng riêng upload/AI; E2E chỉ phủ bước 1–4, 8 của TK §20.2 |
| Vận hành | Lịch sao lưu tự động hằng ngày, cảnh báo job lỗi |

## 3. Hoãn (chỉ làm khi dư thời gian)

1. PWA cài đặt được (web push nhắc học đã có từ 03/12/2026, chưa gửi thật vì chưa có khóa VAPID).
2. `POST /ai/exercise-drafts` (AI soạn bài luyện).
3. Kế hoạch theo ngày thi TOEIC.
4. Gợi ý `PHAT_AM_THAP` (chỉ bật khi B3.4b dùng dịch vụ thật), nhóm lỗi `PHAT_AM` trong `loi_hoc_tap`, tự xóa bản ghi âm theo thời hạn.

## 4. Giới hạn kỹ thuật

- Chiều Việt → Anh: hàng đợi phiên vẫn gửi sẵn từ đáp án (V2-10) để chấm được khi mất mạng; máy chủ chỉ kiểm câu gõ, không giấu đáp án.
- Cờ “đã sửa sau duyệt” chỉ theo thay đổi của thẻ; đổi riêng tệp ảnh, âm thanh có thể không bật cờ, và nội dung mới vẫn công khai ngay.
- Phút học tính theo số máy khách gửi nhưng bị chặn bởi thời gian thực đã trôi từ lúc mở phiên; lượt dưới 1 giây không tính chuỗi, điểm, xếp hạng. Phiên mở sẵn lâu vẫn cho phép khai tối đa bằng thời gian đã trôi (tối đa 120 giây mỗi lượt).
- Redis không sao lưu; mất Redis thì người dùng phải đăng nhập lại và bộ đếm rate limit bị đặt lại.
- Rate limit theo IP cần proxy ghi đè `X-Forwarded-For` (Nginx prod đã cấu hình); chạy thẳng không proxy thì giới hạn theo IP kết nối.
- Hạn mức AI là theo ngày và theo gói, không có rate limit theo phút cho AI.
- Giờ nghiệp vụ thanh toán và doanh thu cố định `Asia/Ho_Chi_Minh`.
- DB dev còn 30 bộ mẫu theo chủ đề nhập từ `data/xlsx` (IPA giọng Anh, lệch giọng TTS `alloy`). Chốt 16/11/2026: **không** đưa vào seed hay demo; môi trường sạch chỉ có 8 bộ × 30 thẻ của `R__library_starter.sql`.
- Biên nhận thanh toán là HTML in được, không phải hóa đơn điện tử.

## 5. Lách luật học tập đã biết (rà soát 14/12/2026)

Kiểm trên API thật và mô phỏng `SM2-VN-7` với 10 kiểu người học (200 người/kiểu, 90 ngày, bộ 300 thẻ, mô hình trí nhớ FSRS-4.5 mặc định). Đã sửa: tạo thẻ đồng thời vượt giới hạn gói (khóa dòng `nguoi_dung` trước khi đếm, test `tc29_concurrentCardCreationNeverExceedsFreeCardLimit`). Còn lại, giữ làm hướng phát triển:

| # | Hành vi | Hệ quả | Lý do giữ / hướng xử lý |
|---|---|---|---|
| 1 | Chiều Anh → Việt luôn bấm "Dễ" | Tỷ lệ nhớ báo 100%, có điểm và hạng; mô phỏng: app báo 300/300 thẻ khoảng ôn ≥ 21 ngày nhưng nhớ thật ~55% | Chiều tự chấm như Anki. Hướng: chèn ngẫu nhiên câu kiểm tra gõ/chọn, cảnh báo phiên toàn "Dễ" với thời gian ngắn |
| 2 | Xóa bộ thẻ để quay về dưới giới hạn gói | Hạn mức tính thẻ đang lưu nên trống lại; `soTuDaHoc`, điểm, xếp hạng vẫn giữ lịch sử thẻ đã xóa | Giới hạn gói là số thẻ lưu cùng lúc, không phải số từ đã học; xóa bộ mất luôn lịch ôn nên tự gây thiệt cho người học |
| 3 | Học riêng một bộ để vượt `tu_moi_moi_ngay` | Học quá số từ mới đã đặt trong ngày | Quyết định TC-09 (22/11/2026): học tự do vẫn lưu thẻ mới, vẫn cộng vào số từ mới trong ngày |
| 4 | "Đã biết" không giới hạn số lần, dùng được cả cho thẻ ôn có khoảng < 30 ngày | Đẩy thẻ 30 ngày không kiểm tra; không trừ suất từ mới | Hướng: chỉ cho thẻ `MOI`, tính vào suất từ mới |
| 5 | Bảng xếp hạng đếm lượt hợp lệ, không xét đúng sai | Khuyến khích bấm nhanh để lên hạng (kết hợp mục 1) | Hướng: xếp theo lượt đúng có kiểm (chiều Việt → Anh, bài luyện) |
| 6 | Nhiều email để dùng thử nhiều lần | Mỗi tài khoản đã xác thực email được dùng thử một lần; điều kiện số ngày học dễ đạt nhờ mục 1 | Hướng: giới hạn theo thiết bị/số điện thoại |
