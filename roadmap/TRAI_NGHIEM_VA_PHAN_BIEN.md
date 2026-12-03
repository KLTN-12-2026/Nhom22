# Trải nghiệm đóng vai và phản biện (03/12/2026)

## 0. Đọc trước

- Các "người học" và "giáo sư" dưới đây là **vai đóng**, chạy bằng kịch bản Playwright và gọi API trên localhost. Không phải khảo sát người thật.
- "Nhiều ngày" được giả lập bằng cách lùi mốc thời gian của tài khoản thử trong DB dev.
- AI, giọng đọc, phát âm, thanh toán chạy bằng **nhà cung cấp mô phỏng**. Azure chưa gắn khóa nên không kiểm.
- Nhãn: **TH** đã thấy khi chạy · **SR** suy ra từ code hoặc nhận định của vai.

## 1. Đã sửa trong đợt này

| # | Lỗi | Sửa |
|---|---|---|
| E01, E03 | Chấm bước ngắn quá sớm vẫn được nhận và tính lượt | Từ chối 422, không ghi; giao diện chờ có đếm ngược; bộ đếm tính theo thẻ |
| E02 | Mô tả bộ lớp 12 còn câu của AI | Sửa trong DB dev |
| E04 | `zzz` + "cũng đúng nghĩa" giãn lịch | Không giãn lịch; lưu câu gõ và cờ (V64) |
| E05 | Khách xem hồ sơ của mọi ID | Cần có bộ công khai; hoạt động mặc định tắt (V65) |
| E06 | Tràn ngang 768–1023 px | Ô tìm kiếm co được |
| E07 | Thanh toán mô phỏng ghi như VNPay thật | Ghi rõ "mô phỏng" |
| E08 | Một lỗi gõ đưa 365 ngày về 1 | Còn 1/4 khoảng ôn, tối đa một lần mỗi 24 giờ |
| E09 | Chữ hứa ôn sớm sai với từ đang học | Sửa chữ |
| E11, E12 | Mất form đăng ký; CSV dính dấu `'` | Mở thẻ mới; gỡ khi nhập |
| E14 | Bị người khác làm khóa đăng nhập | Chỉ thêm lối thoát: gợi ý đặt lại mật khẩu |
| E15 | Prod mặc định cổng giả | Chặn khởi động trừ khi `PAYMENT_ALLOW_FAKE=true` |
| E16, E17, E21 | Linh vật che nội dung; nút phiếu hỗ trợ; hạn mức AI dính chữ | CSS |
| E22–E24 | Bàn phím ở hướng dẫn; vùng bấm; lỗi axe | Sửa; quét lại 67 trang không còn lỗi serious/critical |
| E26, E27 | Thiếu header chống nhúng; tên ký tự ẩn | Đã thêm; đã chặn |
| E29, E32 | Xuất dữ liệu thiếu mục; hàng chờ kẹt vì lỗi 500 | Thêm 4 mục, xóa tên trường; bỏ qua sau 30 lần |
| E30 | Tài liệu lệch | README, CLAUDE.md, AGENTS.md, huong-dan/04, giải thích SRS |
| N1 (mới) | Tổng kết ghi "8 thẻ chưa chấm" khi cả 8 đã chấm | Chỉ đếm thẻ chưa chấm lần nào |
| N2 (mới) | Mất mạng: thông báo nổi che nút chấm trên điện thoại, không bấm được | Chuyển lên trên, không chặn bấm |
| N3 (mới) | Nút "Gửi lại ngay" bị bóp thành 3 dòng | CSS |
| N4 (mới) | Gói Free đầy thẻ báo "mua Pro sau khi gói hiện tại hết hạn" | Bỏ vế sai |
| N5 (mới) | Gửi trống cho AI tạo thẻ báo "không gửi cả hai" | Báo đúng |
| N6 (mới) | Nút đổi giao diện ở màn thiết lập đè tên sản phẩm | CSS |

## 2. Người học đóng vai

