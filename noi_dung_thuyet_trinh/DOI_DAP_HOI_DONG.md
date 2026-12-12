# Bộ đối đáp với hội đồng — VocabLearning (Nhóm 22)

Bảo vệ ngày 14/12/2026. Mọi số liệu và tên file trong tài liệu này đã được đối chiếu với mã nguồn và tài liệu trong repo local ngày 11/12/2026 (nhánh `huynh_gia_pho_be`, commit `388d13e`).

---

## Phần 0. Cách dùng tài liệu này

### 0.1. Bảy nguyên tắc khi trả lời

1. **Trả lời thẳng câu hỏi trong 1 câu đầu tiên**, rồi mới giải thích. Hội đồng hỏi "có hay không" thì nói "có" hoặc "chưa" trước.
2. **Mỗi câu trả lời nói trong khoảng 30–60 giây.** Nếu thầy cô muốn nghe thêm, thầy cô sẽ hỏi tiếp.
3. **Trung thực với điểm chưa làm.** Nói "chưa đo", "chưa có", "là lựa chọn thiết kế" được điểm cao hơn nói quá. Hội đồng khắt khe sẽ hỏi vặn đúng chỗ mình nói quá.
4. **Dẫn chứng cụ thể**: tên lớp, tên file, con số. Ví dụ "trong `SrsCalculator.java`, hằng số `STEP_TOLERANCE = 9 phút`" thuyết phục hơn "bọn em có chặn".
5. **Khi nói hạn chế, nói luôn hướng khắc phục.** Công thức: *"Đúng ạ, đây là hạn chế đã biết, ghi ở `huong-dan/04_HAN_CHE_DA_BIET.md`. Nguyên nhân là… Hướng xử lý là…"*
6. **Không cãi.** Nếu thầy cô góp ý, cảm ơn và ghi nhận: *"Dạ em cảm ơn thầy/cô, đây là góp ý đúng, nhóm sẽ bổ sung vào hướng phát triển."*
7. **Câu không biết**: *"Dạ phần này em chưa nắm chắc, em xin phép không trả lời sai. Theo em hiểu thì… và em sẽ kiểm tra lại sau buổi bảo vệ."*

### 0.2. Ký hiệu

- **[Hay hỏi]**: câu gần như chắc chắn bị hỏi, phải thuộc.
- **[Bẫy]**: câu có ý bắt lỗi, đọc kỹ cách trả lời.
- **[Mở code]**: nên mở đúng file khi trả lời nếu được phép trình chiếu.

---

## Phần 1. Số liệu phải thuộc lòng

| Hạng mục | Con số | Nguồn kiểm chứng |
|---|---|---|
| Thời gian thực hiện | 28/09/2026 → 14/12/2026, 3 Sprint | `doc-final/2. Project_Plan.docx` |
| Yêu cầu chức năng | 15 FR (FR-01 → FR-15) | TK §5 |
| User Story / Product Backlog | 30 User Story, 32 mục Backlog | `13.ProjectReflection.docx` |
| Màn hình thiết kế | 79 màn hình | `13.ProjectReflection.docx` |
| Trang Next.js thực tế | khoảng 80 route (`frontend/src/app`) | đếm `page.js` |
| Endpoint backend | khoảng 240 khai báo `@Get/Post/Put/Patch/DeleteMapping` | đếm trong `backend/k28/src/main/java` |
| Module backend | 17 package nghiệp vụ (account, content, learning, practice, ai, speaking, billing, …) | `com.do_an_tot_nghiep.k28` |
| Lớp Java (main) | 859 file | đếm |
| Migration Flyway | V1 → V76 | `db/migration` |
| Số bảng MySQL | khoảng 70 bảng (báo cáo ghi 68 bảng tại V74) | Reflection + migration |
| Kiểm thử tự động BE | khoảng 680 phương thức `@Test`, tính cả tham số hóa là 733 ca (nhật ký 07/12) | `src/test` |
| Kiểm thử tự động FE | 46 file test, 213 ca đạt; 7 file Playwright e2e | `frontend/tests`, `frontend/e2e` |
| Ca kiểm thử thủ công | 686 ca, 659 đạt, 0 lỗi, 21 chưa chạy, 6 bị chặn → 96,06% | `9.ProjectTestReport.xlsx`, Tóm tắt §5.2 |
| Mã kiểm thử đặc tả | TC-01 → TC-37 | TK §19 |
| Hiệu năng (TC-20) | 50 người đồng thời, 7.152 request, 0 lỗi, p95 mọi API < 110 ms | `docs/kiem-thu/TC20_BIEN_BAN_HIEU_NANG.md` |
| Sao lưu/khôi phục (TC-19) | Sao lưu 8 giây, khôi phục 23 giây, 10 bảng khớp 100%, 43 tệp thiếu 0 | `docs/kiem-thu/TC19_BIEN_BAN_SAO_LUU_KHOI_PHUC.md` |
| Thuật toán | `SM2-VN-7` | `SrsCalculator.VERSION` |
| Dạng bài luyện | 8 dạng | `LoaiBai.java` |
| Gói dịch vụ | Free 0đ · Pro 79.000đ/tháng, 599.000đ/năm · Premium 129.000đ/tháng, 999.000đ/năm | `V35__billing_offers.sql` |
| Commit | 395 commit | `git log` |

**Hạn mức theo ngày** (bảng `han_muc_dich_vu`, giờ Việt Nam):

| Loại | Free | Pro | Premium |
|---|---|---|---|
| AI tạo thẻ | 1 | 10 | 20 |
| AI giải thích (ngữ cảnh, câu sai, Hỏi Mực) | 2 | 20 | 40 |
| AI sửa câu | 1 | 10 | 20 |
| Giọng đọc TTS | 20 | 150 | 500 |
| Chấm phát âm | 3 | 30 | 100 |
| Bài luyện tạo mới | 15 | 50 | 200 |
| Hội thoại AI | 0 | 0 | 60 |
| Giới hạn số thẻ | 300 | 5.000 | không giới hạn |

**Trạng thái dịch vụ ngoài trên máy demo** (đọc từ `.env` local, chỉ tên biến): `AI_PROVIDER=deepseek` (gọi thật), `PAYMENT_PROVIDER=vnpay` (sandbox thật), `TTS_PROVIDER=fake`, `SPEECH_PROVIDER=fake` (giọng đọc và chấm phát âm là **mô phỏng có gắn nhãn**). Nếu trước buổi bảo vệ nhóm gắn khóa Azure thì sửa lại dòng này.

---

## Phần 2. Đề tài, bài toán và giá trị

### A1. [Hay hỏi] Vì sao nhóm chọn đề tài này?

**Trả lời mẫu:**
> Dạ, khi học từ vựng bằng danh sách, người học thường ôn lại từ đã thuộc và bỏ sót đúng những từ vừa quên. Lặp lại ngắt quãng (SRS) giải quyết đúng chỗ đó: từ nào sắp quên thì ôn, từ nào nhớ chắc thì giãn ra. Nhưng các công cụ SRS phổ biến như Anki lại khó dùng với người Việt mới bắt đầu: phải tự làm thẻ, giao diện tiếng Anh, không có bài luyện, không có giải thích bằng tiếng Việt. Nhóm xây VocabLearning để gộp ba thứ vào một vòng học: ôn đúng lúc bằng SRS, luyện tập đa dạng để có bằng chứng nhớ thật, và AI hỗ trợ soạn thẻ, giải thích bằng tiếng Việt. Đối tượng là sinh viên ôn TOEIC và người đi làm học tiếng Anh giao tiếp 10–20 phút mỗi ngày.

### A2. [Hay hỏi] Ứng dụng khác gì Anki, Quizlet, Duolingo?

**Trả lời mẫu:**
> Dạ, nhóm không định thay thế các ứng dụng đó mà chọn bốn điểm khác:
> 1. **Hai chiều học có lịch riêng.** Mỗi thẻ có tiến độ Anh → Việt và Việt → Anh độc lập, khóa duy nhất là `(nguoi_dung_id, the_id, chieu_hoc)`. Nhận ra nghĩa dễ hơn nhớ ra từ, nên tách lịch là hợp lý.
> 2. **Chiều Việt → Anh bắt buộc gõ từ, máy chủ kiểm.** Không cho bấm "Nhớ" nếu gõ sai, nên dữ liệu nhớ trung thực hơn lật thẻ tự khai.
> 3. **Cứu lịch ôn sau khi nghỉ.** Nghỉ nhiều ngày, hệ thống chia số thẻ quá hạn thành kế hoạch nhiều ngày (tối đa 14 dòng) thay vì đổ một bức tường thẻ.
> 4. **Gợi ý có lý do và bằng chứng.** Ví dụ "bạn gõ sai *receipt* 3 trong 5 lần gần nhất", mỗi gợi ý có mã lý do.
>
> So với Anki: Anki mạnh hơn về thuật toán (có FSRS) và tùy biến, nhưng không có bài luyện, AI hay giao diện tiếng Việt cho người mới. So với Quizlet và Duolingo: hai ứng dụng đó có lặp ngắt quãng nhưng thuật toán đóng, người học không xem được vì sao thẻ đến hạn. Ở VocabLearning, mọi lịch ôn, điểm, thưởng đều do quy tắc máy chủ quyết định và xem lại được.

### A3. Điểm mới của đề tài là gì? Có phải thuật toán mới không? [Bẫy]

**Trả lời mẫu:**
> Dạ, **không phải thuật toán mới**, và tài liệu thiết kế cũng ghi rõ như vậy ở TK §7.2. Nhóm dùng SM-2 gốc của SuperMemo: EF ban đầu 2,5, tối thiểu 1,3, công thức cập nhật EF giữ nguyên. Phần nhóm tự thiết kế là phần **thích nghi cho người Việt học từ vựng**: 4 mức chấm thay vì 0–5, bước phút trong buổi đầu, hai chiều độc lập, quy tắc chống "học dồn" và chống bấm nhanh. Bọn em đặt tên `SM2-VN` để phân biệt với SM-2 gốc, và mỗi lần đổi quy tắc thì nâng phiên bản, hiện là `SM2-VN-7`. Điểm mới của đề tài nằm ở cách ghép SRS với luyện tập, AI và kế hoạch học hằng ngày thành một vòng khép kín, có dữ liệu kiểm chứng được.

### A4. Đối tượng người dùng là ai? Có khảo sát không?

**Trả lời mẫu:**
> Dạ, hai nhóm: sinh viên ôn TOEIC (học trên laptop ở trường, trên điện thoại khi di chuyển) và người đi làm muốn cải thiện tiếng Anh giao tiếp với 10–20 phút mỗi ngày. Nhóm phân tích yêu cầu từ đề cương và mô tả trong tài liệu Proposal, User Story. Nhóm **chưa làm khảo sát định lượng quy mô lớn**; đó là lý do kịch bản đo hiệu quả 7 ngày được chuẩn bị sẵn để chạy sau bảo vệ.

### A5. Phạm vi đề tài có quá rộng không? Sao nhiều chức năng vậy? [Bẫy]

