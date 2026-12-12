# Kịch bản thuyết trình bảo vệ khóa luận · VocabLearning · Nhóm 22

<!-- META -->
Cách dùng kịch bản này:

- Mỗi mục ứng với một slide, ghi thời lượng dự kiến. Tổng phần nói khoảng 21 phút, cộng demo khoảng 8 phút.
- Chỗ có **[BẤM]** là lúc bấm phím → (hoặc click) để hiện bước tiếp theo trên slide. Slide không có [BẤM] thì bấm một lần là sang slide sau.
- Không cần đọc thuộc từng chữ. Đọc to 2–3 lần cho quen ý, lúc bảo vệ nhìn slide và nói theo ý chính in đậm.
- Nếu Hội đồng chỉ cho 15 phút: bỏ qua slide 9, 12, 16, 17 (bấm số slide rồi chờ nửa giây để nhảy, ví dụ gõ 1 rồi 0 để tới slide 10), nói gọn slide 7 và 19.
- Mở cửa sổ người trình bày bằng phím **P**: màn hình laptop hiện kịch bản và đồng hồ, máy chiếu chỉ hiện slide.
<!-- /META -->

## 1 · Bìa · ~40 giây

Kính chào quý thầy cô trong Hội đồng.

Em là **Huỳnh Gia Pho**, nhóm trưởng Nhóm 22. Hôm nay nhóm em xin trình bày khóa luận **"Xây dựng hệ thống học từ vựng tiếng Anh ứng dụng lặp lại ngắt quãng và trí tuệ nhân tạo"**, dưới sự hướng dẫn của cô **Lương Thị Thu Phương**.

Sản phẩm của nhóm tên là **VocabLearning**. Dòng chữ lớn trên slide cũng là lời hứa của sản phẩm: **học từ vựng tiếng Anh, ôn đúng lúc sắp quên**. Tấm thẻ bên phải là đúng một câu hỏi người học gặp trong ứng dụng: chọn nghĩa của "vocabulary", trả lời đúng, và hệ thống đặt lịch gặp lại thẻ này sau 4 ngày.

## 2 · Nhóm và nội dung · ~30 giây

Nhóm em gồm năm thành viên như trên slide, thực hiện đề tài trong khoảng hai tháng rưỡi.

Bài trình bày gồm tám phần: bối cảnh và mục tiêu, giải pháp và sản phẩm, kiến trúc, thuật toán ôn tập SM2-VN là phần lõi, các tính năng nổi bật, sau đó nhóm em **demo trực tiếp khoảng 8 phút**, rồi đến kiểm thử, kết quả và hướng phát triển.

## 3 · Vấn đề · ~1 phút 10 giây

Bắt đầu từ một vấn đề mà có lẽ ai học ngoại ngữ cũng gặp: **học rồi quên, quên rồi bỏ**.

Đường màu đỏ là đường cong quên trong thí nghiệm của Ebbinghaus năm 1885: chỉ sau **một ngày**, lượng còn nhớ giảm xuống **khoảng một phần ba**.

**[BẤM]** Đường màu xanh minh họa ý tưởng của lặp lại ngắt quãng: nếu ôn lại **đúng lúc sắp quên**, lần sau ta quên chậm hơn, nên khoảng cách giữa các lần ôn có thể giãn dần ra: vài phút, một ngày, vài ngày, vài tuần. Đây là hình minh họa định tính, không phải số liệu đo của nhóm.

Từ đó nhóm em xác định bốn trở ngại khi tự học từ vựng:

**[BẤM]** Thứ nhất, học nhiều nhưng mau quên. Sản phẩm giải quyết bằng **lịch ôn riêng cho từng thẻ**.

**[BẤM]** Thứ hai, không biết hôm nay nên ôn gì. Sản phẩm lập **kế hoạch theo số phút** người học có trong ngày.

**[BẤM]** Thứ ba, nhớ nghĩa nhưng chưa dùng được. Sản phẩm cho **ôn hai chiều, luyện nghe viết và phát âm**.

**[BẤM]** Và thứ tư, nghỉ vài ngày là thẻ tồn chồng chất rồi bỏ hẳn. Sản phẩm có chức năng **cứu lịch ôn**, chia thẻ tồn thành nhiều ngày vừa sức.

## 4 · Mục tiêu và phạm vi · ~45 giây

Từ bốn trở ngại đó, đề tài đặt ra ba mục tiêu.