| Vai | Đã làm | Hay | Không ưng | Thiếu / không được |
|---|---|---|---|---|
| Khách tò mò | Trang chủ, học thử, thư viện, tìm kiếm, hồ sơ tác giả | Học thử 5 từ không cần tài khoản, vào sau vài giây (TH) | Tên tác giả "Người yêu cũ" trong thư viện (TH); nút chính ở trang chủ nằm dưới màn hình đầu (TH) | Tìm "breakfast" ra hai dòng giống nhau từ hai bộ (TH) |
| Hay quên | Bấm Quên liên tục, nghỉ 3 ngày | Quay lại thấy thẻ quá hạn xếp trước (TH) | Bộ đếm đứng "0 / 4" rất lâu, không thấy mình tiến (TH); phải chờ tới 1 phút (TH) | Quên nhiều lần ở từ mới mà **sổ tay vẫn trống**, gợi ý trống (TH) |
| Nhớ nhanh | Toàn "Dễ" qua 4 ngày giả lập | Lịch giãn 4 → 8 → 28 ngày (TH) | Thống kê 30 ngày bị khóa Pro (TH) | Không có "đã biết từ này" để loại nhanh cả loạt (SR) |
| Khó tính | Chiều Việt → Anh, gõ sai, tự nhận, thoát giữa chừng, hai tab | Gõ sai bị khóa mức đúng, giải thích rõ (TH) | Hộp xác nhận thoát là hộp mặc định của trình duyệt (TH) | Vẫn tự nhận được mọi chuỗi ở mức Khó, chỉ là không giãn lịch (TH) |
| Dễ tính | Học vài thẻ rồi thoát | Một nút "Học 5 phút" là vào bài (TH) | Linh vật và bảng tin chen vào màn Hôm nay (SR) | |
| Không thích học từ | Từ đăng nhập tới thẻ đầu | Khoảng 8 lần bấm, tự có sẵn bộ thẻ (TH) | 5 bước thiết lập trước khi thấy từ nào (TH) | Không có nút "bỏ qua, cho học luôn" (SR) |
| Mạng yếu | Tắt mạng giữa phiên | 4 lượt giữ trên máy, có mạng tự gửi, hiện tổng kết (TH) | Trước khi sửa N2 thì không chấm được | Tải lại trang khi mất mạng thì không học tiếp được (SR) |
| Không có tiền | Gói Free tới mọi giới hạn | 6/8 dạng bài miễn phí; giới hạn 300 thẻ chặn đúng, nói rõ (TH) | Dùng thử Premium đòi học đủ 3 ngày (TH) | Không có nghe–viết, phân biệt cặp, hội thoại (TH, đúng thiết kế) |
| Có tiền | Mua Premium mô phỏng, dùng AI | Lên gói ngay, có lịch sử, biên nhận, nút hủy (TH) | Nội dung AI mô phỏng vô dụng: câu "I has breakfast" không được sửa (TH) | Chưa biết chất lượng thật khi chưa gọi dịch vụ |
| Ôn TOEIC | Chép bộ, nhập CSV, đặt mục tiêu | Xem trước CSV chỉ lỗi từng dòng; tính 10 từ/ngày cho 600 từ/60 ngày (TH) | Dòng trùng vẫn được **chọn sẵn**, bấm nhập là có hai "ledger" (TH) | Dự báo kịp ngày thi khóa Pro (TH) |
| Chăm luyện tập | Làm bài, bỏ trống | Kết quả giải thích từng câu, từ sai vào sổ tay (TH) | Câu bỏ trống cũng vào sổ tay (TH) | Sai 5 câu mà trang Gợi ý vẫn "chưa có gợi ý" (TH) |
| Đóng góp, hay phàn nàn | Tạo bộ, báo cáo, phiếu hỗ trợ, tải dữ liệu | Phiếu và xuất dữ liệu chạy trơn (TH) | Bảng xếp hạng đầy tên thử và tên đùa (TH) | Bộ tự tạo đổi sang công khai **không qua duyệt** (TH, theo quyết định B3.14) |
| Quản trị viên | Sổ trực ban, xử lý báo cáo, xem phiếu | Việc chờ gom một chỗ (TH) | 18 phiếu thử đang mở (TH) | Chưa thử trả lời phiếu và khóa tài khoản qua giao diện |

## 3. Ba giáo sư

Điểm là ước lượng của vai, thang 10, không phải điểm chính thức.

### Giáo sư dễ: 8,0

| Khen | Chê |
|---|---|
| Làm nhiều: học, luyện, AI, gói, quản trị, thống kê | Dữ liệu demo chưa sạch |
| Chạy được thật, có test và tài liệu | Chức năng cần khóa mới chỉ mô phỏng |
| Giao diện thống nhất, chạy tốt trên điện thoại | |

### Giáo sư bình thường: 7,0