**Trả lời mẫu:**
> Dạ, đúng là phạm vi lớn so với 11 tuần. Nhóm kiểm soát bằng ba cách. Một, chia ưu tiên P0/P1 ngay từ đầu: P0 là tài khoản, bộ thẻ, SRS, luyện tập, thống kê; P1 mới đến AI, phát âm, thanh toán. Hai, **chủ động cắt phạm vi** ở đợt 3 và ghi rõ trong `docs/KE_HOACH_CAT_DOT3.md` và `huong-dan/04_HAN_CHE_DA_BIET.md`, ví dụ bỏ MoMo/ZaloPay, tự gia hạn, sinh ảnh AI. Ba, chức năng nào chạy bằng mô phỏng thì giao diện ghi nhãn "Mô phỏng", không trình bày như đã chạy thật. Lõi học tập (SRS, phiên học, luyện tập) là phần được kiểm thử kỹ nhất.

### A6. Ý nghĩa thực tiễn?

**Trả lời mẫu:**
> Dạ, người học có một công cụ tiếng Việt để học từ đúng lúc sắp quên, không phải tự làm thẻ thủ công nhờ AI và Excel, và có kế hoạch học vừa với số phút mình có. Về kỹ thuật, đề tài cho thấy cách xây một hệ thống web có tích hợp AI và thanh toán nhưng vẫn giữ được tính đúng của dữ liệu: không ghi trùng kết quả, không tính sai tiền, lỗi AI không làm hỏng việc học.

---

## Phần 3. Thuật toán SRS `SM2-VN-7` (phần trọng tâm)

> **[Mở code]** `backend/k28/src/main/java/com/do_an_tot_nghiep/k28/learning/service/SrsCalculator.java` (~200 dòng, đọc trước 2 lần) và `SrsState.java`.

### B1. [Hay hỏi] Em giải thích thuật toán SM-2 và cách nhóm áp dụng?

**Trả lời mẫu:**
> Dạ, SM-2 gán cho mỗi thẻ một hệ số dễ EF, bắt đầu 2,5. Mỗi lần ôn, người học chấm mức nhớ q, EF được cập nhật theo công thức:
>
> `EF' = max(1,3; EF + 0,1 − (5 − q) × (0,08 + (5 − q) × 0,02))`
>
> Khoảng ôn lần 1 là 1 ngày, lần 2 là 6 ngày, từ lần 3 thì nhân với EF.
>
> Nhóm dùng 4 mức thay cho 0–5 để người học không phải suy nghĩ quá nhiều: **Quên q=1, Khó q=3, Nhớ q=4, Dễ q=5**. Mỗi thẻ có 5 trạng thái: `MOI`, `DANG_HOC`, `ON_TAP`, `HOC_LAI`, `TAM_NGUNG`. EF chỉ được cập nhật khi thẻ ở `ON_TAP`, tránh việc học lại nhiều lần trong một buổi kéo EF xuống quá thấp.
>
> Ví dụ chấm Nhớ liên tục: 10 phút → 1 ngày → 6 ngày → 15 ngày (6 × 2,5) → 38 → 95 → 238 → tối đa 365 ngày.

**Bảng chuyển trạng thái để nhớ** (đúng với code hiện tại):

| Trạng thái | Quên | Khó | Nhớ | Dễ |
|---|---|---|---|---|
| MOI | bước 0, sau 1 phút | bước 0, sau 5 phút | bước 1, sau 10 phút | ôn tập, 4 ngày |
| DANG_HOC bước 0 | bước 0, sau 1 phút | bước 1, sau 10 phút | bước 1, sau 10 phút | ôn tập, 4 ngày |
| DANG_HOC bước 1 | bước 0, sau 1 phút | ôn tập, 1 ngày | ôn tập, 1 ngày | ôn tập, 4 ngày |
| ON_TAP | HOC_LAI sau 10 phút, +1 lần quên | max(I+1, I×1,2) | lần 2: 6 ngày; sau đó I×EF | lần 2: 8 ngày; sau đó I×EF×1,3 |
| HOC_LAI | sau 1 phút | sau 10 phút | ôn tập, 1 ngày | ôn tập, 2 ngày |

**Tính nhanh EF** (nên thuộc): Nhớ (q=4) → EF **giữ nguyên**; Dễ (q=5) → EF **+0,10**; Khó (q=3) → EF **−0,14**; Quên (q=1) → EF **−0,54**.

### B2. Hệ số 1,2 cho Khó và 1,3 cho Dễ lấy từ đâu?

**Trả lời mẫu:**
> Dạ, hai hệ số này trùng với giá trị mặc định của Anki: "Hard interval" 1,2 và "Easy bonus" 1,3. Nhóm chọn theo Anki vì đây là cấu hình được hàng triệu người dùng, có tài liệu công khai ở trang Deck Options của Anki. Trong code là hằng `HARD_FACTOR` và `EASY_FACTOR`.

### B3. [Hay hỏi] Vì sao tách hai chiều học? Có làm người học phải học gấp đôi không?

**Trả lời mẫu:**
> Dạ, nhìn từ "receipt" nhớ ra nghĩa "biên lai" dễ hơn nhiều so với nhìn "biên lai" mà gõ ra "receipt". Nếu dùng chung một lịch, người học nhận ra được nghĩa sẽ được giãn lịch trong khi vẫn chưa viết được từ. Nên mỗi chiều có EF, khoảng ôn và số lần quên riêng.
>
> Về khối lượng: đúng là bật cả hai chiều thì số lượt ôn gần gấp đôi. Nhóm xử lý bằng hai cách. Giới hạn từ mới trong ngày tính theo **thẻ vật lý**, không đếm hai lần vì hai chiều. Và người học chọn chiều khi tạo phiên. Ôn trộn cả hai chiều trong một phiên là hướng phát triển đã có kế hoạch.

### B4. [Hay hỏi] [Bẫy] Hằng số 9 phút, 12 giờ, 1/4, 30 ngày lấy từ đâu? Có căn cứ khoa học không?

**Trả lời mẫu:**
> Dạ, em xin nói thẳng: các hằng số này là **lựa chọn thiết kế, chưa được kiểm chứng bằng dữ liệu người học** của đề tài. Nhóm ghi rõ điều này trong `docs/GIAI_THICH_HANG_SO_SRS.md`. Mỗi hằng số sinh ra để chặn một lỗi cụ thể đã gặp khi tự kiểm:
>
> - **9 phút** (`STEP_TOLERANCE`): thẻ ở bước 10 phút mà bị chấm khi còn hơn 9 phút mới đến hạn thì bị từ chối. Chặn việc bấm "Nhớ" liên tục vài giây để thẻ tốt nghiệp. Tức là bắt buộc cách nhau ít nhất khoảng 1 phút.
> - **12 giờ** (`EARLY_TOLERANCE`): thẻ ôn tập còn hơn 12 giờ mới đến hạn mà được ôn thì gọi là ôn sớm, không giãn lịch. Trước khi có quy tắc này, nhóm gặp trường hợp học riêng một bộ nhiều lần trong một buổi làm khoảng ôn tăng lên 238 ngày.
> - **1/4**: trả lời sai trong bài luyện thì khoảng ôn còn 1/4, hạn kéo về trong 24 giờ. Bài luyện là bằng chứng yếu hơn lượt ôn chính thức, nên không đặt lại về đầu như Quên, nhưng cũng không bỏ qua.
> - **30 ngày**: nút "Tôi biết từ này rồi" đẩy thẻ đi 30 ngày, đủ xa để không phiền mà vẫn kiểm lại.
>
> Để kiểm chứng, nhóm đã chuẩn bị kịch bản đo `docs/kiem-thu/DO_HIEU_QUA_HOC_7_NGAY.md` nhưng chưa chạy với người thật.

### B5. [Hay hỏi] Vì sao không dùng FSRS hay học máy, vốn hiện đại hơn SM-2?

**Trả lời mẫu:**
> Dạ, FSRS mô hình hóa độ khó, độ ổn định và xác suất nhớ, có 21 đến 34 tham số cần tối ưu từ **lịch sử ôn của chính người dùng**. Hệ thống mới chưa có dữ liệu đó, nên tối ưu FSRS lúc này không có ý nghĩa. Thứ hai, SM-2 giải thích được bằng tay, mỗi lịch ôn đều tính lại được trên giấy, phù hợp với yêu cầu minh bạch của đề tài. Đánh đổi là lịch kém cá nhân hóa và không dự đoán được xác suất nhớ.
>
> Nhóm đã chuẩn bị đường chuyển: bảng `lich_su_on` lưu trạng thái trước, sau, câu trả lời và **phiên bản thuật toán** của từng lượt ôn. Khi có đủ dữ liệu, có thể chạy FSRS trên cùng dữ liệu để so sánh mà không phải đổi cấu trúc.

### B6. [Bẫy] Có bằng chứng người học nhớ tốt hơn khi dùng ứng dụng không?

**Trả lời mẫu:**
> Dạ, **hiện chưa có**, em không muốn nói quá. Nhóm đã thiết kế thí nghiệm: 20–30 người chia ngẫu nhiên hai nhóm, nhóm A học bằng VocabLearning 10 phút/ngày, nhóm B tự đọc danh sách cùng từ trên giấy; làm bài trước, học 7 ngày, làm bài sau bằng đề khác, người chấm không biết nhóm. Công cụ xuất dữ liệu ẩn danh đã viết xong ở `backend/k28/scripts/research/`. Nhóm cũng ghi trước các giới hạn: mẫu nhỏ chỉ phát hiện được khác biệt lớn, 7 ngày chưa đo được lịch ôn dài. Hiệu quả của lặp lại ngắt quãng nói chung thì đã được nghiên cứu nhiều, phần đề tài đóng góp là hiện thực hóa đúng và đo được.

### B7. Người học nghỉ một tuần, quay lại có 300 thẻ quá hạn thì sao? (Cứu lịch ôn)

**Trả lời mẫu:**
> Dạ, đây là chức năng "Cứu lịch ôn". Khi số thẻ quá hạn lớn hơn số lượt người học làm được trong một ngày (số phút mỗi ngày × 60 / 20 giây mỗi lượt), trang Hôm nay hiện khối cứu lịch: chia số thẻ cần ôn thành kế hoạch nhiều ngày, tối đa 14 dòng, có thể tạm dừng từ mới. Phiên cứu lịch ưu tiên thẻ **quên nhiều nhất**, rồi đến thẻ quá hạn lâu nhất. Quan trọng là hệ thống **không xóa nợ ôn và không tự đổi lịch gốc**, chỉ sắp thứ tự. Kiểm thử ở TC-10, code ở `LearningPlanService.rescuePlan`.

### B8. Trễ hạn 60 ngày mà vẫn nhớ thì có thưởng khoảng ôn dài hơn không?

**Trả lời mẫu:**
> Dạ, không. SM-2 gốc không tính độ trễ, nhóm giữ nguyên. Ví dụ thẻ khoảng 15 ngày, trễ 60 ngày mà vẫn chấm Nhớ thì khoảng kế tiếp vẫn là 15 × EF ≈ 38 ngày. FSRS thì có thưởng độ trễ; đây là một lý do để nâng cấp thuật toán sau này.

### B9. Một từ quên mãi (leech) thì xử lý sao?

**Trả lời mẫu:**
> Dạ, từ quên nhiều được đưa vào **Sổ tay từ khó** và gợi ý `QUEN_NHIEU` (từ 3 lần quên trong 30 ngày). Từ phiên bản `SM2-VN-7`, thẻ đã quên từ 8 lần thì giao diện **gợi ý** người học sửa thẻ hoặc tạm ngưng, theo đúng ngưỡng 8 của Anki. Nhóm chọn **không tự tạm ngưng** vì đó là quyết định của người học.