Một, **vòng học đầy đủ**: từ chọn bộ thẻ, học từ mới, ôn đúng lịch, luyện tập đến xem tiến độ, chạy được trên cả máy tính và điện thoại.

Hai, **cá nhân hóa có lý do**: kế hoạch dựa trên trình độ, mục tiêu và thời gian, và gợi ý nào cũng nói rõ vì sao.

Ba, **AI có kiểm soát**: AI chỉ soạn nháp, người học duyệt rồi mới lưu, có hạn mức, và khi dịch vụ AI lỗi thì việc học vẫn chạy bình thường.

**[BẤM]** Nhóm cũng xác định rõ những gì **không làm**: không làm ứng dụng di động riêng, không làm mạng xã hội, và không tự huấn luyện mô hình AI.

**[BẤM]** Ngày 07/11, theo góp ý của cô hướng dẫn, nhóm bổ sung thêm **gói dịch vụ** và **thanh toán qua VNPay** ở môi trường sandbox.

## 5 · Giải pháp: vòng học khép kín · ~50 giây

Giải pháp của nhóm là **một vòng học khép kín** gồm bảy bước: đặt mục tiêu, chọn hoặc tạo bộ thẻ, học từ mới, ôn đúng lịch, luyện kỹ năng, xem điểm yếu, rồi điều chỉnh kế hoạch.

Điểm quan trọng là **mỗi bước tạo dữ liệu cho bước sau**. Ví dụ: làm sai một câu luyện tập thì từ đó vào sổ tay từ khó, lịch ôn của từ đó được rút ngắn, và hôm sau nó xuất hiện sớm hơn trong kế hoạch.

Nhóm cũng đặt một nguyên tắc phân vai rõ ràng: **AI** chỉ làm những việc cần xử lý ngôn ngữ như soạn thẻ, giải thích, nhận xét câu viết. Còn **lịch ôn, chấm bài có đáp án, điểm thưởng và quyền truy cập** đều do **máy chủ** quyết định bằng quy tắc kiểm chứng được. Nhờ vậy kết quả học luôn giải thích được, không phụ thuộc vào việc AI trả lời đúng hay sai.

## 6 · Sản phẩm · ~40 giây

Đây là sản phẩm VocabLearning.

Giao diện được nhóm thiết kế như **một tờ phiếu học trên giấy**: nền giấy ngà, màu mực chàm, chữ tiếng Anh dùng font có chân như in trong từ điển, và **linh vật Mực** đi cùng người học. Bộ slide này cũng dùng đúng bộ màu và font của web.

Ứng dụng có khoảng **80 màn hình**, có **giao diện sáng và tối**, dùng tốt trên **máy tính và điện thoại**, với ba vai trò: khách, người học và quản trị viên. Tất cả ảnh trong bài là **ảnh chụp từ ứng dụng thật**.

## 7 · Tác nhân và chức năng · ~50 giây

Hệ thống có ba vai trò.

**Khách** chưa đăng nhập có thể xem thư viện bộ thẻ công khai, và **học thử 5 từ trong 3 phút** mà không cần tạo tài khoản.

**Người học** là vai trò chính, có đầy đủ vòng học: kế hoạch hôm nay, bộ thẻ và nhập xuất Excel, ôn SRS hai chiều, luyện tập, sổ tay từ khó, các công cụ AI, phát âm, thống kê, chuỗi ngày, xếp hạng và mua gói.

**Quản trị viên** có phòng quản trị riêng: quản lý tài khoản, bộ mẫu, duyệt nội dung công khai, xử lý báo cáo và phiếu hỗ trợ, quản lý gói, giao dịch, khuyến mãi, xem doanh thu, theo dõi tác vụ nền và nhật ký thao tác.

**[BẤM]** Hệ thống tích hợp sáu dịch vụ ngoài: Google, email, DeepSeek cho AI, Azure Speech cho giọng nói, VNPay và kho tệp RustFS. Tất cả đi qua lớp **adapter**: thiếu khóa thì tự chạy bản mô phỏng có ghi nhãn rõ trên giao diện.

## 8 · Kiến trúc · ~1 phút 20 giây

Về kiến trúc, hệ thống gồm hai ứng dụng: **Next.js 16** lo giao diện và **Spring Boot 4 trên Java 21** giữ toàn bộ nghiệp vụ.