| Khen | Chê |
|---|---|
| Hai lịch ôn theo hai chiều là điểm riêng, giải thích được | Hằng số SRS (9 phút, 12 giờ, 1/4) chưa có căn cứ thực nghiệm |
| Ghi chống trùng, khóa phiên bản, hàng chờ mất mạng làm kỹ | Ôm quá rộng, nhiều phần nông (huy hiệu, linh vật, ưu đãi) |
| Quyền truy cập đã quét chéo ở đợt trước | Gợi ý ôn và sổ tay phản ứng chậm với người hay quên |
| | CI chưa từng chạy trên GitHub; thay đổi chưa commit |

### Giáo sư khắt khe: 6,0

| Chê / lỗi phải trả lời | Câu hỏi sẽ hỏi |
|---|---|
| **Không có bằng chứng người học nhớ tốt hơn.** Đây là lỗ hổng lớn nhất | "Số liệu nào chứng minh hơn Anki hay đọc lại?" |
| Thuật toán đổi tới `SM2-VN-6`, nhiều bản trong một ngày: quy tắc được vá theo lỗi, chưa được thiết kế trước | "Phiên bản nào là đề tài của em?" |
| AI, giọng đọc, phát âm, thanh toán đều chưa gọi thật | "Bỏ phần mô phỏng thì còn lại gì?" |
| Học viên bấm Quên 5 lần không vào sổ tay | "Sổ tay từ khó dành cho ai?" |
| Tự đánh giá vẫn gian được (Anh → Việt không kiểm gì) | "Dữ liệu thống kê tin được đến đâu?" |
| Khóa đăng nhập của người khác vẫn làm được | "Em đánh đổi gì ở đây?" |
| Dữ liệu demo bẩn, nội dung chưa ai ký duyệt, bản quyền từ điển chưa hỏi | "Ai chịu trách nhiệm nội dung?" |

| Khen miễn cưỡng |
|---|
| Lỗi được tái hiện, sửa, có test hồi quy; hạn chế được ghi ra thay vì giấu |

## 4. Còn lại, chưa sửa

| Việc | Vì sao | Cần |
|---|---|---|
| Dọn tài khoản, bộ, phiếu thử và tên đùa (E10); danh sách ở [DON_DU_LIEU_DEMO.md](DON_DU_LIEU_DEMO.md) | Xóa dữ liệu không hoàn tác được | Bạn cho phép, hoặc demo trên DB sạch |
| Commit, push, CI xanh (E19) | Chưa được yêu cầu | Bạn đồng ý |
| Đo hiệu quả người học (E20) | Cần người thật, 7 ngày trở lên | Bạn |
| Azure, VNPay sandbox, DeepSeek thật | Thiếu khóa hoặc tốn tiền | Khóa |
| Khóa đăng nhập theo email (E14) | Nới ra thì yếu trước dò mật khẩu | Quyết định |
| Bundle (E34): trang công khai 890–925 kB JS, 316–330 kB CSS đã giải nén, 47–64 request (bản build, 5 trang) | Chưa tách khung dùng chung | Việc riêng nếu cần |
| Tệp `.docx` trùng trong Git (E35) | Xóa tệp cần bạn đồng ý | Quyết định |
| Nội dung seed (E36): `breakfast`, `forecast` nằm ở hai bộ với ngữ cảnh khác nhau; `brush my teeth` giữ nguyên | Đổi headword trong seed lặp lại có thể tạo thẻ mới | Quyết định |

## 5. Kiểm chứng

| Phép kiểm | Kết quả |
|---|---|
| BE `./mvnw -B test` | Lượt cuối 694 test, 693 đạt; 1 kỳ vọng cũ của `soChuaTraLoi` đã cập nhật, chạy lại nhóm `FR06*` 110/110. Chưa chạy lại cả bộ sau lần cập nhật đó |
| FE `npm test`, lint, build | 197/197, 0 lỗi, build được |
| E2E mock / thật | 6 đạt, 1 bỏ qua / 1 đạt |
| Quét 67 trang ở 390, 768, 900, 1280 px | Hết tràn ngang; axe không còn lỗi serious/critical (lượt quét trước các sửa N1–N6) |
| `graphify update .` | Không chạy được: máy không có lệnh `graphify` |

## 6. Cập nhật 03/12/2026 (đợt sửa sau)

### 6.1 Chín vai chạy trên localhost

Vai đóng bằng kịch bản Playwright ở màn 390 px, không phải người thật.