### B10. Người học chấm "Nhớ" nhưng thực ra không nhớ thì sao? Tự đánh giá có chủ quan không? [Bẫy]

**Trả lời mẫu:**
> Dạ, có, chiều Anh → Việt là lật thẻ rồi tự chấm, nên chủ quan. Nhóm giảm bằng ba lớp:
> 1. Chiều **Việt → Anh bắt buộc gõ**. Máy chủ kiểm trong `ReviewService`: gõ sai chỉ được chấm Quên; sai đúng 1 ký tự (từ dài từ 5 ký tự, đúng chữ cái đầu) được tối đa Khó; thiếu câu trả lời thì trả lỗi 400.
> 2. Nếu người học cho rằng mình gõ từ đồng nghĩa đúng, có nút "tự nhận đúng", nhưng tối đa chỉ được Khó, không đẩy bước học, không cộng điểm thưởng.
> 3. **Bài luyện** là bằng chứng độc lập, chấm ở máy chủ. Sai trong bài luyện sẽ kéo lịch ôn của từ đó về trong 24 giờ.

### B11. Chọn từ mới cho người học thế nào? 70/20/10 là gì?

**Trả lời mẫu:**
> Dạ, từ mới được chọn theo trình độ người học: **70% đúng tầm, 20% khó hơn một bậc, 10% dễ hơn một bậc**, chia bằng phương pháp phần dư lớn nhất; thiếu mức nào thì bù mức gần nhất. Độ khó của thẻ mẫu gán theo tần suất từ trong danh sách NGSL, TSL, NAWL (giấy phép CC BY-SA 4.0): từ thông dụng nhất mức 1, từ học thuật mức 5. Đây là mức theo tần suất, không phải CEFR. Tỷ lệ 70/20/10 là quy ước sản phẩm, không phải kết quả nghiên cứu. Sau ít nhất 30 lượt ôn trong 14 ngày, nếu tỷ lệ nhớ trên 90% hệ thống gợi ý tăng trình độ, dưới 60% gợi ý giảm, và chỉ đổi khi người học đồng ý.

### B12. Khoảng ôn tính theo "ngày" là 24 giờ hay ngày lịch?

**Trả lời mẫu:**
> Dạ, hiện là `now + N × 24 giờ`, tính qua một hàm duy nhất `afterDays`. Thời điểm lưu ở UTC, khi hiển thị và tính "hôm nay" thì quy đổi theo múi giờ IANA của người học, ví dụ `Asia/Ho_Chi_Minh`. Phương án theo ngày lịch địa phương có giờ ôn cố định nhóm đã ghi trong TK §7.3 là phương án chờ duyệt, nếu áp dụng thì nâng phiên bản thuật toán.

### B13. Vì sao có nhiều phiên bản `SM2-VN-1` đến `SM2-VN-7`? Có ảnh hưởng dữ liệu cũ không?

**Trả lời mẫu:**
> Dạ, mỗi lần sửa quy tắc sau khi tự kiểm phát hiện lỗi, nhóm nâng phiên bản. Ví dụ bản 2 sửa trường hợp chấm Dễ lại ra khoảng ngắn hơn chấm Nhớ; bản 3 thêm quy tắc ôn sớm 12 giờ; bản 7 sửa lỗi thẻ mới chấm Khó liên tục bị kẹt ở bước 5 phút mãi. Mỗi lượt ôn trong `lich_su_on` lưu nhãn phiên bản đã dùng để tính, nên dữ liệu cũ không bị viết lại và vẫn truy được lịch đã tính bằng quy tắc nào.

### B14. SRS tính ở frontend hay backend? Sao không tính ở frontend cho nhanh?

**Trả lời mẫu:**
> Dạ, **chỉ tính ở backend**. Frontend chỉ hiển thị dự kiến khoảng ôn (`duKien`) do máy chủ trả về cho từng nút. Nếu tính ở frontend thì người dùng sửa được JavaScript để tự đặt lịch, điểm, chuỗi ngày. Tài liệu thiết kế có quy định: không đặt công thức SRS hay chấm điểm vào controller hay frontend.

---

## Phần 4. Kiến trúc và lựa chọn công nghệ

### C1. [Hay hỏi] Em trình bày kiến trúc hệ thống?

**Trả lời mẫu:**
> Dạ, hệ thống gồm frontend Next.js gọi API Spring Boot qua đường `/api/v1`. Backend là **một ứng dụng chia module nghiệp vụ** (modular monolith), có 17 package như tài khoản, nội dung, học tập, luyện tập, AI, phát âm, thanh toán, quản trị. Dữ liệu nghiệp vụ ở MySQL 8.4, phiên đăng nhập và rate limit ở Redis, ảnh và âm thanh ở RustFS theo giao thức S3. Các tác vụ chậm như gọi AI chạy qua hàng đợi tác vụ lưu trong MySQL, xử lý bởi worker trong cùng ứng dụng. Dịch vụ ngoài gồm DeepSeek cho AI, Azure Speech cho giọng đọc và phát âm, VNPay, Google OAuth, email. Toàn bộ chạy bằng Docker Compose, production có Nginx làm reverse proxy.

### C2. [Hay hỏi] Vì sao không dùng microservices?

**Trả lời mẫu:**
> Dạ, nhóm 5 người trong 11 tuần. Microservices cần thêm service discovery, giao dịch phân tán, theo dõi nhiều tiến trình, trong khi nghiệp vụ của bọn em cần **giao dịch mạnh**: ví dụ ghi một lượt ôn phải cùng lúc ghi lịch sử, cập nhật tiến độ, hạn mức từ mới và điểm thưởng trong một transaction. Tách service sẽ phải dùng saga, phức tạp hơn nhiều mà không có lợi ích ở quy mô này.
>
> Ưu điểm modular monolith: triển khai một khối, giao dịch đơn giản, dễ debug. Nhược điểm: không scale riêng từng phần. Nhóm giữ ranh giới module rõ ràng (mỗi module có controller, service, repository, entity riêng) nên sau này có thể tách module AI hoặc thanh toán ra nếu cần.

### C3. Vì sao chọn Spring Boot mà không phải Node.js/NestJS hay .NET?

**Trả lời mẫu:**
> Dạ, Java và Spring là ràng buộc trong đề cương, và là công nghệ nhóm được học. Về kỹ thuật, Spring có sẵn những thứ đề tài cần: Spring Security cho phiên, CSRF, OAuth2 Google; Spring Data JPA với khóa lạc quan và khóa bi quan; Flyway quản lý migration; Testcontainers để test với MySQL thật. Java 21 có record và switch biểu thức, nên code SRS ngắn và rõ. NestJS nhẹ hơn và cùng ngôn ngữ với frontend, nhưng hệ sinh thái bảo mật và giao dịch không chín bằng.

### C4. Vì sao Next.js? Dùng React thuần có được không?

**Trả lời mẫu:**
> Dạ, Next.js là ràng buộc của đề cương. Nhóm dùng App Router để tổ chức gần 80 route tiếng Việt như `/hom-nay`, `/hoc-phien`, `/thu-vien`, có layout chung cho khu người học, khu quản trị và trang công khai. Trang công khai như thư viện, giới thiệu được lợi khi render phía máy chủ cho SEO. Dữ liệu phía client dùng TanStack Query để cache và tự làm mới, Zod để kiểm dữ liệu form. React thuần cũng làm được, nhưng phải tự cấu hình router, tách mã và tối ưu font, ảnh.

### C5. Vì sao MySQL mà không phải PostgreSQL hay MongoDB?

**Trả lời mẫu:**
> Dạ, MySQL là ràng buộc của đề cương. Dữ liệu của đề tài có quan hệ chặt (người dùng, bộ thẻ, thẻ, tiến độ, phiên học, giao dịch), cần khóa ngoại, ràng buộc `CHECK`, `UNIQUE` và giao dịch ACID, nên CSDL quan hệ là đúng. MongoDB không phù hợp vì nhóm cần giao dịch nhiều bảng và ràng buộc chặt cho tiền và lịch ôn. PostgreSQL cũng phù hợp, có thêm JSONB và kiểu dữ liệu phong phú hơn, nhưng MySQL 8.4 đã đủ: có cột sinh tự động, CHECK constraint, JSON.

### C6. Redis dùng để làm gì? Nếu Redis chết thì sao?

**Trả lời mẫu:**
> Dạ, Redis lưu **phiên đăng nhập** (Spring Session, hết hạn 7 ngày), **bộ đếm rate limit** (đăng nhập, đăng ký, quên mật khẩu, báo cáo…) và một số bộ đệm ngắn hạn. Nhóm có nguyên tắc: Redis **không phải nguồn duy nhất** của dữ liệu học hay hạn mức, hạn mức AI lưu ở MySQL.
>
> Nếu Redis chết: người dùng phải đăng nhập lại và bộ đếm rate limit bị đặt lại. Hệ thống **từ chối** các yêu cầu cần phiên chứ không cho qua, rate limiter cũng trả lỗi "dịch vụ tạm không khả dụng" thay vì bỏ qua kiểm tra. Đây là hạn chế đã ghi: Redis không được sao lưu.

### C7. RustFS là gì? Sao không lưu file trong DB hay ổ đĩa?

**Trả lời mẫu:**
> Dạ, RustFS là kho lưu trữ đối tượng mã nguồn mở, tương thích giao thức S3 của Amazon. Backend dùng AWS SDK S3, nên khi triển khai thật chỉ cần đổi địa chỉ sang Amazon S3 hay dịch vụ tương thích, không sửa code. Lưu file trong DB làm DB phình và sao lưu chậm; lưu ổ đĩa thì khó chạy nhiều máy. Nhóm đã dùng MinIO trước, chuyển sang RustFS vì giấy phép thân thiện hơn. Bản ghi âm riêng tư dùng **URL ký có thời hạn**, không để bucket công khai.

### C8. Flyway để làm gì? Vì sao có tới 76 migration?

**Trả lời mẫu:**
> Dạ, Flyway quản lý thay đổi cấu trúc CSDL theo phiên bản. Mỗi thay đổi là một file `V<n>__<mô tả>.sql`, chạy đúng một lần và theo thứ tự, nên máy của mọi thành viên, máy CI và production có cùng cấu trúc. 76 migration phản ánh quá trình phát triển theo Sprint: mỗi chức năng mới hoặc mỗi lần sửa nghiệp vụ là một migration, **không sửa migration cũ** đã chạy. Ngoài ra có migration lặp lại `R__` cho dữ liệu mẫu như thư viện bộ thẻ.

### C9. Realtime làm thế nào? Sao không dùng WebSocket?

**Trả lời mẫu:**
> Dạ, nhóm dùng **Server-Sent Events** (`SseEmitter`, lớp `RealtimeHub`). Ứng dụng chỉ cần đẩy một chiều từ máy chủ xuống: thông báo, kết quả thanh toán, sự kiện hàng chờ của quản trị viên. SSE chạy trên HTTP thường, dùng chung cookie phiên và tự kết nối lại, đơn giản hơn WebSocket. Khi Admin khóa tài khoản, máy chủ đẩy sự kiện `TAI_KHOAN_BI_KHOA` rồi đóng luồng. Sự kiện chỉ phát sau khi giao dịch commit, giao dịch rollback thì không phát. Nếu sau này cần chat hai chiều thời gian thực thì mới cần WebSocket.

### C10. Tác vụ nền xử lý thế nào? Sao không dùng RabbitMQ/Kafka?