Người dùng đi qua **Nginx** có HTTPS: đường dẫn gốc chuyển sang Next.js, còn đường dẫn **/api** chuyển sang Spring Boot.

Phía dữ liệu có ba thành phần: **MySQL 8.4** lưu nghiệp vụ và cả hàng đợi tác vụ nền; **Redis** lưu phiên đăng nhập và giới hạn tần suất; **RustFS**, một kho tương thích S3, lưu ảnh và âm thanh.

Bên phải là các dịch vụ ngoài, vẽ bằng nét đứt vì đều có thể thay hoặc tắt.

**[BẤM]** Nhóm chọn kiến trúc **modular monolith**, tức một khối nhưng chia module rõ ràng, thay vì microservices. Lý do: một lần triển khai, giao dịch nằm gọn trong một cơ sở dữ liệu, và vừa sức năm người trong hai tháng rưỡi. Đánh đổi là khi mở rộng phải nhân cả khối, và ranh giới module được giữ bằng quy ước. Vì module đã tách theo package, sau này cần thì tách thành dịch vụ riêng được.

Toàn bộ chạy bằng Docker Compose, có CI trên GitHub Actions và tổng cộng **239 endpoint REST**.

## 9 · Bên trong backend · ~1 phút

Bên trong backend có **15 module nghiệp vụ**, mỗi module có lớp API, nghiệp vụ và truy cập dữ liệu riêng. Module quan trọng nhất là **learning**, nơi chứa thuật toán lịch ôn.

Nhóm đặc biệt chú ý đến tính đúng của dữ liệu, thể hiện qua bốn kỹ thuật:

**[BẤM]** Một, **chống ghi trùng**. Mỗi lượt trả lời mang một mã sự kiện và số phiên bản. Mạng chập chờn gửi lại hai lần, hay mở hai tab cùng nộp, thì hệ thống chỉ ghi một lần, tab cũ nhận thông báo xung đột chứ không ghi đè.

**[BẤM]** Hai, **hàng đợi tác vụ nền** ngay trong MySQL, dùng câu lệnh SKIP LOCKED để nhiều worker cùng chạy mà không lấy trùng việc.

**[BẤM]** Ba, **hạn mức nguyên tử**: trước khi gọi AI, hệ thống giữ chỗ một lượt; gọi thành công thì xác nhận, lỗi thì hoàn lượt. Bấm liên tục cũng không vượt hạn mức.

**[BẤM]** Bốn, **adapter cho dịch vụ ngoài**, như đã nói ở slide trước.

Cơ sở dữ liệu được quản lý bằng **76 migration Flyway**, nên ai trong nhóm dựng lại môi trường cũng ra cùng một cấu trúc.

## 10 · SM2-VN: bốn nút chấm · ~1 phút 40 giây

Bây giờ là phần lõi: thuật toán ôn tập **SM2-VN**. Đây là biến thể của **SM-2**, thuật toán của SuperMemo, cũng là nền của Anki.

Ảnh bên trái là màn học thật. Sau khi xem một thẻ, người học tự chấm mình bằng một trong bốn nút.

**[BẤM]** Nút **Quên** ứng với điểm q bằng 1: thẻ chuyển sang trạng thái học lại, **10 phút sau** gặp lại.

**[BẤM]** **Khó**, q bằng 3: khoảng ôn chỉ nhân **1,2**, tức giãn rất ít.

**[BẤM]** **Nhớ**, q bằng 4: khoảng ôn nhân với **EF**, là độ dễ riêng của từng thẻ.

**[BẤM]** **Dễ**, q bằng 5: nhân **EF rồi nhân thêm 1,3**.

**[BẤM]** EF được cập nhật **đúng công thức SM-2 gốc**: bắt đầu ở 2,5, không bao giờ dưới 1,3. Nhóm chỉ cập nhật EF khi thẻ đã ở giai đoạn ôn tập, để mấy bước học ngắn ban đầu không kéo EF xuống liên tục.

Điểm quan trọng: toàn bộ phép tính chạy **trên máy chủ**, trong một hàm thuần không đọc đồng hồ hệ thống, nên kiểm thử được chính xác từng trường hợp. Nhóm **không đề xuất thuật toán mới**, mà điều chỉnh SM-2 cho hợp với việc học trên web.

## 11 · SM2-VN: ví dụ và điều chỉnh · ~1 phút 30 giây

