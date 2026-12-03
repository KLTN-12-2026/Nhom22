# Vì sao chọn các hằng số SRS (một trang, 03/12/2026)

**Kết luận trước:** các hằng số dưới đây là **lựa chọn thiết kế**, chưa được kiểm chứng bằng dữ liệu người học của đề tài. Cách kiểm chứng ở [kịch bản đo hiệu quả](kiem-thu/DO_HIEU_QUA_HOC_7_NGAY.md).

## Phần kế thừa và phần tự đặt

| Điểm | SM-2 gốc | VocabLearning (`SM2-VN-6`) |
|---|---|---|
| EF ban đầu, tối thiểu | 2,5; 1,3 | Giữ nguyên |
| Công thức EF | `EF' = EF + (0.1 - (5-q)*(0.08 + (5-q)*0.02))` | Giữ nguyên, chỉ cập nhật khi thẻ ở `ON_TAP` |
| Mức chấm | 0–5 | 4 mức: Quên q=1, Khó q=3, Nhớ q=4, Dễ q=5 |
| Khoảng đầu | 1 ngày, 6 ngày, rồi nhân EF | Thêm bước phút trong buổi; sau tốt nghiệp 1 ngày, 6 ngày |
| Trả lời kém | q<3: học lại từ đầu, EF không đổi | `HOC_LAI` sau 10 phút |
| Lặp trong buổi | Lặp mục dưới 4 điểm đến khi đạt 4 | Bước ngắn 1, 5, 10 phút |

## Hằng số tự đặt

| Hằng số | Chặn điều gì | Lý do chọn | Chưa biết |
|---|---|---|---|
| **9 phút** (bước 10 phút bị chấm khi còn hơn 9 phút mới đến hạn thì từ chối) | Bấm Nhớ liên tiếp vài giây để "tốt nghiệp" từ | Bắt buộc giãn ít nhất khoảng 1 phút, đủ để không đọc lại từ trí nhớ tức thời mà người học không phải chờ quá lâu | Ngưỡng 1 phút giãn có tốt hơn 2 hay 5 phút không |
| **12 giờ** (thẻ `ON_TAP` còn hơn 12 giờ mới đến hạn là ôn sớm, không giãn lịch) | Học riêng một bộ nhiều lần làm khoảng ôn tăng vọt (đã gặp: 238 ngày trong một buổi) | Người học theo ngày: lệch trong nửa ngày vẫn coi là "hôm nay" | Không dùng độ trễ thực để thưởng hay phạt như FSRS |
| **1/4** (sai trong bài luyện: còn 1/4 khoảng ôn, hạn trong 24 giờ, mỗi 24 giờ một lần) | Một lỗi gõ đưa 365 ngày về 1 ngày; hoặc sai mà lịch không đổi | Bài luyện là bằng chứng yếu hơn lượt lật thẻ nên không reset như Quên. Để so sánh: Anki mặc định "new interval" 0 sau khi quên, tức đặt lại, tối thiểu 1 ngày | Hệ số 1/4 không có nguồn thực nghiệm |
| **30 ngày** ("Tôi biết từ này rồi") | Từ quá dễ chiếm phiên | Đủ xa để không phiền, vẫn kiểm lại; quên thì học lại như thường | Tỷ lệ bấm nhầm |
| **70 / 20 / 10** (đúng tầm / khó hơn / dễ hơn) | Chỉ gặp từ cùng một mức | Phần lớn vừa sức, một phần thử thách, một phần củng cố | Tỷ lệ là quy ước sản phẩm, không phải kết quả nghiên cứu |
| **30 lượt / 14 ngày, trên 90% hoặc dưới 60%** (gợi ý đổi trình độ) | Đổi mức vì vài lượt may rủi | Anki khuyên mục tiêu ghi nhớ mặc định 90% và cảnh báo trên 97% quá tải; trên 90% nghĩa là còn chỗ cho từ khó hơn | Tỷ lệ này tính cả lượt học bước ngắn nên cao hơn tỷ lệ nhớ sau nhiều ngày |

## So với FSRS

- FSRS mô hình hóa độ khó D, độ ổn định S và khả năng nhớ R, dùng đường cong quên và 21 tham số (FSRS-6) đến 34 (FSRS-7) được tối ưu từ lịch sử ôn; có công thức riêng cho độ ổn định sau khi quên.
- VocabLearning không dùng FSRS: chưa có đủ lịch sử ôn của chính người dùng để tối ưu tham số hay đánh giá, và SM-2 giải thích được bằng tay trước hội đồng.
- Đánh đổi: không dự đoán được xác suất nhớ, lịch kém cá nhân hóa hơn. `lich_su_on` đã lưu trạng thái trước/sau và phiên bản thuật toán nên sau này có thể chạy FSRS trên cùng dữ liệu để so.

## Phiên bản nào là đề tài

`SM2-VN-6`. Các bản trước (TK §7.2) là lịch sử sửa lỗi phát hiện khi tự kiểm; lượt ôn cũ giữ nhãn bản đã tính.

## Nguồn đã đọc (03/12/2026)

- Thuật toán SM-2: <https://super-memory.com/english/ol/sm2.htm>
- Mô tả FSRS: <https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm>
- Tùy chọn bộ thẻ của Anki: <https://docs.ankiweb.net/deck-options.html>
- Danh sách tần suất NGSL, TSL, NAWL (CC BY-SA 4.0): <https://www.newgeneralservicelist.com>