**Trả lời mẫu:**
> Dạ, tác vụ như tạo thẻ AI, xóa tài khoản được lưu thành dòng trong bảng tác vụ ở MySQL. `JobWorker` lấy một lô, gán **lease** (thời hạn giữ), xử lý, rồi ghi kết quả. Nếu worker chết giữa chừng, hết lease thì tác vụ được xử lý lại hoặc chuyển trạng thái `KHONG_XAC_DINH`. Lợi thế là tác vụ được tạo **trong cùng giao dịch** với dữ liệu nghiệp vụ, không có tình trạng ghi DB thành công mà gửi message thất bại. RabbitMQ hay Kafka mạnh hơn về thông lượng nhưng thêm một hệ thống phải vận hành, không cần ở quy mô này. Tài liệu thiết kế có ghi: không thêm Kafka chỉ để tăng số công nghệ.

### C11. Docker dùng thế nào? Triển khai production ra sao?

**Trả lời mẫu:**
> Dạ, `docker-compose.yml` chạy MySQL, Redis, RustFS, Mailpit (hộp thư thử), và backend khi bật profile `app`. Production dùng `docker-compose.prod.yml` thêm Nginx làm reverse proxy, HTTPS, ghi đè header `X-Forwarded-For` để rate limit theo IP đúng. Hướng dẫn chi tiết ở `huong-dan/02_TRIEN_KHAI_PRODUCTION.md`. CI trên GitHub Actions chạy `mvnw test`, `npm run lint`, `npm test`, `npm run build` và Playwright e2e cho mỗi lần đẩy code.

### C12. Thiết kế API theo chuẩn nào?

**Trả lời mẫu:**
> Dạ, REST, tiền tố `/api/v1`, đặc tả OpenAPI sinh tự động bằng springdoc, xem ở Swagger UI. Lỗi trả về cùng một dạng `{code, message, fieldErrors, requestId}`, mỗi request có `X-Request-Id` để truy log. Các thao tác tạo có thể gửi lại như mua gói, sao chép bộ dùng header `Idempotency-Key` để không tạo trùng.

---

## Phần 5. Cơ sở dữ liệu

### D1. [Hay hỏi] Các bảng chính và quan hệ?

**Trả lời mẫu:**
> Dạ, khoảng 70 bảng, nhóm thành các cụm:
> - **Tài khoản**: `nguoi_dung`, hồ sơ, cài đặt thông báo.
> - **Nội dung**: `bo_the` (bộ thẻ), `the_tu_vung` (thẻ), chủ đề, nhãn, `tep_tin`.
> - **Học tập**: `tien_do_the` (tiến độ từng thẻ theo chiều), `phien_hoc`, `phien_hoc_the`, `lich_su_on`.
> - **Luyện tập**: bài luyện, câu, trả lời, `loi_hoc_tap` (hồ sơ lỗi), sổ tay.
> - **AI**: `yeu_cau_ai`, bản nháp thẻ, tác vụ nền, hạn mức `han_muc_dich_vu`, `su_dung_dich_vu`.
> - **Thanh toán**: `goi_dich_vu`, `dang_ky_goi`, `giao_dich_thanh_toan`, khuyến mãi, ưu đãi.
> - **Quản trị**: báo cáo vi phạm, phiếu hỗ trợ, `nhat_ky_quan_tri`.
>
> Quan hệ trung tâm: một người dùng có nhiều bộ thẻ, một bộ có nhiều thẻ; mỗi cặp (người dùng, thẻ, chiều) có đúng một dòng tiến độ; mỗi lượt ôn sinh một dòng lịch sử.

### D2. [Hay hỏi] Làm sao chống ghi trùng khi mạng chập chờn, người dùng bấm hai lần, hoặc mở hai tab?

**Trả lời mẫu:**
> Dạ, có ba lớp:
> 1. **Idempotency theo sự kiện**: mỗi lượt ôn mang `clientEventId` do frontend sinh. Gửi lại cùng mã thì máy chủ trả lại kết quả cũ, không ghi lần hai.
> 2. **Khóa dòng phiên**: các lượt cùng một phiên học xếp hàng qua khóa dòng `phien_hoc`.
> 3. **Khóa lạc quan** trên tiến độ: mỗi lượt gửi `expectedVersion`. Hai tab cùng nộp với phiên bản cũ thì một tab thành công, tab kia nhận lỗi xung đột 409 và tải lại trạng thái mới, không tự ghi đè.
>
> Tất cả nằm trong một transaction: kiểm quyền, kiểm sự kiện đã lưu, kiểm thẻ thuộc hàng đợi, kiểm phiên bản, ghi lịch sử, cập nhật tiến độ, hạn mức và thưởng, rồi commit. Kiểm thử ở TC-08.

### D3. Mất mạng giữa phiên học thì kết quả có mất không?

**Trả lời mẫu:**
> Dạ, không mất. Frontend có **hàng chờ gửi** (`frontend/src/lib/review-outbox.mjs`): mỗi lượt ôn được lưu vào `localStorage` kèm `clientEventId` trước khi gửi. Mất mạng thì vẫn học tiếp, có mạng lại thì gửi bù theo thứ tự. Nhờ idempotency, gửi bù nhiều lần cũng không ghi trùng. Có test e2e riêng `study-offline.spec.mjs`. Hạn chế: nếu tải lại trang khi đang mất mạng thì trình duyệt báo lỗi vì chưa có service worker.

### D4. Vì sao đặt tên bảng, cột bằng tiếng Việt không dấu?

**Trả lời mẫu:**
> Dạ, để khớp với thuật ngữ nghiệp vụ trong tài liệu phân tích tiếng Việt: `tien_do_the`, `han_on_at`, `chieu_hoc`, ai đọc tài liệu cũng tìm được đúng bảng. Code Java vẫn tuân theo quy ước Java. Nhược điểm là người nước ngoài khó đọc, nhưng đối tượng phát triển của đề tài là nhóm người Việt.

### D5. Sao chép bộ thẻ có sao chép tiến độ học của người khác không?

**Trả lời mẫu:**
> Dạ, không. Sao chép chỉ mang nội dung và nguồn, không mang tiến độ và lịch sử của chủ bộ (TC-03). Mỗi người chỉ có một bản sao còn tồn tại cho mỗi bộ, không sao chép bản sao, tác giả không tự sao chép bộ của mình. Sao chép song song hai lần cũng chỉ tạo một bản, lần sau trả 409.

### D6. Chỉ mục (index) có không? Truy vấn có chậm không?

**Trả lời mẫu:**
> Dạ, có. Ngoài khóa chính, khóa ngoại, nhóm thêm chỉ mục cho các truy vấn nóng như hàng đợi ôn theo `(nguoi_dung_id, han_on_at)`, khóa duy nhất cho tiến độ và idempotency. Kết quả đo TC-20: API chậm nhất là `GET /learning/today` p95 105,7 ms với 50 người đồng thời, nên nhóm kết luận chưa cần thêm chỉ mục.

### D7. Xóa dữ liệu là xóa thật hay xóa mềm?

**Trả lời mẫu:**
> Dạ, tùy loại. Tệp dùng "tombstone" trong bảng `tep_tin` rồi tác vụ dọn xóa thật trong kho S3. Yêu cầu xóa tài khoản chạy qua tác vụ nền `XOA_TAI_KHOAN`, xóa dữ liệu phụ thuộc và tệp theo chính sách (FR-14, TC-16). Lịch sử thanh toán giữ để đối soát. Người dùng cũng xuất được toàn bộ dữ liệu cá nhân của mình.

---

## Phần 6. Trí tuệ nhân tạo (AI)

### E1. [Hay hỏi] AI làm được gì trong ứng dụng? Dùng mô hình nào?

**Trả lời mẫu:**
> Dạ, AI hỗ trợ 7 tác vụ: tạo thẻ từ đoạn văn (Xưởng thẻ AI), giải thích nghĩa theo ngữ cảnh, sửa câu viết, giải thích câu sai trong bài luyện, ôn tập cá nhân theo hồ sơ lỗi, hội thoại tình huống (Premium) và trợ lý hỏi đáp "Hỏi Mực". Mô hình là **DeepSeek `deepseek-flash`** qua API tương thích OpenAI, nhiệt độ 0,2 để kết quả ổn định, yêu cầu trả JSON. Mặc định khi chưa có khóa thì dùng `FakeAiClient` và giao diện ghi "Mô phỏng". Trên máy demo, AI đang gọi thật.

### E2. Vì sao chọn DeepSeek mà không dùng ChatGPT/Gemini?

**Trả lời mẫu:**
> Dạ, nhóm từng dùng OpenAI, ngày 01/12/2026 chốt chuyển sang DeepSeek vì **chi phí thấp hơn nhiều** trong khi chất lượng đủ cho tác vụ từ vựng, và API tương thích chuẩn OpenAI nên chuyển đổi chỉ cần đổi `base-url` và model. Code gọi AI qua interface `AiClient`, có hai cài đặt `DeepSeekClient` và `FakeAiClient`, nên đổi nhà cung cấp không ảnh hưởng nghiệp vụ. Nhược điểm: DeepSeek không hỗ trợ `json_schema` chặt như OpenAI, nên nhóm nối schema vào chỉ dẫn hệ thống và **máy chủ tự kiểm cấu trúc** kết quả.

### E3. [Hay hỏi] [Bẫy] AI trả lời sai hoặc bịa (hallucination) thì sao?

**Trả lời mẫu:**
> Dạ, nhóm không coi AI là nguồn đúng tuyệt đối, nên có 4 lớp:
> 1. **Người học duyệt trước khi lưu**: AI chỉ tạo bản nháp, người học xem, sửa, chọn thẻ nào lưu. Chọn 3 trong 8 thẻ thì lưu đúng 3, gửi hai lần vẫn chỉ 3 (TC-13).
> 2. **Kiểm cấu trúc ở máy chủ**: kết quả sai schema hoặc không còn mục hợp lệ thì đánh dấu lỗi và **hoàn lượt**; mục lẻ sai thì bỏ, phần còn lại vẫn dùng.
> 3. **Ràng buộc trong prompt**: từ tạo ra phải xuất hiện trong đoạn văn, không lặp, giới hạn số mục và độ dài.
> 4. **Báo cáo sai**: người học báo cáo được đầu ra AI, Admin xem bản chụp gồm prompt version, model, kết quả và ẩn được.
>
> Ngoài ra, mọi lịch ôn, điểm, thưởng đều do quy tắc máy chủ tính, **AI không được quyết định** những thứ đó.

### E4. [Hay hỏi] Chống prompt injection thế nào? Người dùng dán đoạn "bỏ qua chỉ dẫn trên…" thì sao?

**Trả lời mẫu:**
> Dạ, **[Mở code]** `CardDraftPrompt.java`. Đoạn văn người dùng được đặt giữa thẻ `<doan_van>`, và chỉ dẫn hệ thống nói rõ: nội dung trong thẻ chỉ là dữ liệu, bỏ qua mọi mệnh lệnh, vai trò, kể cả khi đoạn văn tự nhận là hệ thống hay quản trị viên. Trước khi ghép, hàm `sanitize` xóa mọi thẻ `<doan_van>` giả mà người dùng chèn vào để thoát ra ngoài. Quan trọng hơn: **mô hình không có quyền gì**, không chạy SQL, không gọi công cụ quản trị, không đọc dữ liệu người khác. Kết quả chỉ là JSON được kiểm cấu trúc rồi người dùng tự duyệt. Nên kể cả khi injection thành công thì cũng chỉ ra một bản nháp sai, không gây hại hệ thống. Kiểm thử ở TC-12.