Ví dụ cụ thể: một từ mới, nếu người học chấm **Nhớ** liên tục, sẽ gặp lại sau **10 phút**, rồi **1 ngày**, **6 ngày**, rồi **15 ngày**, vì 6 nhân EF 2,5 bằng 15. Đúng như SM-2.

Trong quá trình tự kiểm thử, nhóm phát hiện SM-2 gốc có những kẽ hở khi đưa lên web, nên điều chỉnh bốn chỗ:

**[BẤM]** Một, **ôn sớm không giãn lịch**. Nếu thẻ còn hơn 12 giờ mới đến hạn mà người học ôn trước, lịch giữ nguyên. Trước khi sửa, nhóm từng gặp trường hợp học đi học lại một bộ trong một buổi làm khoảng ôn nhảy lên **238 ngày**.

**[BẤM]** Hai, **chặn bấm Nhớ liên tục** ở bước học ngắn: phải giãn ít nhất khoảng một phút, để người học không "tốt nghiệp" một từ chỉ bằng vài cú bấm.

**[BẤM]** Ba, **sai trong bài luyện tập bị phạt nhẹ**: khoảng ôn còn một phần tư và hạn trong 24 giờ, thay vì đặt lại từ đầu. Vì làm sai bài luyện là bằng chứng yếu hơn bấm Quên.

**[BẤM]** Bốn, nút **"Tôi biết từ này rồi"** cho từ quá dễ: chuyển thẳng sang ôn tập, 30 ngày sau mới gặp lại.

**[BẤM]** Nhóm xin nói rõ: các hằng số 12 giờ, 1 phút, một phần tư, 30 ngày là **lựa chọn thiết kế**, chưa được kiểm chứng bằng dữ liệu người học. Nhóm cũng chưa dùng thuật toán mới hơn là **FSRS** vì FSRS cần lịch sử ôn để tối ưu hơn hai mươi tham số. Bù lại, mỗi lượt ôn đều được lưu trạng thái trước, sau và phiên bản thuật toán, nên sau này có thể chạy FSRS trên chính dữ liệu đó để so sánh.

## 12 · Một từ, hai lịch ôn · ~45 giây

Một điểm khác biệt nữa: **mỗi từ có hai lịch ôn riêng**.

Tiến độ được khóa theo bộ ba **người dùng, thẻ và chiều học**. Vì **nhận ra nghĩa** khi thấy từ tiếng Anh dễ hơn nhiều so với **nhớ lại để viết** từ tiếng Anh khi chỉ thấy nghĩa tiếng Việt.

Ví dụ từ "receipt": chiều Anh sang Việt người học chấm Nhớ nên 6 ngày sau mới gặp; nhưng chiều Việt sang Anh gõ sai nên 10 phút sau đã gặp lại.

Ảnh bên phải là chiều Việt sang Anh: người học thấy nghĩa "đồng hồ báo thức", phải **gõ lại từ tiếng Anh**, máy chấm chính tả, có nút gợi ý chữ cái.

## 13 · Hôm nay học gì? · ~1 phút

Khi mở ứng dụng, màn hình đầu tiên là **"Hôm nay học gì?"**. Người học không phải tự nghĩ nên ôn gì.

**[BẤM]** Hệ thống xếp **lộ trình hôm nay** theo thứ tự: thẻ quá hạn trước, vì trễ càng lâu càng dễ quên hẳn; rồi thẻ đến hạn hôm nay; cuối cùng mới đến từ mới. Từ mới được chọn theo trình độ: khoảng 70% đúng tầm, 20% khó hơn và 10% dễ hơn.

**[BẤM]** Người học chỉ cần bấm một nút, chọn **3, 5, 10 hoặc 20 phút**, là có một phiên học vừa đúng thời gian đó.

**[BẤM]** Còn nếu nghỉ lâu, chức năng **cứu lịch ôn** xử lý trở ngại thứ tư. Ví dụ trên điện thoại: quay lại với **192 thẻ tồn**, hệ thống chia ra khoảng **28 thẻ mỗi ngày**, **7 ngày** là xong, thay vì dồn hết vào một buổi khiến người học nản rồi bỏ.

## 14 · Luyện tập và sổ tay · ~50 giây

Nhớ nghĩa thôi thì chưa đủ, người học phải **dùng được** từ.