| Vai | Thấy khi chạy | Hay | Không ưng | Đã sửa |
|---|---|---|---|---|
| Mới bắt đầu | Phiên 10 thẻ mới: độ khó 1 có 3, 2 có 5, 3 có 2 | Từ vừa sức, nút học ở màn đầu | Không phát hiện thêm | Chọn thẻ theo trình độ |
| Nâng cao | Phiên 10 thẻ mới: độ khó 3 có 1, 4 có 9 | Khác hẳn người mới | Không phát hiện thêm | Như trên |
| Hay quên | Quên 3 lần một từ mới, sổ tay có 1 từ "Quên nhiều lần" | Có nút luyện sổ tay | Phải chờ bước học lại | Sổ tay đếm Quên ở từ mới |
| Nhớ nhanh | "Tôi biết từ này rồi" hẹn 30 ngày, có Hoàn tác | Loại nhanh từ đã biết | Thống kê 30 ngày khóa Pro (quy tắc gói) | Thêm nút đã biết |
| Không thích học | "Bỏ qua, cho tôi học luôn" tới thẻ đầu sau 2 lần bấm | Không phải qua 5 bước | Hướng dẫn nhiệm vụ phủ màn hình, có "Để sau" | Thêm nút bỏ qua |
| Không trả tiền | Hội thoại AI khóa, ghi rõ gói; gói Free hiện đủ giới hạn | Không bấm nhầm vào ngõ cụt | Dùng thử đòi đủ 3 ngày học (quản trị chỉnh được) | Nhãn PRO không bị cắt |
| Trả tiền | Chỉ tạo đơn; không mở cổng vì backend dev cấu hình VNPay sandbox. Màn gói Pro xem bằng tài khoản demo | Gia hạn ghim ở màn đầu | Nội dung AI mô phỏng không dùng được để học | Nhãn "mô phỏng"; chưa kiểm mua gói qua giao diện lần này |
| Chỉ dùng điện thoại | Quét 360 và 390: không tràn ngang | Nút chính ghim đáy | 14 form dài có nút dưới màn đầu ở 360 | Linh vật ẩn, mở từ menu |
| Mạng yếu | Mất mạng, chấm 1 thẻ: giữ trên máy, có mạng gửi lên, máy chủ ghi 1 lượt | Báo rõ, học tiếp được | Tải lại trang lúc mất mạng thì không học tiếp | Thông báo không che nút chấm |

### 6.2 Mục "Không ưng" ở mục 2

| Mục | Trạng thái |
|---|---|
| Tên "Người yêu cũ", bảng xếp hạng đầy tên thử, 18 phiếu thử | Dữ liệu: chờ bạn quyết ([DON_DU_LIEU_DEMO.md](DON_DU_LIEU_DEMO.md)) |
| Nút chính trang chủ dưới màn đầu; bộ đếm đứng; hộp thoại thoát mặc định; linh vật và bảng tin chen; 5 bước thiết lập; mạng yếu không chấm được; dòng CSV trùng chọn sẵn; câu bỏ trống vào sổ tay; công khai không qua duyệt | Đã sửa |
| Phải chờ tới 1 phút ở bước học lại | Giữ (quy tắc E01/E03), có đếm ngược |
| Thống kê 30 ngày khóa Pro; dùng thử đòi 3 ngày; Free không có nghe viết, phân biệt cặp, hội thoại | Giữ theo quy tắc gói |
| AI mô phỏng không sửa câu sai | Giữ vì chưa gọi dịch vụ thật; mọi nơi ghi "mô phỏng" |

### 6.3 Kiểm chứng đợt sau

| Phép kiểm | Kết quả |
|---|---|
| BE `./mvnw -B test` | 708/708 |
| FE `npm test`, `npm run lint -- --quiet`, `next build` | 206/206, sạch, build được |
| E2E mock | Lượt đầu 5 đạt, 1 lỗi (học thử trên mobile), 1 bỏ qua; chạy lại cả bộ 6 đạt, 1 bỏ qua |
| E2E thật | 1/1 đạt (chạy lại sau khi hết giới hạn đăng ký; hai lượt trước hỏng do backend chưa sẵn sàng và do giới hạn 5 lần/giờ) |
| Quét 78 route, 6 bề rộng, sáng/tối | 0 tràn ngang, 0 axe serious/critical; sau lượt quét cuối chỉ chụp lại các trang vừa sửa |
| `graphify update .` | Không chạy: máy không có lệnh `graphify` |