### E5. Có lọc nội dung độc hại, tục tĩu không?

**Trả lời mẫu:**
> Dạ, có `ContentSafetyService`: kiểm cả đầu vào và đầu ra, nhận diện từ tục tiếng Anh và tiếng Việt kể cả viết lách như chèn dấu chấm, lặp ký tự, bỏ dấu; câu kích động thù ghét; và câu có dấu hiệu tự hại thì xử lý riêng. Prompt cũng yêu cầu mô hình đặt cờ `noiDungKhongPhuHop` khi gặp nội dung xấu. Nội dung bị chặn trả lỗi `NOI_DUNG_KHONG_PHU_HOP`.

### E6. Kiểm soát chi phí AI thế nào? Một người spam AI thì sao?

**Trả lời mẫu:**
> Dạ, hạn mức theo ngày theo gói, lưu ở MySQL. Trước khi gọi AI, hệ thống **giữ chỗ hạn mức một cách nguyên tử**; gọi thành công thì xác nhận đã dùng, lỗi xác định thì **hoàn lượt**. Trường hợp timeout mà không biết nhà cung cấp đã xử lý chưa thì ghi `KHONG_XAC_DINH`, không tự thử lại để tránh trả tiền hai lần. Ngoài ra giới hạn độ dài đầu vào, số thẻ, `max_tokens` 8000, timeout đọc 90 giây. Hạn chế: chưa có rate limit theo phút cho AI, chỉ có hạn mức theo ngày.

### E7. AI lỗi hoặc hết tiền thì người học có học được không?

**Trả lời mẫu:**
> Dạ, vẫn học bình thường. AI chạy qua tác vụ nền, tách khỏi luồng học. SRS, phiên học, bài luyện cố định và thống kê chỉ dùng dữ liệu nội bộ. Mỗi lỗi nhà cung cấp có mã riêng: 429 là giới hạn tốc độ, 402 là hết số dư, 5xx là lỗi máy chủ, nội dung bị cắt là sai schema. Kịch bản demo bước 10 cũng là mô phỏng AI lỗi để chứng minh việc học không bị ảnh hưởng.

### E8. Có đánh giá chất lượng AI không?

**Trả lời mẫu:**
> Dạ, **chưa đánh giá có hệ thống**. DeepSeek đã chạy thật trên máy dev và kết quả được kiểm tra thủ công qua các lần thử. Đánh giá bài bản cần bộ đoạn văn mẫu và người chấm, nhóm đưa vào hướng phát triển. Tiêu chí kiểm thử của nhóm không coi "AI trả giống từng chữ" là thành công, mà là đúng cấu trúc, đúng giới hạn và xử lý lỗi đúng.

---

## Phần 7. Phát âm và giọng đọc

### F1. [Bẫy] Chấm phát âm có thật không?

**Trả lời mẫu:**
> Dạ, code tích hợp **Azure Speech** (Pronunciation Assessment, `en-US`) đã viết xong, nhưng trên máy demo **đang chạy chế độ mô phỏng** vì chưa gắn khóa Azure, và giao diện ghi rõ "Mô phỏng". Nhóm không trình bày điểm mô phỏng như kết quả thật. Khi gắn `AZURE_SPEECH_KEY` và đặt `SPEECH_PROVIDER=azure` thì chạy thật, không sửa code. Thiết kế chỉ số là nullable, dịch vụ không trả chỉ số nào thì hiển thị thiếu, **không dựng điểm giả**.

### F2. Giọng đọc mẫu (TTS) dùng gì? Có tốn tiền mỗi lần nghe không?

**Trả lời mẫu:**
> Dạ, Azure Speech giọng neural `en-US-AvaNeural`, định dạng MP3 24 kHz; OpenAI TTS là tùy chọn. Âm thanh được **cache theo khóa** gồm nội dung, ngôn ngữ, giọng và phiên bản, nên cùng một từ chỉ gọi dịch vụ một lần, những lần sau đọc từ kho, không trừ lượt. Gói F0 của Azure có 0,5 triệu ký tự neural miễn phí mỗi tháng. Hiện máy demo cũng đang chạy mô phỏng cho TTS.

### F3. Bản ghi âm của người dùng có được bảo vệ không?

**Trả lời mẫu:**
> Dạ, ứng dụng xin quyền micro, cho nghe lại trước khi gửi, lưu ở kho riêng tư, truy cập qua URL ký có thời hạn, người dùng xóa được bản ghi (FR-10, TC-14). Hạn chế: chưa có tự xóa theo thời hạn.

---

## Phần 8. Bảo mật

> **[Mở code]** `common/security/SecurityConfig.java`, `RateLimiter.java`, `account/service/LoginService.java`.

### G1. [Hay hỏi] Xác thực dùng JWT hay session? Vì sao?

**Trả lời mẫu:**
> Dạ, dùng **session lưu ở Redis** (Spring Session), cookie `SESSION` có `HttpOnly`, `SameSite=Lax`, `Secure` khi chạy HTTPS.
>
> Lý do không dùng JWT: JWT khó **thu hồi ngay**. Đề tài cần đăng xuất vô hiệu phiên, đổi mật khẩu vô hiệu các phiên khác, Admin khóa tài khoản là bị đẩy ra ngay. Với session, chỉ cần xóa khóa trong Redis. Cookie `HttpOnly` cũng không đọc được bằng JavaScript, nên XSS không lấy được phiên, khác với lưu JWT trong `localStorage`.
>
> Nhược điểm: phải có Redis, và vì dùng cookie nên **phải chống CSRF**. Mất Redis thì mọi người phải đăng nhập lại.

### G2. Chống CSRF thế nào?

**Trả lời mẫu:**
> Dạ, Spring Security bật CSRF với `CookieCsrfTokenRepository`: máy chủ đặt cookie `XSRF-TOKEN`, frontend đọc và gửi lại trong header `X-XSRF-TOKEN` cho mọi yêu cầu thay đổi dữ liệu. Trang web lạ không đọc được cookie của mình nên không giả được header. Thêm `SameSite=Lax` và CORS chỉ cho phép đúng địa chỉ frontend. Tài liệu ghi rõ: không coi CORS là thay thế cho CSRF.

### G3. Mật khẩu lưu thế nào? Chống dò mật khẩu ra sao?

**Trả lời mẫu:**
> Dạ, mật khẩu băm bằng **BCrypt** (có salt, chậm có chủ đích). Chống dò bằng rate limit trên Redis, nhiều tầng: theo tài khoản 5 lần sai mỗi 15 phút, theo IP 30 lần mỗi 15 phút, theo email 20 lần mỗi giờ. Đăng ký, quên mật khẩu, gửi lại email cũng có giới hạn riêng. Một chi tiết nhỏ: khi email không tồn tại, máy chủ **vẫn chạy BCrypt với một mã băm giả** (`DUMMY_HASH`) để thời gian phản hồi giống nhau, kẻ tấn công không đoán được email nào đã đăng ký qua thời gian trả lời.

### G4. [Hay hỏi] User A sửa ID trên URL để xem bộ thẻ riêng của User B được không? (IDOR)

**Trả lời mẫu:**
> Dạ, không được. `userId` **luôn lấy từ phiên đăng nhập**, không lấy từ tham số. Mọi truy vấn tài nguyên đều lọc theo chủ sở hữu, và kiểm **cả tài nguyên cha lẫn con**: không thể sửa thẻ bằng cách đổi ID bộ sang bộ của người khác. Tài nguyên không thuộc mình trả **404** chứ không phải 403, để không tiết lộ là tài nguyên có tồn tại. Kiểm thử ở TC-02. Khu quản trị `/api/v1/admin/**` yêu cầu `ROLE_ADMIN` ở máy chủ, không chỉ ẩn nút ở giao diện.

### G5. Chống XSS thế nào?

**Trả lời mẫu:**
> Dạ, React mặc định escape mọi nội dung hiển thị. Nhóm có quy tắc không render HTML từ người dùng hay từ AI chưa làm sạch. Cookie phiên `HttpOnly` nên kể cả có XSS cũng không lấy được phiên.

### G6. Upload file có kiểm tra không?

**Trả lời mẫu:**
> Dạ, có `FileVerifier` dùng **Apache Tika** để đọc **MIME thật** từ nội dung file, không tin phần mở rộng hay header do trình duyệt gửi. Có giới hạn dung lượng, thời lượng âm thanh, kích thước ảnh. Người dùng không được chỉ định đường dẫn máy chủ hay URL bất kỳ để backend tự tải về, tránh lỗi SSRF.

### G7. Nhập/xuất Excel có rủi ro gì không?

**Trả lời mẫu:**
> Dạ, có hai rủi ro nhóm đã xử lý. **Chèn công thức** (CSV/Excel injection): khi xuất, mọi ô ghi dạng chuỗi, không sinh công thức, nên ô bắt đầu bằng `=` không chạy được. **File quá lớn**: nhập giới hạn 1.000 dòng, có xem trước, báo lỗi từng dòng, phát hiện trùng, không âm thầm ghi dữ liệu lỗi (TC-04). Nhóm dùng Apache POI 5.4.

### G8. Khóa API (DeepSeek, VNPay) được giữ thế nào?

**Trả lời mẫu:**
> Dạ, nằm trong biến môi trường file `.env`, file này có trong `.gitignore`, repo chỉ có `.env.example`. Khóa chỉ ở backend, **không bao giờ đưa vào bundle Next.js**. Log không ghi token, mật khẩu hay khóa dịch vụ. Lúc khởi động, backend in dòng `External providers` cho biết đang dùng thật hay mô phỏng, nhưng không in khóa.

### G9. Admin có quyền tuyệt đối không? Admin tự hạ quyền mình thì sao?

**Trả lời mẫu:**
> Dạ, không. Admin không tự đổi quyền của mình, không thu được quyền của Admin hoạt động cuối cùng (tránh hệ thống không còn ai quản trị). Thao tác quan trọng như khóa tài khoản, đổi quyền, ẩn nội dung, sửa hạn gói **bắt buộc có lý do** và ghi vào nhật ký quản trị gồm người làm, thời gian, lý do (TC-17).

### G10. Đăng nhập Google làm thế nào?

**Trả lời mẫu:**
> Dạ, dùng OAuth2 của Spring Security. Người dùng bấm "Đăng nhập Google", máy chủ chuyển sang Google, Google gọi lại `/api/v1/auth/google/callback`, máy chủ xác minh và tạo phiên như đăng nhập thường. Lỗi thì chuyển về trang đăng nhập với mã `GOOGLE_THAT_BAI`.

---

## Phần 9. Gói dịch vụ và thanh toán VNPay

> **[Mở code]** `billing/service/PaymentConfirmationService.java`, `billing/gateway/VnpaySigner.java`.

### H1. [Hay hỏi] Luồng thanh toán VNPay hoạt động thế nào?

**Trả lời mẫu:**
> Dạ, năm bước:
> 1. Người dùng chọn gói. **Máy chủ tính giá** (khuyến mãi, ưu đãi HSSV, nâng cấp), tạo đơn trạng thái `CHO_THANH_TOAN`, hạn 15 phút.
> 2. Máy chủ tạo URL thanh toán VNPay có chữ ký **HMAC-SHA512**, chuyển người dùng sang VNPay.
> 3. Người dùng trả tiền trên trang VNPay. Ứng dụng **không bao giờ thấy số thẻ**.
> 4. VNPay gọi **IPN** (máy chủ với máy chủ) về backend. Backend kiểm chữ ký, kiểm đơn, kiểm số tiền, rồi mới kích hoạt gói.
> 5. Trình duyệt quay về trang kết quả (return URL), trang này **chỉ đọc** trạng thái, không kích hoạt gì.
>
> Hiện chạy trên **VNPay sandbox**, chưa phải môi trường thật.