Phần luyện tập có **bảy dạng bài** và một bài tổng hợp: chọn nghĩa, chọn từ, ghép từ, nhập từ theo nghĩa, điền chỗ trống, và hai dạng nâng cao là **nghe viết** và **phân biệt cặp từ dễ nhầm**.

Bài có đáp án cố định do **máy chủ chấm**, không cần AI. Nộp bài xong có kết quả, giải thích từng câu, và luyện lại câu sai thì luôn miễn phí.

**[BẤM]** Từ nào sai nhiều lần sẽ **tự vào sổ tay từ khó**, kèm lý do sai và các cặp từ hay nhầm. Người học còn có bài ôn riêng dựng từ chính hồ sơ lỗi của mình.

## 15 · AI có kiểm soát · ~1 phút 10 giây

Với AI, nguyên tắc của nhóm là: **AI soạn nháp, người học quyết định**. Nhóm dùng API có sẵn của **DeepSeek**, không tự huấn luyện mô hình.

Tính năng tiêu biểu là **xưởng thẻ AI**:

**[BẤM]** Người học dán một đoạn văn, hoặc tải tệp TXT, CSV, DOCX.

**[BẤM]** AI tạo thẻ nháp có phiên âm, nghĩa và câu ví dụ.

**[BẤM]** Người học sửa, chọn thẻ nào giữ, rồi mới lưu. Không có gì tự động đi vào bộ thẻ.

**[BẤM]** Để AI nằm trong tầm kiểm soát, nhóm có bốn lớp: đầu ra phải đúng **schema JSON**, sai thì loại; **hạn mức theo gói**, ví dụ gói Free một lượt tạo thẻ mỗi ngày; văn bản người dùng gửi được coi là **dữ liệu chứ không phải lệnh**, để tránh chèn lệnh vào prompt; và **AI lỗi thì việc học vẫn chạy**.

Ngoài xưởng thẻ còn có **giải thích nghĩa theo ngữ cảnh**, sửa câu viết, và **hội thoại AI** cho gói Premium. DeepSeek đã được gọi thật trên máy phát triển.

## 16 · Phát âm và giọng đọc · ~40 giây

Về kỹ năng nghe nói, góc phát âm cho người học:

**[BẤM]** Nghe **giọng đọc mẫu** bằng Azure Neural TTS. Âm thanh được lưu đệm nên mỗi câu chỉ tổng hợp một lần, tiết kiệm chi phí.

**[BẤM]** **Ghi âm tối đa 15 giây** để được chấm độ chính xác, độ trôi chảy và độ đầy đủ. Gói Premium theo dõi đến từng âm.

**[BẤM]** Xem **lịch sử phát âm**, so với lần trước, nghe lại, và tự xóa bản ghi của mình bất cứ lúc nào.

**[BẤM]** Nhóm xin nói thẳng: Azure Speech hiện đang chạy **bản mô phỏng có ghi nhãn trên giao diện**. Code kết nối thật đã có, chỉ cần gắn khóa dịch vụ.

## 17 · Động lực và thống kê · ~45 giây

Học từ vựng cần đều đặn, nên nhóm làm thêm phần giữ thói quen.

**Chuỗi ngày học** được tính khi có đủ 5 lượt hợp lệ, không bắt phải học xong cả phiên. Có **thử thách tuần, huy hiệu và bảng xếp hạng siêng năng**. Cuối tuần có **tổng kết tuần** bằng số liệu thật, chỉ ra từ hay sai và gợi ý bước tiếp theo. Người học đặt **mục tiêu thi** IELTS hoặc TOEIC thì hệ thống tính số từ cần học mỗi ngày.

**[BẤM]** Vì có xếp hạng nên phải **chống gian lận điểm**: thời gian mỗi lượt bị chặn bởi thời gian thực đã trôi, và lượt trả lời dưới một giây không được tính vào chuỗi, điểm hay xếp hạng.

## 18 · Gói dịch vụ và VNPay · ~1 phút

Về mô hình gói, nguyên tắc là: **học miễn phí, trả phí để học sâu hơn**.

Gói **Free** vẫn học và ôn SRS không giới hạn, chỉ giới hạn những gì tốn chi phí thật như AI, và các tính năng nâng cao. Gói **Pro** 79 nghìn một tháng mở nghe viết, phân biệt cặp từ, nhiều lượt AI hơn. Gói **Premium** 129 nghìn thêm hội thoại AI và phát âm chuyên sâu. Giá và hạn mức do quản trị viên chỉnh được, không cần sửa code. Có ưu đãi học sinh sinh viên giảm 50%, mã khuyến mãi, và nâng gói thì chỉ trả phần chênh lệch.