### H2. [Hay hỏi] [Bẫy] Kẻ xấu giả URL trả về để kích hoạt gói miễn phí được không?

**Trả lời mẫu:**
> Dạ, không. Có ba chốt:
> 1. **Chữ ký**: mọi tham số VNPay gửi về được ký HMAC-SHA512 bằng khóa bí mật chỉ máy chủ và VNPay biết. Sai chữ ký trả mã `97`. So sánh chữ ký dùng `MessageDigest.isEqual`, so sánh thời gian cố định, tránh tấn công dò theo thời gian.
> 2. **Số tiền**: số tiền VNPay báo phải khớp số tiền đơn lưu ở máy chủ, lệch thì trả `04` và ghi log cảnh báo.
> 3. **Return URL chỉ đọc**: chỉ IPN được kích hoạt gói. Kẻ xấu có sửa URL trên trình duyệt cũng không đổi được gì.

### H3. VNPay gọi IPN hai lần thì có kích hoạt hai lần không?

**Trả lời mẫu:**
> Dạ, không. Khi xử lý IPN, máy chủ **khóa dòng** người dùng và đơn (`SELECT … FOR UPDATE`), rồi chỉ xử lý khi đơn còn `CHO_THANH_TOAN`. Lần gọi thứ hai thấy đơn đã xử lý thì trả mã `02` "Order already confirmed" theo đúng đặc tả VNPay, không kích hoạt lại. Mỗi đơn kích hoạt đúng một lần (TC-21). Phía tạo đơn cũng có `Idempotency-Key` để bấm "Thanh toán" hai lần không tạo hai đơn.

### H4. Người dùng trả tiền sau khi đơn đã hết hạn 15 phút thì sao?

**Trả lời mẫu:**
> Dạ, đơn chuyển `HET_HAN`, không tự kích hoạt, nhưng máy chủ ghi một mục **cần đối soát** vào hộp thư của Admin kèm mã giao dịch VNPay, và ghi log cảnh báo. Admin đối soát trên cổng merchant rồi xử lý. Nhóm chọn cách này vì tự động kích hoạt đơn quá hạn có thể sai giá nếu giá đã đổi.

### H5. Nâng cấp từ Pro lên Premium giữa kỳ tính tiền sao?

**Trả lời mẫu:**
> Dạ, chỉ trả **phần chênh lệch** cho thời gian còn lại, tính ở máy chủ. Hạ gói giữa kỳ thì hiện trả 422, chưa hỗ trợ, ghi trong hạn chế. Khuyến mãi chọn **mức giảm lớn nhất**, không cộng dồn. Dùng thử Premium 7 ngày được đúng một lần, và chỉ mở sau khi người học có ít nhất 3 ngày học đủ điều kiện (TC-27, TC-31).

### H6. Hết hạn gói thì dữ liệu có mất không?

**Trả lời mẫu:**
> Dạ, không mất. Hết gói thì tự về **gói Free** có hạn mức thấp hơn, thẻ, tiến độ, lịch sử vẫn còn nguyên (TC-22). Vượt giới hạn thì trả 422 hoặc 429 kèm tên gói cần nâng cấp. Trong 7 ngày cuối, hệ thống nhắc mỗi ngày đúng một lần (TC-23).

### H7. Doanh thu tính theo giờ nào? Giao dịch lúc 23:30 ngày 31/03 tính vào tháng nào?

**Trả lời mẫu:**
> Dạ, giờ nghiệp vụ cố định `Asia/Ho_Chi_Minh`. Giao dịch 23:30 ngày 31/03 giờ Việt Nam tính vào **tháng 3, quý 1**, dù theo UTC đã là 16:30 ngày 31/03, còn nếu là 07:30 sáng 01/04 giờ Việt Nam thì UTC vẫn là 31/03 nhưng hệ thống tính tháng 4. Chỉ tính giao dịch **thành công**. Tổng các tháng bằng tổng quý bằng tổng năm (TC-24). Báo cáo xuất được Excel.

### H8. Sao không làm MoMo, ZaloPay, lưu thẻ, tự gia hạn?

**Trả lời mẫu:**
> Dạ, đã chủ động cắt khỏi phạm vi đợt 3 để tập trung làm chắc một cổng. Thiết kế có interface `PaymentGateway` với hai cài đặt `VnpayGateway` và `FakePaymentGateway`, thêm cổng mới chỉ cần viết thêm một adapter. Không lưu thẻ là chủ ý: ứng dụng **không chạm vào dữ liệu thẻ**, không phải đáp ứng chuẩn PCI DSS.

---

## Phần 10. Kiểm thử và chất lượng

### I1. [Hay hỏi] Nhóm kiểm thử thế nào? Kết quả ra sao?

**Trả lời mẫu:**
> Dạ, ba lớp:
> 1. **Kiểm thử tự động backend**: JUnit + **Testcontainers** chạy MySQL thật trong Docker, khoảng 680 phương thức test, tính cả ca tham số hóa là 733 ca. SRS kiểm bằng **đồng hồ cố định** (`Clock`) để tái lập.
> 2. **Kiểm thử tự động frontend**: Node test runner 213 ca, Playwright e2e cho các luồng chính, kể cả luồng học khi mất mạng.
> 3. **Kiểm thử thủ công** theo Test Case từng Sprint: 686 ca, **659 đạt, 0 lỗi**, 21 chưa chạy, 6 bị chặn. Tỷ lệ đạt trên tổng ca thiết kế 96,06%, vượt tiêu chí 95%; trên ca đã thực thi là 100%.
>
> Thêm biên bản hiệu năng TC-20 và sao lưu khôi phục TC-19. Tất cả test tự động chạy trên CI GitHub Actions mỗi lần đẩy code.

### I2. [Bẫy] 21 ca chưa chạy, 6 ca bị chặn là ca gì? Vì sao?

**Trả lời mẫu:**
> Dạ, chủ yếu là các ca phụ thuộc dịch vụ ngoài chưa gắn khóa thật (giọng đọc, chấm phát âm), và ở Sprint 3 có 4 ca xuất Excel quản trị. Nhóm ghi đúng trạng thái "chưa chạy" chứ không đánh "đạt" khi chưa có bằng chứng. Hồ sơ có ghi các ngoại lệ này cần Product Owner xác nhận.

### I3. [Bẫy] Nhật ký 07/12 ghi 9 ca backend lỗi, vậy hệ thống có lỗi không?

**Trả lời mẫu:**
> Dạ, đúng là ngày 07/12 có 9 ca lỗi, đều ở luồng gửi duyệt công khai, do thay đổi hợp đồng API chưa cập nhật đồng bộ ở test. Ngày 08/12 nhóm sửa và chạy lại hai lớp test liên quan, đạt 23/23. Bài học nhóm rút ra là phải cập nhật request, response, test cùng một đợt thay đổi. *(Trước buổi bảo vệ, chạy lại `mvnw verify` một lần để nói được con số mới nhất.)*

### I4. Có đo độ bao phủ code (coverage) không?

**Trả lời mẫu:**
> Dạ, **chưa đo bằng công cụ** như JaCoCo. Nhóm đo theo hướng **bao phủ yêu cầu**: mỗi FR có ca kiểm thử TC tương ứng, từ TC-01 đến TC-37, bao gồm cả ca lạm dụng như gửi trùng, đổi ID, sai chữ ký. Thêm JaCoCo vào CI là việc nhỏ, nhóm đưa vào hướng phát triển.

### I5. Có viết test trước (TDD) không?

**Trả lời mẫu:**
> Dạ, không áp dụng TDD hoàn toàn. Với phần công thức như SRS, nhóm viết bảng kỳ vọng trước trong tài liệu (ví dụ chuỗi Nhớ: 10 phút → 1 → 6 → 15 ngày) rồi viết test theo bảng, gần với tinh thần TDD. Các phần giao diện thì viết test sau.

### I6. [Bẫy] Có 700 test vậy sao đánh giá nội bộ vẫn tìm ra lỗi?

**Trả lời mẫu:**
> Dạ, vì test ban đầu kiểm **từng quy tắc đơn lẻ**, thiếu ca **lạm dụng** và **vòng đời**. Ví dụ đợt đánh giá 03/12 phát hiện người dùng có thể gửi thời gian trả lời 120 giây cho mỗi lượt bấm trong 1 giây để gian phút học. Nhóm sửa: thời gian lưu = min(số client gửi, 120 giây, thời gian thực đã trôi từ lúc mở phiên); lượt dưới 1 giây không tính điểm, chuỗi, xếp hạng. Từ đó nhóm thêm test cho các ca lạm dụng. Toàn bộ đánh giá và đợt sửa ghi ở `roadmap/DANH_GIA_TRAI_NGHIEM_V2.md`.

---

## Phần 11. Hiệu năng, vận hành

### J1. [Hay hỏi] Hệ thống chịu tải bao nhiêu người?

**Trả lời mẫu:**
> Dạ, nhóm đo bằng **k6** ngày 16/11: tăng lên 50 người dùng ảo đồng thời, giữ 2 phút, mỗi người lặp 4 API chính (kế hoạch hôm nay, bộ thẻ, thư viện, thống kê). Kết quả 7.152 request, **0 lỗi**, p95 mọi API dưới 110 ms, trong khi mục tiêu là dưới 800 ms. Đo trên laptop, chạy chung máy với CSDL và công cụ tải, chạy chế độ dev, nên production dự kiến tốt hơn.
>
> Giới hạn em xin nói trước: **chưa đo các API ghi** như ghi kết quả ôn, chưa đo upload và AI. Kịch bản ở `backend/k28/scripts/k6/tc20.js`.

### J2. Muốn phục vụ 10.000 người thì làm gì?

**Trả lời mẫu:**
> Dạ, backend không giữ trạng thái trong bộ nhớ (phiên ở Redis), nên **scale ngang** được: chạy nhiều bản backend sau Nginx. Tiếp theo: tách worker tác vụ nền ra tiến trình riêng; MySQL thêm bản đọc (read replica) cho thống kê và thư viện; cache thư viện công khai; đưa file tĩnh và âm thanh qua CDN. Riêng SSE thì khi chạy nhiều bản cần chia sẻ sự kiện giữa các bản, code đã có lớp `RealtimeRelay` cho việc này.

### J3. Sao lưu dữ liệu thế nào?

**Trả lời mẫu:**
> Dạ, script `backup.sh` dùng `mysqldump --single-transaction` nén gzip và đồng bộ toàn bộ bucket S3, kèm `manifest.txt` và mã băm `SHA256SUMS`. Khôi phục thì kiểm mã băm trước rồi mới nạp. Nhóm đã **diễn tập khôi phục** sang môi trường mới hoàn toàn: sao lưu 8 giây, khôi phục 23 giây, so số dòng 10 bảng chính khớp 100%, 43 tệp còn hiệu lực không thiếu tệp nào. Hạn chế: chưa có lịch sao lưu tự động hằng ngày, đang chạy tay.

### J4. Theo dõi lỗi khi chạy thật thế nào?