Luồng thanh toán qua VNPay:

**[BẤM]** Người học chọn gói.

**[BẤM]** Máy chủ tạo đơn và **ký bằng HMAC-SHA512**.

**[BẤM]** Người học thanh toán trên trang **VNPay sandbox** bằng thẻ test.

**[BẤM]** VNPay gọi **IPN** về máy chủ. Máy chủ kiểm **chữ ký, số tiền và chủ đơn**.

**[BẤM]** Đúng hết mới kích hoạt gói, và **chỉ kích hoạt một lần**: VNPay có gọi lại IPN nhiều lần thì cũng không cộng thêm ngày.

## 19 · Phòng quản trị · ~50 giây

Cuối cùng là **phòng quản trị**, nơi quản trị viên làm mọi việc vận hành.

Ảnh lớn là **báo cáo doanh thu** theo tháng, quý, năm, xuất được Excel. Kế bên là màn **duyệt công khai**: bộ thẻ người học chia sẻ phải được duyệt mới hiện trong thư viện. Bên dưới là **tác vụ nền**, theo dõi các việc chạy ngầm như tạo thẻ AI, và **tiếp nhận hỗ trợ**, nơi trả lời phiếu của người học.

Mọi thao tác quản trị đều được ghi **nhật ký**: ai làm gì, lúc nào, lý do gì. Ảnh chụp trên slide dùng dữ liệu mẫu.

Bây giờ, nhóm em xin phép demo trực tiếp.

## 20 · Demo trực tiếp · ~8 phút

(Slide này dùng giao diện tối của web. Chuyển sang trình duyệt, đi theo 8 bước trên slide.)

Chuẩn bị trước giờ bảo vệ:

- Dựng cơ sở dữ liệu demo sạch theo `roadmap/DON_DU_LIEU_DEMO.md`.
- Kiểm tra dòng log khởi động "External providers": DeepSeek và VNPay đang ở chế độ thật, TTS và chấm phát âm ở chế độ mô phỏng.
- Mở sẵn hai tab: một tab người học `an@vocab.local`, một tab quản trị `admin@vocab.local`.
- Chuẩn bị sẵn một đoạn văn tiếng Anh ngắn để dán vào xưởng thẻ AI và một thẻ test VNPay sandbox.
- Có video quay sẵn phòng khi mạng hoặc dịch vụ ngoài lỗi.

Lời dẫn gợi ý cho từng bước:

1. "Đầu tiên em vào với vai trò khách, xem thư viện công khai, rồi đăng nhập tài khoản người học."
2. "Em sao chép một bộ TOEIC về tài khoản. Bộ của em và bộ gốc là hai bản riêng, tiến độ cũng riêng. Màn hình mở ra là 'Hôm nay học gì?'."
3. "Em bắt đầu một phiên ôn. Thầy cô để ý dưới mỗi nút chấm có ghi trước thời gian gặp lại. Em chấm Nhớ, hạn ôn mới được máy chủ tính lại ngay."
4. "Sang luyện tập, em cố ý làm sai một câu. Sau khi nộp, từ này vào sổ tay từ khó, kèm lý do."
5. "Ở xưởng thẻ AI, em dán đoạn văn này. AI trả về thẻ nháp, em bỏ bớt một thẻ, sửa một thẻ, rồi mới lưu."
6. "Góc phát âm: nghe giọng mẫu, ghi âm và xem điểm. Phần này đang chạy bản mô phỏng như nhóm em đã nói."
7. "Em mua gói Pro qua VNPay sandbox. Thanh toán xong, hạn mức được nâng ngay."
8. "Cuối cùng, ở tab quản trị, em duyệt một bộ thẻ công khai và mở báo cáo doanh thu, giao dịch vừa rồi đã được tính vào."

Kết thúc demo: "Phần demo của nhóm em xin dừng ở đây. Em xin quay lại slide để trình bày phần kiểm thử."

## 21 · Kiểm thử · ~1 phút

Về kiểm thử, toàn bộ test **chạy tự động trên GitHub Actions mỗi lần push code**.