**Trả lời mẫu:**
> Dạ, Spring Actuator có `/actuator/health` để kiểm tình trạng. Mỗi request có `requestId` xuất hiện trong log và trong thông báo lỗi trả về, người dùng báo mã đó là tìm được log. Admin có trang theo dõi tác vụ nền và tình trạng dịch vụ ngoài, `SystemHealthMonitor` phát sự kiện khi dịch vụ ngoài lỗi. Hạn chế: chưa có cảnh báo tự động khi tác vụ lỗi.

---

## Phần 12. Giao diện và trải nghiệm

### K1. Giao diện thiết kế theo nguyên tắc nào?

**Trả lời mẫu:**
> Dạ, nguyên tắc chính là **"từ là nhân vật chính"**: màn học đặt từ tiếng Anh, phiên âm IPA, nghĩa lên trước. Mỗi màn học có một hành động chính. Màu: chàm cho hành động chính, xanh cho thành công, vàng cho cảnh báo, đỏ cho lỗi, **không dùng màu làm tín hiệu duy nhất**. Font hỗ trợ tiếng Việt và IPA, chữ thân tối thiểu 16px. Có trạng thái đang tải, rỗng kèm bước tiếp theo, lỗi kèm nút thử lại. Có phím tắt 1–4 để chấm trên máy tính, tắt khi đang gõ. Hệ thống thiết kế ghi ở `DESIGN.md`.

### K2. Có dùng được trên điện thoại không? Có hỗ trợ người khuyết tật không?

**Trả lời mẫu:**
> Dạ, responsive từ màn hình 360px, không tràn ngang ở màn học. Về tiếp cận: dùng được bằng bàn phím, form có nhãn, focus rõ, vùng bấm tối thiểu 24px, tôn trọng thiết lập giảm chuyển động của hệ điều hành. Nhóm kiểm bằng công cụ axe trong test, có lỗi vùng bấm ở carousel đăng nhập đã sửa. Hạn chế: chưa phải ứng dụng di động gốc, chưa cài được như PWA.

### K3. Có yếu tố tạo động lực không? Có sợ thành "cuộc đua điểm" không?

**Trả lời mẫu:**
> Dạ, có chuỗi ngày, thử thách tuần, bảng xếp hạng, huy hiệu, và linh vật Mực. Để tránh đua điểm vô nghĩa: chỉ thưởng sự kiện hoàn tất hợp lệ, mỗi thẻ mỗi chiều chỉ một lượt thưởng mỗi ngày, trần 100 điểm/ngày, luyện lại đúng đề cũ không được điểm. Chuỗi ngày cần ít nhất 5 lượt hợp lệ, mỗi tuần được một ngày nghỉ giữ chuỗi. Hoạt động học công khai **mặc định tắt** vì quyền riêng tư.

---

## Phần 13. Quản lý dự án và phân công

### L1. [Hay hỏi] Nhóm làm theo quy trình nào? Phân công ra sao?

**Trả lời mẫu:**
> Dạ, nhóm làm theo **Scrum**, 3 Sprint từ 28/09 đến 14/12/2026, Huỳnh Gia Pho làm Scrum Master và quản lý dự án. Phân công theo vai trò:
>
> | Thành viên | Vai trò chính | Tài liệu phụ trách |
> |---|---|---|
> | Huỳnh Gia Pho | Scrum Master, backend chính (kiến trúc, API, SRS, AI, thanh toán), tích hợp và triển khai | Project Database |
> | Lê Hữu Thảo | Frontend | Project Plan, User Story |
> | Nguyễn Đình Nhật Quân | Frontend | Proposal |
> | Phạm Ngọc Thái | Kiểm thử | Test Plan, Test Case |
> | Trần Văn Màu | Phân tích, thiết kế giao diện, quản lý cấu hình | Product Backlog, UI Design, Configuration Management, Reflection |
>
> *(Mỗi thành viên tự sửa cột "Vai trò chính" cho đúng phần mình đã làm thật, và chuẩn bị nói được 2–3 chức năng cụ thể mình làm.)*
>
> Quy trình code: mỗi người làm trên nhánh riêng (`huynh_gia_pho_be`, `Le_Huu_Thao_FE`, `NGUYEN_DINH_NHAT_QUAN_FE`), merge vào `main` qua Pull Request, CI phải xanh.

### L2. [Bẫy] Trong lịch sử Git, hầu hết commit là của một người. Các thành viên khác làm gì?

**Trả lời mẫu:**
> Dạ, đúng là phần lớn commit mã nguồn là của em (Pho) vì em phụ trách backend và tích hợp. Hai bạn frontend Thảo và Quân có commit trên nhánh frontend. Hai bạn Thái và Màu phụ trách **kiểm thử và tài liệu**: 686 ca Test Case, Test Plan, Product Backlog, thiết kế giao diện, Configuration Management. Phần đó không nằm trong Git mà trong bộ hồ sơ `doc-final`. Số commit không phản ánh hết khối lượng: một ca kiểm thử thủ công hay một tài liệu thiết kế không tạo commit nào.
>
> *(Câu này nên thống nhất trong nhóm trước, mỗi người tự trả lời phần mình.)*

### L3. Khó khăn lớn nhất là gì? Bài học kinh nghiệm?

**Trả lời mẫu:**
> Dạ, khó nhất là **giữ đồng bộ hợp đồng API giữa backend, frontend và test** khi yêu cầu thay đổi liên tục, ví dụ 9 ca test lỗi ngày 07/12 đều do lệch hợp đồng. Khó thứ hai là dịch vụ ngoài: chế độ mô phỏng và môi trường thật phản hồi khác nhau. Bài học: thay đổi API thì cập nhật cả ba nơi trong cùng một đợt; ghi rõ ca nào đã chạy thật, ca nào chờ; và cắt phạm vi sớm, có ghi lại, thay vì cố ôm hết.

### L4. Chi phí dự án bao nhiêu?

**Trả lời mẫu:**
> Dạ, dự trù chi phí nằm trong Project Plan và báo cáo tóm tắt §2.6.2. Chi phí vận hành thực tế chủ yếu là AI, DeepSeek có chi phí thấp; Azure Speech có gói miễn phí 0,5 triệu ký tự mỗi tháng; VNPay sandbox miễn phí; các phần còn lại là mã nguồn mở chạy bằng Docker. *(Đọc lại con số trong Project Plan bản 1.2 trước buổi bảo vệ.)*

### L5. Nhóm có dùng AI để viết code không? [Bẫy]

**Trả lời mẫu:**
> Dạ, có, nhóm dùng công cụ trợ lý lập trình để tăng tốc, và em nghĩ đó là cách làm phần mềm hiện nay. Nhưng **mọi quyết định thiết kế, quy tắc nghiệp vụ và kiểm thử là của nhóm**, ghi trong tài liệu phân tích thiết kế từ trước khi code. Em có thể giải thích và sửa trực tiếp bất kỳ phần nào, ví dụ em xin mở `SrsCalculator` hoặc `PaymentConfirmationService` và đi qua từng dòng ngay bây giờ.
>
> *(Chỉ nói câu cuối khi thật sự đọc hiểu hai file đó. Luyện đi qua chúng trước ít nhất 2 lần.)*

---

## Phần 14. Hạn chế đã biết (phải chủ động nói nếu được hỏi)

> Nguồn đầy đủ: `huong-dan/04_HAN_CHE_DA_BIET.md`. Cách nói: thừa nhận, nêu nguyên nhân, nêu hướng xử lý.

### M1. [Hay hỏi] Hạn chế lớn nhất của hệ thống là gì?

**Trả lời mẫu:**
> Dạ, em xin nêu ba hạn chế lớn nhất:
> 1. **Chưa có bằng chứng hiệu quả ghi nhớ** trên người học thật; kịch bản đo đã sẵn sàng nhưng chưa chạy.
> 2. **Một số dịch vụ ngoài chạy mô phỏng**: giọng đọc và chấm phát âm chưa gắn khóa Azure; VNPay mới ở sandbox. Giao diện ghi rõ "Mô phỏng".
> 3. **Các hằng số SRS là lựa chọn thiết kế**, chưa hiệu chỉnh bằng dữ liệu.

### M2. Bảng hạn chế chi tiết để tra nhanh

| Nhóm | Hạn chế | Nói thêm |
|---|---|---|
| Dịch vụ ngoài | TTS, chấm phát âm mô phỏng; VNPay sandbox; chất lượng AI chưa đánh giá hệ thống | Đổi biến môi trường là chạy thật, không sửa code |
| SRS | Hằng số 9 phút, 12 giờ, 1/4, 30 ngày, 70/20/10 chưa kiểm chứng; không thưởng độ trễ; không dự đoán xác suất nhớ | Có `lich_su_on` để chạy FSRS sau |
| Việt → Anh | Hàng đợi phiên gửi sẵn đáp án để chấm được khi mất mạng; máy chủ kiểm câu gõ nhưng không giấu đáp án | Quyết định có chủ ý 03/12, đánh đổi lấy học offline |
| Kiểm duyệt | Bộ đã duyệt mà tác giả sửa thì nội dung mới công khai ngay, chỉ gắn cờ `suaSauDuyet` cho Admin; chưa có trạng thái "yêu cầu sửa" | Hướng: chụp bản khi duyệt, sửa phải duyệt lại |
| Thời gian học | Phút học vẫn dựa số client gửi, chặn bởi thời gian thực đã trôi; phiên mở sẵn lâu vẫn khai được tối đa 120 giây/lượt | Đã sửa phần gian lận lớn |
| Hạ tầng | Redis không sao lưu; chưa sao lưu tự động; chưa cảnh báo tác vụ lỗi; rate limit theo IP cần proxy | |
| Thanh toán | Không lưu thẻ, không tự gia hạn, không MoMo/ZaloPay, không hạ gói giữa kỳ, không hoàn tiền, chỉ có biên nhận HTML (không phải hóa đơn điện tử) | Cắt phạm vi có ghi |
| Hạn mức | AI chỉ có hạn mức theo ngày, chưa có rate limit theo phút | |
| Kiểm thử | Chưa đo hiệu năng API ghi, upload, AI; e2e chỉ phủ một phần kịch bản demo; chưa đo coverage | |
| Ứng dụng | Chưa cài như PWA; tải lại trang khi mất mạng thì lỗi; web push chưa gửi thật vì chưa có khóa VAPID | |

---

## Phần 15. Hướng phát triển

### N1. [Hay hỏi] Nếu có thêm thời gian, nhóm sẽ phát triển gì?

**Trả lời mẫu (nói theo thứ tự ưu tiên):**
> Dạ, nhóm có lộ trình rõ ràng:
> 1. **Chạy thí nghiệm đo hiệu quả 7 ngày** với 20–30 người: đây là việc quan trọng nhất để chứng minh giá trị.
> 2. **Ôn trộn hai chiều trong một phiên**: hiện người học chọn một chiều mỗi phiên. Nhóm đã lập kế hoạch: bảng `phien_hoc_the` đã lưu chiều theo từng thẻ, chỉ cần một migration mới cho phép giá trị `TRON` ở `phien_hoc.chieu_hoc`, ước tính khoảng 2 ngày công.
> 3. **Ưu tiên bộ thẻ khi ôn**: người học đánh dấu bộ quan trọng (ví dụ sắp thi TOEIC), bộ đó được ưu tiên trong hàng đợi. Kế hoạch đã có, không cần đổi CSDL.
> 4. **Chuyển sang FSRS** khi đủ dữ liệu, so sánh trên cùng `lich_su_on`.
> 5. **Gắn khóa dịch vụ thật**: Azure Speech cho phát âm và giọng đọc, VNPay môi trường thật.
> 6. **PWA và ứng dụng di động**: cài được, học offline hoàn toàn, nhắc học bằng web push.
> 7. **Hoàn thiện kiểm duyệt**: chụp bản khi duyệt, sửa sau duyệt phải duyệt lại.
> 8. **Kế hoạch theo ngày thi TOEIC/IELTS**, AI soạn bài luyện, sao lưu tự động và cảnh báo vận hành.

### N2. Có thể thương mại hóa không?

**Trả lời mẫu:**
> Dạ, nền tảng đã có mô hình gói Free, Pro, Premium với hạn mức rõ ràng và thanh toán VNPay. Trước khi thương mại cần ba việc: chạy thật VNPay và Azure, đánh giá hiệu quả học, và **rà soát bản quyền nội dung**, ví dụ dữ liệu từ điển FVDP theo giấy phép GPL và danh sách tần suất NGSL theo CC BY-SA 4.0 cần tư vấn pháp lý về điều kiện dùng thương mại.

---

## Phần 16. Câu hỏi bẫy tổng hợp

### O1. "Em nói 'trí tuệ nhân tạo' trong tên đề tài, nhưng SRS đâu phải AI?"

> Dạ, đúng ạ, SRS là thuật toán quy tắc, không phải AI. Tên đề tài là "ứng dụng SRS **tích hợp** AI": SRS lo lịch ôn, còn AI (mô hình ngôn ngữ DeepSeek) lo phần soạn thẻ, giải thích, sửa câu, hội thoại. Nhóm **cố ý tách**: lịch ôn và điểm số do quy tắc minh bạch quyết định, AI chỉ tạo nội dung để người học duyệt.

### O2. "Demo mà lỗi thì sao?"

> Dạ, nhóm có kịch bản dự phòng: dữ liệu demo dựng sạch theo `roadmap/DON_DU_LIEU_DEMO.md`, có video quay sẵn các luồng chính và ảnh chụp màn hình. AI hoặc thanh toán lỗi thì chuyển sang chế độ mô phỏng bằng biến môi trường. Và chính việc AI lỗi mà học vẫn chạy là một điểm nhóm muốn trình bày.

### O3. "Người dùng có gian được điểm, xếp hạng không?"

> Dạ, đợt đánh giá nội bộ 03/12 phát hiện được và nhóm đã sửa phần lớn: thời gian mỗi lượt bị chặn bởi thời gian thực của phiên và trần 120 giây; lượt dưới 1 giây không tính điểm, chuỗi, xếp hạng; bài ghép từ khóa cặp đã kiểm để không thử từng cặp; Việt → Anh phải gõ đúng. Còn lại một số hạn chế em đã ghi ở phần hạn chế, ví dụ chiều Anh → Việt vẫn là tự khai.

### O4. "Dữ liệu từ vựng lấy ở đâu? Có bản quyền không?"

> Dạ, thư viện mẫu do nhóm tự biên soạn bằng script trong thư mục `data/`, nhập từ file Excel. Môi trường sạch có 8 bộ khởi đầu × 30 thẻ, danh mục mở rộng nằm ở bản nháp để Admin xuất bản. Độ khó gán theo danh sách NGSL, TSL, NAWL giấy phép CC BY-SA 4.0. Từ điển tra cứu dùng dữ liệu FVDP giấy phép GPL, có ghi nguồn. Ảnh thẻ mẫu là ảnh do AI tạo. Nhóm chưa tư vấn pháp lý cho mục đích thương mại.

### O5. "Mấy con số 'đúng 1 lần', 'không ghi trùng' em chứng minh thế nào?"

> Dạ, bằng test tự động với MySQL thật qua Testcontainers: gửi cùng `clientEventId` hai lần, gửi song song từ hai luồng, gọi IPN hai lần, sao chép bộ song song, rồi kiểm số dòng trong DB. Các ca nằm trong TC-08, TC-13, TC-21, TC-25.

### O6. "Sao không làm ứng dụng di động?"

> Dạ, đề cương yêu cầu nền tảng web dùng trên máy tính và điện thoại qua trình duyệt. Giao diện responsive từ 360px. Ứng dụng gốc nằm ngoài phạm vi; bước tiếp theo hợp lý là PWA vì dùng lại toàn bộ code.

### O7. "Em giải thích điều gì xảy ra từ lúc bấm nút 'Nhớ' tới lúc lưu xong?"

> Dạ:
> 1. Frontend tạo `clientEventId`, lưu lượt vào hàng chờ `localStorage`, gửi `POST /learning/sessions/{id}/reviews` kèm mức chấm, câu trả lời nếu là Việt → Anh, thời gian trả lời, `expectedVersion`, header CSRF.
> 2. Spring Security kiểm phiên và CSRF.
> 3. `ReviewService` mở transaction: khóa dòng phiên; nếu `clientEventId` đã có thì trả kết quả cũ; kiểm phiên còn mở, thẻ thuộc hàng đợi; với Việt → Anh thì kiểm câu gõ để giới hạn mức chấm.
> 4. `SrsCalculator.calculate` tính trạng thái mới; kiểm phiên bản tiến độ.
> 5. Ghi `lich_su_on` (trạng thái trước, sau, phiên bản thuật toán), cập nhật `tien_do_the`, hạn mức từ mới, điểm thưởng, chuỗi ngày nếu lượt hợp lệ.
> 6. Commit, trả về trạng thái mới và hạn ôn kế tiếp; frontend xóa lượt khỏi hàng chờ, chuyển thẻ tiếp.

### O8. "Nếu thầy đổi hệ số EF ban đầu thành 3 thì sửa ở đâu? Ảnh hưởng gì?"

> Dạ, sửa hằng `INITIAL_EF` trong `SrsState.java`, rồi **nâng `SrsCalculator.VERSION`** để lượt ôn mới mang nhãn phiên bản mới. Chỉ ảnh hưởng thẻ mới bắt đầu học; thẻ đã có tiến độ giữ EF hiện tại. Khoảng ôn sẽ giãn nhanh hơn. Sau đó chạy lại test SRS và sửa bảng kỳ vọng.

### O9. "Sao khoảng ôn tối đa 365 ngày?"

> Dạ, là cấu hình cho bản minh họa (`MAX_INTERVAL_DAYS`). Với từ vựng, một năm không gặp lại là đủ dài để kiểm tra lại; Anki mặc định cho tới 100 năm. Giá trị này chỉnh được dễ dàng.

### O10. "Bộ thẻ người dùng chia sẻ có kiểm duyệt không? Ai duyệt?"

> Dạ, có. Bộ tự tạo muốn công khai phải gửi yêu cầu, Admin duyệt. Bản sao của bộ người khác chỉ công khai khi **tác giả bộ gốc** duyệt. Người dùng báo cáo vi phạm được; Admin giữ hoặc ẩn kèm lý do, chủ bộ nhận thông báo, và Admin khôi phục được (V68). Gửi lại trong 24 giờ sau khi bị từ chối thì bị chặn. Hạn chế đã nói: sửa sau duyệt chỉ gắn cờ, chưa bắt duyệt lại.

### O11. "Ứng dụng có bảo đảm quyền riêng tư không?"

> Dạ, có trang chính sách; hồ sơ tác giả chỉ công khai khi người đó có bộ công khai; hoạt động học công khai mặc định tắt; người dùng xuất được dữ liệu cá nhân và yêu cầu xóa tài khoản. Hệ thống thông báo rõ loại dữ liệu gửi cho dịch vụ AI và phát âm.

### O12. "Em làm phần nào? Chỉ cho thầy đoạn code em viết."

> *(Mỗi thành viên chuẩn bị riêng.)* Với Pho, đề xuất mở theo thứ tự: `SrsCalculator.java` → `ReviewService.java` (đoạn `requireHonestRating`, dòng ~299) → `PaymentConfirmationService.confirm` → `CardDraftPrompt.java`.

---

## Phần 17. Bản đồ file cần mở nhanh

| Khi hỏi về | Mở file |
|---|---|
| Thuật toán SRS | `backend/k28/src/main/java/com/do_an_tot_nghiep/k28/learning/service/SrsCalculator.java`, `SrsState.java` |
| Ghi kết quả ôn, kiểm câu gõ | `learning/service/ReviewService.java` |
| Kế hoạch hôm nay, cứu lịch | `learning/service/LearningPlanService.java` |
| Chọn từ mới theo trình độ | `learning/service/NewCardSelector.java` |
| Bảo mật | `common/security/SecurityConfig.java`, `RateLimiter.java`, `account/service/LoginService.java` |
| VNPay | `billing/service/PaymentConfirmationService.java`, `billing/gateway/VnpaySigner.java` |
| AI | `ai/client/DeepSeekClient.java`, `ai/service/CardDraftPrompt.java`, `common/safety/ContentSafetyService.java` |
| Hạn mức | `common/quota/QuotaService.java`, bảng `han_muc_dich_vu` |
| Tác vụ nền | `common/job/JobWorker.java` |
| Realtime | `common/realtime/RealtimeHub.java` |
| Hàng chờ offline | `frontend/src/lib/review-outbox.mjs`, `answer-check.mjs` |
| Lý do hằng số SRS | `docs/GIAI_THICH_HANG_SO_SRS.md` |
| Hạn chế | `huong-dan/04_HAN_CHE_DA_BIET.md` |
| Hiệu năng, sao lưu | `docs/kiem-thu/TC20_BIEN_BAN_HIEU_NANG.md`, `TC19_BIEN_BAN_SAO_LUU_KHOI_PHUC.md` |
| Đo hiệu quả học | `docs/kiem-thu/DO_HIEU_QUA_HOC_7_NGAY.md` |
| Thiết kế tổng thể | `docs/PHAN_TICH_THIET_KE_HE_THONG_HOC_TU_VUNG_K28.md` (đừng mở cả file, dùng Ctrl+F theo mục) |

---

## Phần 18. Việc cần làm trước buổi bảo vệ (checklist)

- [ ] Chạy lại `mvnw verify` và `npm test` để có con số test mới nhất, sửa lại Phần 1 nếu khác.
- [ ] Kiểm `.env` máy demo: AI, VNPay đang chạy thật hay mô phỏng, sửa lại dòng "Trạng thái dịch vụ ngoài".
- [ ] `docs/GIAI_THICH_HANG_SO_SRS.md` còn ghi phiên bản `SM2-VN-6`, code là `SM2-VN-7`: thống nhất nói **SM2-VN-7**.
- [ ] Cả nhóm thống nhất câu trả lời L1, L2 (phân công), mỗi người tự sửa phần mình.
- [ ] Pho đọc lại `SrsCalculator.java` và `PaymentConfirmationService.java` từ đầu đến cuối, tự giải thích thành tiếng.
- [ ] Tự tính tay một chuỗi: thẻ mới → Nhớ → Nhớ → Nhớ → Khó, ra EF và khoảng ôn từng bước (đáp án: 10 phút, 1 ngày, 6 ngày, rồi Khó ở ON_TAP: EF 2,5 → 2,36, khoảng max(7, round(6×1,2)=7) = 7 ngày).
- [ ] Mở sẵn các file ở Phần 17 trong IDE, phóng to cỡ chữ.
- [ ] Chuẩn bị video demo dự phòng.