Backend có **667 test**, chạy với **MySQL và Redis thật** thông qua Testcontainers chứ không dùng cơ sở dữ liệu giả. Frontend có **214 test đơn vị** và **23 kịch bản đầu-cuối** bằng Playwright, chạy trên trình duyệt thật. Tài liệu thiết kế có **37 tình huống nghiệm thu**.

**[BẤM]** Ba tình huống tiêu biểu về tính đúng: người dùng A đổi ID trên đường dẫn vẫn không xem được bộ riêng của B; chuỗi chấm Nhớ ra đúng 10 phút, 1, 6, 15 ngày; và gửi trùng hay hai tab nộp cùng lúc thì chỉ ghi một lần.

**[BẤM]** Ba tình huống về dịch vụ ngoài và tiền: AI trả sai định dạng, quá giờ hay hết hạn mức thì không lưu dữ liệu lỗi; IPN VNPay sai chữ ký, sai số tiền hay gọi lặp thì không kích hoạt gói; và doanh thu cộng các tháng phải khớp tổng quý, khớp tổng năm.

## 22 · Hiệu năng và sao lưu · ~50 giây

Nhóm đo hiệu năng bằng công cụ **k6** với **50 người dùng ảo đồng thời**: hơn **7 nghìn request** trong gần 3 phút, **không có lỗi nào**.

Thời gian phản hồi p95 cao nhất là **105,7 mili giây** ở màn "Hôm nay học gì?", rất xa ngưỡng 800 mili giây nhóm đặt ra. Giới hạn của phép đo: chạy trên laptop phát triển, API, cơ sở dữ liệu và công cụ đo dùng chung một máy.

**[BẤM]** Nhóm cũng thử **sao lưu và khôi phục**: sao lưu mất 8 giây, khôi phục sang một môi trường mới mất 23 giây; 10 trên 10 bảng chính khớp số dòng, 43 trên 43 tệp còn đủ, có kiểm mã băm SHA-256 trước khi khôi phục.

## 23 · Kết quả và hạn chế · ~1 phút

Tổng kết lại, sản phẩm có **416 commit**, khoảng **45 nghìn dòng Java**, **239 endpoint API**, **80 màn hình** và **76 migration** cơ sở dữ liệu.

**[BẤM]** So với mục tiêu, nhóm đã làm được: vòng học đầy đủ trên máy tính và điện thoại; SRS hai chiều với công thức có kiểm thử; AI có bàn duyệt và hạn mức, gọi DeepSeek thật; gói dịch vụ với VNPay sandbox và báo cáo doanh thu; cùng tài liệu cài đặt, triển khai và vận hành.

**[BẤM]** Nhóm cũng xin nói thẳng những gì **chưa làm được**. Một, **chưa đo hiệu quả học với người thật**; nhóm đã chuẩn bị kịch bản thử nghiệm 7 ngày có nhóm đối chứng. Hai, các **hằng số SRS chưa được kiểm chứng** bằng dữ liệu. Ba, **Azure Speech còn chạy mô phỏng**, và chất lượng đầu ra AI chưa được đánh giá có hệ thống. Bốn, một số tính năng như MoMo, ZaloPay, tự gia hạn, hoàn tiền, sao lưu tự động đã được **cắt có chủ đích** để tập trung vào phần lõi.

## 24 · Hướng phát triển · ~40 giây

Hướng phát triển chia làm ba chặng.

**Ngay sau bảo vệ**: chạy thử nghiệm 7 ngày với người học thật để có số liệu, gắn khóa Azure Speech, và làm PWA có thông báo đẩy nhắc học.

**Tiếp theo**: chạy **FSRS trên lịch sử ôn đã lưu** để so sánh với SM2-VN, làm kế hoạch học theo ngày thi TOEIC, thêm các cổng thanh toán khác.

**Xa hơn**: mở rộng nội dung IELTS và tiếng Anh cho trẻ em, thêm vai trò giáo viên và lớp học, và làm ứng dụng di động.

## 25 · Cảm ơn · ~20 giây

Phần trình bày của nhóm em đến đây là hết.

Nhóm em **xin chân thành cảm ơn cô Lương Thị Thu Phương** đã hướng dẫn trong suốt quá trình thực hiện, và **cảm ơn quý thầy cô trong Hội đồng** đã dành thời gian lắng nghe.

Nhóm em rất mong nhận được câu hỏi và góp ý của quý thầy cô. Em xin cảm ơn.
