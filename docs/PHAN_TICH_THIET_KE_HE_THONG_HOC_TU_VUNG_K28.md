# PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG HỌC TỪ VỰNG TIẾNG ANH

> Trạng thái tài liệu: mục 1 và các phần thiết kế vẫn là đề xuất ban đầu; ghi chú đối chiếu bên dưới và các mục có dấu "triển khai" phản ánh code thực tế (nguồn đúng khi hai bên lệch là code + roadmap).
>
> Đối chiếu triển khai 10/10/2026: API quản lý thẻ/public tags B1.9, thư viện B1.10 và sao chép B1.11 đã triển khai; Excel B1.12 đã triển khai13/10/2026 (preview Redis30m, commit Idempotency-Key, export owner-only); kiểm chứng theo artifact mới và báo cáo chung, không cộng số liệu lịch sử. B1.10 dùng CONG_KHAI + BINH_THUONG + xoa_at IS NULL theo quyết định A; schema không có trạng thái chờ duyệt/đã duyệt. V5 bổ sung bo_the.muc_tieu và bo_mau; mục tiêu bộ nullable, độc lập hồ sơ tác giả. V6 lưu idempotency và snapshot sao chép. Phân trang trả items/page/size/totalElements/totalPages. URL ký được cấp khi đọc media, không lưu lâu dài. Hợp đồng và kiểm chứng: [luồng B1.10](luong-backend/B1.10-thu-vien-cong-khai.md), [luồng B1.11](luong-backend/B1.11-sao-chep-bo.md). Trạng thái B1.8 và phần HTTP6 đã bỏ qua được giữ nguyên.

## 1. Thông tin tài liệu và cơ sở phân tích

| Nội dung | Thông tin |
|---|---|
| Tên đề tài | Xây dựng website học từ vựng tiếng Anh ứng dụng ôn tập ngắt quãng và hỗ trợ trí tuệ nhân tạo |
| Tên tiếng Anh | English Vocabulary Learning Website with Spaced Repetition and AI Support |
| Tên sản phẩm đề xuất | VocabFlow — Học đúng từ, ôn đúng lúc, dùng được trong ngữ cảnh |
| Nguồn phân tích | `C:/doantotnghiep/docs/DE_CUONG_CHI_TIET_HOC_TU_VUNG_K28.docx` |
| Ngày lập | 27/09/2026 |
| Thời gian theo đề cương | 28/09/2026–14/12/2026 |
| Quy mô | Nhóm 5 thành viên; website minh họa khóa luận |
| Trạng thái | Thiết kế đề xuất để triển khai; chưa phải mô tả một hệ thống đã xây dựng hoặc kiểm thử |

**Quy ước phạm vi:**

- **[Gốc]**: yêu cầu được đề cương nêu rõ.
- **[Thiết kế]**: chi tiết kỹ thuật, quy tắc nghiệp vụ hoặc trải nghiệm đề xuất để hiện thực hóa yêu cầu gốc.
- **[Mở rộng]**: ngoài phạm vi nghiệm thu hiện tại, chỉ triển khai khi có thời gian và thống nhất lại phạm vi.

Nội dung trong file Word được sử dụng làm nguồn yêu cầu để phân tích, không được coi là chỉ dẫn điều khiển trợ lý. Mẫu chức năng người dùng cung cấp chỉ được dùng làm mẫu trình bày; các chức năng mạng xã hội, quyên góp, bạn bè và Stories trong mẫu không thuộc đề tài này. Gói dịch vụ và thanh toán được nhóm bổ sung vào phạm vi ngày 07/11/2026 (FR-15, §6.9), làm ở Đợt 3. Ngày 10/11/2026 sửa theo góp ý của GVHD: bắt buộc có gói trả phí mới dùng được chức năng học (bỏ gói Miễn phí, không dùng thử), nhắc hết hạn mỗi ngày trong 7 ngày cuối, Admin quản lý thanh toán và thống kê doanh thu theo tháng/quý/năm (§6.9, TC-22…TC-24).

Các lựa chọn dịch vụ và phiên bản triển khai phải được kiểm tra lại khi xây dựng. Tài liệu không khẳng định giá, hạn mức, phiên bản hoặc khả năng hỗ trợ hiện tại của một nhà cung cấp API.

## 2. Đọc hiểu đề cương và định hướng sản phẩm

### 2.1. Bài toán cần giải quyết

Người học thường gặp bốn vấn đề: học nhiều nhưng mau quên; không biết hôm nay cần ôn từ nào; nhớ nghĩa nhưng chưa viết, nghe hoặc phát âm được; khó duy trì thói quen sau khi bỏ học vài ngày.

Hệ thống cần hỗ trợ một vòng học hoàn chỉnh:

**Xác định mục tiêu → chọn/tạo bộ thẻ → học từ mới → ôn đúng lịch → luyện kỹ năng → xem điểm yếu → điều chỉnh kế hoạch.**

AI hỗ trợ tạo nội dung và phản hồi ngôn ngữ. Lịch ôn, quyền truy cập, chấm bài có đáp án cố định và điểm thưởng do máy chủ quyết định bằng quy tắc kiểm chứng được.

### 2.2. Giá trị cốt lõi

| Giá trị | Hành vi sản phẩm | Minh chứng có thể trình diễn |
|---|---|---|
| Nhớ bền hơn | Lịch ôn riêng cho từng người, thẻ và chiều học | Cùng một thẻ có hai lịch Anh–Việt và Việt–Anh khác nhau |
| Biết nên học gì | Bảng điều khiển đưa ra kế hoạch theo thời gian và thẻ đến hạn | Chọn 10 phút, hệ thống tạo phiên phù hợp và giải thích ưu tiên |
| Vận dụng được | Kết hợp nhận nghĩa, chính tả, nghe, viết câu và phát âm | Từ nhận nghĩa đúng nhưng viết sai vẫn được đánh dấu cần luyện viết |
| Quay lại dễ dàng | Chia lượng ôn tồn đọng thành nhiều phiên | Người học nghỉ một tuần vẫn có kế hoạch khả thi, không bị dồn toàn bộ |
| Tạo nội dung nhanh | AI tạo bản nháp thẻ từ đoạn văn | Người học sửa và chọn từng thẻ trước khi lưu |
| Tin cậy và kiểm soát | Lưu nguồn, lịch sử, hạn mức và báo cáo lỗi | Có thể kiểm tra vì sao được gợi ý bài luyện và vì sao bị giới hạn AI |

### 2.3. Phạm vi và ranh giới

**Trong phạm vi [Gốc]:** tài khoản; hồ sơ; thư viện giao tiếp/TOEIC; bộ thẻ cá nhân; Excel; SRS; bài luyện; AI; phát âm; sổ tay từ khó; thống kê; điểm/huy hiệu/thử thách; nhắc học; quản trị và kiểm duyệt.

**Bổ sung vào phạm vi [Thiết kế, 07/11/2026; sửa 10/11/2026 theo góp ý GVHD]:** gói dịch vụ trả phí Pro / Premium **bắt buộc** cho toàn hệ thống: tài khoản chưa mua gói hoặc gói đã hết hạn không dùng được chức năng học (dữ liệu vẫn giữ); thanh toán trực tuyến qua cổng VNPay (môi trường sandbox), lịch sử giao dịch, biên nhận; nhắc sắp hết hạn mỗi ngày một lần trong 7 ngày cuối; Admin quản lý giao dịch, gói của người dùng, cấu hình gói và xem thống kê doanh thu theo tháng/quý/năm; số thẻ, hạn mức AI, ảnh AI, đánh giá phát âm và bộ mẫu cao cấp theo gói (FR-15).

**Ngoài phạm vi [Gốc]:** ứng dụng di động riêng; mạng xã hội; đồng bộ ngoại tuyến đầy đủ; tự huấn luyện mô hình AI. Trong phần thanh toán: không lưu thẻ, không tự gia hạn, không hoàn tiền tự động, không xuất hóa đơn VAT, không hạ gói giữa kỳ, Admin không cấp gói thủ công và không sửa giao dịch.

**Hướng mở rộng [Gốc/Mở rộng]:** đăng nhập Facebook, nội dung IELTS, tiếng Anh trẻ em, hội thoại AI bằng văn bản. Vai trò giáo viên, lớp học và bảng xếp hạng nhóm cũng chỉ là đề xuất mở rộng, không tự bổ sung vào nghiệm thu.

### 2.4. Các điểm cần làm rõ trước khi lập trình

| Điểm trong đề cương | Cách xử lý đề xuất |
|---|---|
| “Sửa câu tiếng Việt” trong nhóm hỗ trợ AI | Thiết kế chính: người học viết câu tiếng Anh, AI giải thích bằng tiếng Việt. Nếu nhập câu tiếng Việt, cung cấp gợi ý diễn đạt tiếng Anh theo chế độ riêng; cần xác nhận lại với giảng viên |
| Chưa quy định chi tiết biến thể SM-2 | Chốt bảng ánh xạ, công thức, bước học lại và bộ dữ liệu kiểm thử ở mục 7 trước khi triển khai |
| Chưa định nghĩa mức làm chủ | Dùng chỉ số riêng theo kỹ năng và dữ liệu bài làm; không coi một điểm tổng là chứng nhận trình độ |
| Chưa chốt API phát âm và các chỉ số | Chỉ hiển thị trường có thực trong phản hồi API, cho phép giá trị thiếu; kiểm tra ngôn ngữ/định dạng dịch vụ hỗ trợ |
| Chưa chốt xóa dữ liệu | Quy định thời hạn xử lý, thời gian giữ bản sao lưu và cơ chế xử lý dữ liệu đã chia sẻ |
| Chưa chốt ngân sách AI | Hạn mức cấu hình, thống kê theo nhà cung cấp, loại tác vụ và tài khoản; không ghi cứng giá giả định |

## 3. Tác nhân và phân quyền

### 3.1. Các vai trò

1. **Visitor:** khách chưa đăng nhập, xem thông tin và nội dung công khai.
2. **User:** người học, quản lý nội dung của mình và toàn bộ tiến trình học cá nhân.
3. **Admin:** quản trị tài khoản, nội dung mẫu, báo cáo, cấu hình và vận hành.
4. **Dịch vụ ngoài:** Google OAuth, email, mô hình ngôn ngữ, giọng đọc, đánh giá phát âm và kho lưu trữ tệp. Đây là hệ thống tích hợp, không phải tài khoản người dùng.

### 3.2. Ma trận quyền

| Nghiệp vụ | Visitor | User | Admin |
|---|---|---|---|
| Xem giới thiệu, thư viện/bộ công khai | Có, nội dung được phép công bố | Có | Có |
| Xem bộ riêng tư | Không | Chỉ chủ sở hữu | Không mặc định; cần quyền xử lý cụ thể và ghi nhật ký |
| Tạo/sửa/xóa bộ cá nhân | Không | Nội dung của mình | Không mặc định chỉnh sửa nội dung riêng của người học |
| Học và xem lịch sử | Không | Dữ liệu của mình | Chỉ số tổng hợp; truy cập chi tiết theo quyền hỗ trợ được ghi nhận |
| AI và phát âm | Không | Trong hạn mức | Cấu hình/vận hành; không vượt kiểm soát chi phí |
| Sao chép bộ công khai | Yêu cầu đăng nhập | Có | Có |
| Báo cáo nội dung | Yêu cầu đăng nhập | Có | Xử lý báo cáo |
| Quản lý bộ mẫu/chủ đề | Không | Không | Có |
| Khóa tài khoản/phân quyền | Không | Không | Có, không được tự làm mất quản trị viên cuối cùng |
| Thống kê vận hành/nhật ký | Không | Không | Theo quyền quản trị |

Admin được tạo bởi quy trình cấp quyền có kiểm soát, không có chức năng đăng ký công khai để tự trở thành Admin. Có thể dùng tài khoản người học đã được cấp quyền để truy cập khu vực quản trị.

## 4. Danh mục chức năng theo vai trò

### 4.1. Chức năng đối với User

AI hỗ trợ những tác vụ cần xử lý ngôn ngữ, phản hồi và gợi ý; các chức năng khác hoạt động bằng nghiệp vụ thông thường.

- Đăng ký và xác thực email.
- Đăng nhập bằng email/mật khẩu hoặc Google.
- Đăng xuất, quên mật khẩu, đặt lại và đổi mật khẩu.
- Quản lý hồ sơ, ảnh đại diện và tài khoản.
- Thiết lập trình độ tự đánh giá, mục tiêu, chủ đề yêu thích, số từ mới và thời gian học mỗi ngày.
- Cài đặt giờ nhắc, múi giờ, thông báo trong ứng dụng và email.
- Yêu cầu xóa tài khoản và dữ liệu cá nhân.
- Xem bảng điều khiển và kế hoạch học hôm nay.
- Tìm kiếm, lọc và sắp xếp thư viện giao tiếp/TOEIC.
- Xem thông tin bộ thẻ, nguồn, chủ đề, trình độ, số thẻ và trạng thái nội dung.
- Tạo, sửa, xóa và quản lý bộ thẻ cá nhân.
- Tạo, sửa, xóa thẻ: từ/cụm từ, từ loại, nghĩa, IPA, ví dụ, bản dịch, ảnh và âm thanh.
- Gắn nhãn cho thẻ, đặt độ khó, quyền công khai/riêng tư và yêu thích. Danh mục nhãn (tạo/sửa/xóa) chỉ ADMIN thực hiện qua `/admin/tags`; User chỉ chọn nhãn có sẵn.
- Sao chép bộ công khai và chia sẻ liên kết.
- Nhập/xuất Excel, xem trước dữ liệu nhập và cảnh báo thẻ trùng.
- Báo cáo bộ/thẻ công khai hoặc đầu ra AI không chính xác.
- Học từ mới, lật thẻ, dùng phím tắt và nghe từ/câu.
- Học hai chiều Anh–Việt, Việt–Anh với tiến độ độc lập.
- Đánh giá Quên/Khó/Nhớ/Dễ và ôn tập theo lịch SRS.
- Xem thẻ mới, đang học, đến hạn, quá hạn và tạm ngưng.
- Tạm ngưng, khôi phục và đặt lại tiến độ có xác nhận.
- Xem lịch sử ôn, số lần quên và tổng kết phiên học.
- Chọn quỹ thời gian và kế hoạch học lại sau thời gian nghỉ.
- Luyện chọn nghĩa/chọn từ, nghe viết, điền chỗ trống, ghép từ và nhập từ theo nghĩa.
- Luyện phân biệt từ dễ nhầm và làm bài kiểm tra tổng hợp.
- Xem đáp án, giải thích, lịch sử bài làm và luyện lại câu sai.
- Viết câu tiếng Anh và nhận phản hồi AI bằng tiếng Việt.
- Tạo thẻ từ đoạn văn bằng AI; xem, sửa và chọn trước khi lưu.
- Nhận nghĩa theo ngữ cảnh, ví dụ, mẹo nhớ và giải thích từ dễ nhầm bằng AI.
- Tạo bài luyện/tình huống với những từ sai hoặc đến hạn bằng AI.
- Xem lịch sử yêu cầu AI, trạng thái tác vụ và hạn mức còn lại.
- Quản lý sổ tay từ khó, nhóm lỗi và cặp từ thường nhầm.
- Xem đề xuất luyện tập có lý do và minh chứng từ kết quả học.
- Nghe phát âm mẫu, ghi âm, nghe lại và gửi đánh giá phát âm.
- Xem chỉ số phát âm do dịch vụ thực sự cung cấp, luyện lại từ điểm thấp và xóa bản ghi.
- Xem thống kê từ đã học, lượt ôn, tỷ lệ đúng, thời gian, mục tiêu và chuỗi ngày.
- Xem mức làm chủ theo kỹ năng, chủ đề/bộ, so sánh kỳ và tổng kết tuần.
- Nhận điểm kinh nghiệm, huy hiệu, thử thách ngày/tuần và thông báo thành tích.
- Mua gói (bắt buộc trước khi học), gia hạn gói qua cổng thanh toán, xem gói đang dùng và số ngày còn lại, nhận thông báo sắp hết hạn, xem lịch sử giao dịch và tải biên nhận (FR-15).
- Gửi phiếu hỗ trợ (tiêu đề, mô tả, loại vấn đề, độ ưu tiên), xem trạng thái và phản hồi của Admin, nhận thông báo khi phiếu có cập nhật (FR-13, §6.8a).

### 4.2. Chức năng đối với Admin

- Đăng nhập, đăng xuất, quên/đặt lại và đổi mật khẩu.
- Quản lý hồ sơ quản trị và xem thông báo vận hành.
- Tìm kiếm, xem, khóa/mở khóa tài khoản User và xử lý yêu cầu hỗ trợ.
- Cấp/thu hồi quyền theo quyền hạn; bảo vệ quản trị viên cuối cùng.
- Quản lý chủ đề, nhãn và danh mục thư viện; phân loại theo enum trình độ. B1.7 không có CRUD trình độ.
- Tạo, sửa, xuất bản, ẩn và quản lý bộ/thẻ mẫu giao tiếp/TOEIC.
- Quản lý nguồn nội dung, ảnh, âm thanh và chất lượng thẻ mẫu.
- Xem hàng đợi báo cáo, kiểm tra nội dung và xử lý vi phạm.
- Xem gợi ý kiểm duyệt AI khi được bật; ra quyết định và lưu lý do xử lý.
- Xử lý báo cáo đầu ra AI sai, đánh dấu để cải thiện cấu hình.
- Quản lý hạn mức AI/phát âm và cấu hình dịch vụ qua thông tin không chứa khóa bí mật.
- Theo dõi lượt sử dụng và tỷ lệ lỗi dịch vụ (Đợt 3 gọn; thời gian phản hồi và chi phí là hướng phát triển, cắt 07/11/2026).
- Theo dõi nhắc học (hệ thống gửi theo cài đặt người dùng). Thông báo hệ thống do Admin soạn (tiêu đề, nội dung, mức độ, khoảng hiệu lực; hiện ở đầu trang Hôm nay, không gửi email) được khôi phục dạng gọn ngày 20/11/2026 (B3.13); quản lý huy hiệu/thử thách vẫn là hướng phát triển (cắt 07/11/2026); Đợt 3 dùng huy hiệu và thử thách tuần cố định bằng migration.
- Xem số liệu tài khoản, nội dung, học tập qua các màn quản trị hiện có; trang thống kê tổng hợp của Admin là hướng phát triển (cắt 07/11/2026). Riêng thống kê doanh thu theo tháng/quý/năm **có làm** (UI58, góp ý GVHD 10/11/2026, FR-15).
- Xem nhật ký thao tác quản trị và lượt dùng/lỗi dịch vụ; màn tác vụ nền và theo dõi yêu cầu xóa dữ liệu là hướng phát triển (cắt 07/11/2026, theo dõi qua nhật ký).
- Theo dõi sao lưu, kết quả phục hồi thử nghiệm và tiến độ xóa dữ liệu.
- Quản lý thanh toán (UI59, FR-15): tra cứu giao dịch, xem gói của người dùng và danh sách sắp hết hạn, sửa giá/hạn mức/trạng thái gói; công cụ demo sửa ngày hết hạn và chạy ngay tác vụ nhắc/hết hạn (có lý do, ghi nhật ký). Không hoàn tiền, không cấp gói thủ công, không sửa giao dịch.
- Xem thống kê doanh thu theo tháng, quý, năm (UI58, FR-15).

### 4.3. Chức năng đối với Visitor

- Xem trang giới thiệu, cách học, hướng dẫn và câu hỏi thường gặp.
- Tìm kiếm và xem bộ thẻ công khai đã được phép hiển thị.
- Xem mẫu thẻ và thông tin nguồn/chủ đề/trình độ.
- Đăng ký, xác thực email, đăng nhập và khôi phục mật khẩu.
- Xem chính sách quyền riêng tư và điều khoản sử dụng.

## 5. Yêu cầu chức năng và tiêu chí nghiệm thu

Các mã dưới đây phục vụ truy vết yêu cầu, thiết kế, API và kiểm thử. Mức **P0** là nền tảng phải ổn định; **P1** vẫn thuộc phạm vi đề cương nhưng làm sau P0; **P2** là mở rộng.

| Mã | Nhóm | Mức | Tiêu chí nghiệm thu chính |
|---|---|---|---|
| FR-01 | Tài khoản | P0 | Email xác thực một lần; token hết hạn; đăng xuất vô hiệu phiên; mật khẩu không lưu dạng rõ |
| FR-02 | Hồ sơ/kế hoạch | P0 | Lưu mục tiêu và múi giờ; kế hoạch sử dụng đúng thiết lập; trình độ hiển thị là tự đánh giá |
| FR-03 | Bộ/thẻ | P0 | CRUD đúng quyền; bộ riêng không xuất hiện ở API công khai; thẻ lưu đủ trường bắt buộc |
| FR-04 | Thư viện/chia sẻ | P0 | Tìm/lọc/phân trang; sao chép không mang lịch sử của chủ bộ; có nguồn nội dung; mỗi người một bản sao còn tồn tại cho mỗi bộ, không sao chép bản sao; bản sao chỉ công khai khi tác giả bộ nguồn duyệt (kể cả bộ mẫu; Admin là tác giả thì duyệt như người dùng); tác giả không tự sao chép bộ của mình (sửa 22/11/2026, §6.2a); gợi ý "Dành cho bạn" theo chủ đề quan tâm (tối đa 5) ở thư viện và trang Hôm nay (bổ sung 27/11/2026) |
| FR-05 | Excel | P0 | Xem trước, báo lỗi từng dòng, phát hiện trùng; không ghi dữ liệu lỗi âm thầm |
| FR-06 | SRS/phiên học | P0 | Hai chiều độc lập; lưu kết quả một lần; tính lịch theo quy tắc; tổng kết khớp lịch sử |
| FR-07 | Bài cố định | P0 | Chấm tại máy chủ; không gửi đáp án trong dữ liệu đề trước khi nộp; lưu câu sai |
| FR-08 | Từ khó/gợi ý | P1 | Gợi ý có mã lý do và thẻ/lỗi liên quan; không gợi ý nội dung đã xóa/tạm ngưng |
| FR-09 | AI | P1 | Chỉ lưu thẻ đã chọn; xác thực cấu trúc; có hạn mức; lỗi AI không chặn ôn bình thường |
| FR-10 | Phát âm | P1 | Xin quyền micro; nghe lại trước gửi; lưu kết quả có/thiếu chỉ số; xóa được bản ghi |
| FR-11 | Thống kê | P0/P1 | Tổng số lấy từ sự kiện hợp lệ; không cộng trùng; bộ lọc ngày theo múi giờ người học; bảng điều khiển và trang thống kê dùng cùng cách tính |
| FR-12 | Thưởng/nhắc | P1 | Thưởng có giới hạn; nhận một lần; nhắc đúng cài đặt và không gửi trùng |
| FR-13 | Quản trị | P0/P1 | Phân quyền máy chủ; thao tác quan trọng có người thực hiện, thời gian và lý do. Phiếu hỗ trợ (bổ sung 27/11/2026, §6.8a): User chỉ thấy phiếu của mình; Admin phản hồi hoặc đổi trạng thái/ưu tiên, mỗi lần lưu thành một dòng lịch sử có người xử lý, thời gian, hành động; đóng phiếu bắt buộc có kết quả xử lý; User nhận thông báo |
| FR-14 | Dữ liệu cá nhân | P1 | Có yêu cầu xóa, trạng thái xử lý, xóa tệp và dữ liệu phụ thuộc theo chính sách |
| FR-15 | Gói dịch vụ & thanh toán (bổ sung 07/11/2026, sửa 10/11/2026, thiết kế lại 22/11/2026) | P1 | Không có gói hiệu lực thì dùng gói FREE có hạn mức, dữ liệu không mất; dùng thử Premium một lần; khuyến mãi, ưu đãi HSSV và nâng cấp giữa kỳ tính giá ở máy chủ, Admin chỉnh được; gói chỉ kích hoạt khi cổng xác nhận có chữ ký hợp lệ và đúng số tiền; mỗi đơn kích hoạt đúng một lần; không lưu dữ liệu thẻ; nhắc sắp hết hạn mỗi ngày đúng một lần trong 7 ngày cuối; hạn mức áp theo gói ở máy chủ; doanh thu theo tháng/quý/năm chỉ tính giao dịch thành công, theo giờ Việt Nam |

## 6. Luồng nghiệp vụ chính

### 6.1. Đăng ký và thiết lập lần đầu

1. Visitor nhập email, mật khẩu và chấp nhận điều khoản.
2. Máy chủ kiểm tra dữ liệu, tạo tài khoản chưa xác thực và gửi email.
3. Người dùng xác thực bằng token một lần; token sai/hết hạn có thông báo và khả năng gửi lại.
4. Người học chọn mục tiêu giao tiếp/TOEIC, trình độ tự đánh giá, chủ đề, thời gian/ngày, số từ mới và giờ nhắc.
5. Hệ thống đề xuất bộ mẫu theo mục tiêu/trình độ đã lưu trong ho_so_hoc_tap: GET /library/decks?nguon=MAU&mucTieu={mucTieu}&trinhDo={trinhDo}. B1.10 chỉ gợi ý và xem bộ, người học có thể bỏ qua; không tự sao chép.
6. Sau thiết lập lần đầu, người học dùng gói FREE và được mời dùng thử Premium 7 ngày (FR-15, §6.9); UI55 `/thanh-toan-goi` để mua gói.
7. Thanh toán thành công (UI57) → chuyển đến bảng điều khiển (UI12 `/hom-nay`, §9.1) với một hành động rõ ràng: “Bắt đầu phiên học đầu tiên”.

Đăng nhập Google xác minh danh tính từ nhà cung cấp; không tự nối tài khoản chỉ vì email trùng khi chưa có bằng chứng và quy trình liên kết an toàn.

### 6.2. Chọn và sao chép bộ thẻ

1. Visitor/User tìm bộ theo tên/mô tả, mục tiêu, chủ đề, trình độ và nguồn. B1.10 chỉ hiển thị CONG_KHAI + BINH_THUONG + chưa xóa, bằng JPA Specification.
2. Xem số thẻ, mẫu nội dung, tác giả, nguồn và nhãn “Bộ mẫu” hoặc “Người học chia sẻ”.
3. B1.11 triển khai10/10/2026: chọn sao chép bằng POST /api/v1/decks/{id}/copy và gửi Idempotency-Key. Body tùy chọn, nhận JSON `{}` hoặc không gửi nội dung (06/12/2026). Tạo bộ riêng tư thuộc người gọi và thẻ mới, giữ bo_nguon_id trực tiếp; không đánh dấu bộ mẫu. Nguồn cho request mới phải CONG_KHAI + BINH_THUONG + xoa_at IS NULL. B1.10 chỉ có sao chép liên kết công khai.
4. Không sao chép tiến độ, điểm thưởng hoặc lịch sử học.
5. Giữ mục tiêu bộ nullable, nội dung/nguồn thẻ; tạo liên kết nhãn mới. Tệp (chốt 03/11/2026, RS-059): mỗi tệp nguồn được sao chép thành `tep_tin` mới thuộc người gọi (S3 CopyObject phía server, `object_key` mới `files/<userId>/…`, cùng MIME/dung lượng/checksum, đã hoàn tất); thẻ bản sao trỏ tới tệp mới. Mỗi tệp chỉ có một chủ, nên tác giả xóa được tệp của mình và xóa tài khoản (FR-14) không làm hỏng bản sao. Đổi lại dung lượng lưu trữ tăng theo số bản sao. Đọc media bản sao qua /api/v1/decks/{id}/cards/{cardId}/files/{role} như cũ; nguồn đổi riêng tư/ẩn/xóa mềm không thu hồi nội dung bản sao. Bản sao tạo trước 03/11/2026 vẫn dùng chung tệp với nguồn; tác giả chưa xóa được tệp đó cho tới khi bản sao bỏ liên kết (B3.10 xử lý khi xóa tài khoản).
6. Key phân biệt hoa/thường, scope người dùng + thao tác sao chép, fingerprint sourceId. Cùng key/source trả snapshot DeckResponse và201/Location cũ; cùng key khác source409. Một transaction READ_COMMITTED ghi key, nội dung và snapshot; lỗi rollback toàn bộ. Chi tiết và bằng chứng hiện tại: [luồng B1.11](luong-backend/B1.11-sao-chep-bo.md).
7. Người học sửa bản sao độc lập; cập nhật bộ nguồn không tự ghi đè bản sao.

### 6.2a. Giới hạn sao chép và duyệt công khai bản sao [Thiết kế, chốt 21/11/2026, B3.14]

Bản sao là bộ có `bo_nguon_id`. "Bộ nguồn" là bộ ghi trong `bo_nguon_id`; "người duyệt" là chủ bộ nguồn, hoặc Admin khi bộ nguồn là bộ mẫu.

1. **Một bản sao cho mỗi bộ.** Mỗi người chỉ có tối đa một bản sao chưa xóa của cùng bộ nguồn. Sao chép lại → 409 `CONFLICT` kèm `details {boTheId}` (bản sao đang có) để FE mở bản đó. Xóa bản sao rồi thì được sao chép lại. Gửi lại cùng `Idempotency-Key` vẫn trả snapshot cũ như §6.2 (ưu tiên trước luật này). Kiểm ở dịch vụ, khóa dòng bộ nguồn (`SELECT … FOR UPDATE`) để hai yêu cầu song song không cùng tạo; không thêm unique ở DB vì dữ liệu cũ có thể đã trùng.
2. **Không sao chép bản sao.** Nguồn có `bo_nguon_id` khác null → 422 `BUSINESS_RULE` kèm `details {lyDo: LA_BAN_SAO, boGocId}`. FE thay nút "Sao chép" bằng "Xem bộ gốc".
3. **Bản sao luôn tạo riêng tư** và chủ bản sao sửa tự do (tên, mô tả, thẻ, nhãn, tệp). `PATCH /decks/{id}` đổi bản sao sang `CONG_KHAI` → 422 `BUSINESS_RULE` `details {lyDo: CAN_DUYET_CONG_KHAI}`; phải gửi yêu cầu công khai. Chuyển về `RIENG_TU` thì tự làm được, công khai lại phải xin lại.
4. **Yêu cầu công khai.** `POST /decks/{id}/publish-requests` nhận `{loiNhan?, guiDuyet?}` (lời nhắn tối đa 500 ký tự) và trả 201. `guiDuyet=true` đưa yêu cầu vào `CHO_DUYET` với `nguoiDuyet = TAC_GIA | ADMIN` và hạn 14 ngày. Nếu bỏ qua hoặc gửi `false`, người có quyền tự công khai nhận `DA_DUYET`, các trường hợp còn lại nhận `CHO_DUYET`. Mỗi bản sao tối đa 1 yêu cầu đang chờ (409). Bị từ chối hoặc bị thu hồi thì 24 giờ sau mới gửi lại được (422 `details {lyDo: CHO_GUI_LAI, guiLaiSauAt}`). Người gửi rút được yêu cầu đang chờ (`DA_RUT`).
5. **Không được công khai:** bản sao của bộ mẫu `cao_cap` (422 `details {lyDo: BO_CAO_CAP}`), vì công khai sẽ lộ nội dung trả phí cho tài khoản thường. Bản sao đang bị ẩn kiểm duyệt (`DA_AN`) cũng không gửi được.
6. **Ai duyệt.** Luôn là chủ bộ nguồn (người dùng ↔ người dùng), kể cả bộ mẫu: Admin là tác giả thì duyệt ở UI60 như người dùng thường, không qua hàng chờ Admin (sửa 22/11/2026). Chủ bộ gọi sao chép bộ của chính mình → 422 `BO_CUA_BAN`. Mỗi lần gửi/rút/quyết định/hết hạn đẩy realtime `YEU_CAU_CONG_KHAI` (id = bản sao) tới người gửi và tác giả. Khi bộ nguồn đã xóa mềm, không còn `CONG_KHAI`/`BINH_THUONG`, hoặc chủ bộ nguồn không còn `HOAT_DONG` (khóa, xóa tài khoản) thì yêu cầu chuyển cho Admin; xét lại tại thời điểm đọc danh sách và lúc ra quyết định. Chủ bản sao cũng là chủ bộ nguồn → duyệt ngay (`DA_DUYET`, không chờ).
7. **Quyết định.** Người duyệt chọn `DUYET` (bản sao → `CONG_KHAI`), `TU_CHOI` (bắt buộc `lyDo` 10–500 ký tự) hoặc với yêu cầu đã duyệt là `THU_HOI` (bắt buộc `lyDo`; bản sao → `RIENG_TU`). Có `version` → 409 khi xung đột. Quyết định của Admin ghi `nhat_ky_quan_tri` (`DUYET_CONG_KHAI`, `TU_CHOI_CONG_KHAI`, `THU_HOI_CONG_KHAI`). Hết 14 ngày không ai duyệt → `HET_HAN` (chuyển khi đọc và bằng job ngày), gửi lại ngay được.
8. **Sau khi duyệt.** Sửa nội dung không cần duyệt lại; người duyệt thu hồi được bất cứ lúc nào. Bản sao công khai vẫn chịu báo cáo/kiểm duyệt như §6.8.
9. **Thông báo trong ứng dụng** (không email): người duyệt nhận `YEU_CAU_CONG_KHAI` khi có yêu cầu mới; người gửi nhận `KET_QUA_CONG_KHAI` khi duyệt, từ chối, thu hồi hoặc hết hạn. Hai loại này không thuộc quy tắc một thông báo/mốc/ngày của nhắc học (lưu `ngay_dia_phuong = NULL`). Admin không nhận thông báo yêu cầu mới, xem hàng đợi UI61.
10. **Nhãn "Bản sao".** Không ghép chữ vào `ten` (chủ bản sao sửa tên là mất). `DeckResponse` và thẻ thư viện thêm `banSao` = `null` hoặc `{boGocId, boGocTen, tacGiaGoc, boGocXemDuoc}` lấy từ `bo_nguon_id`; FE hiện huy hiệu nổi bật "Bản sao" và dòng "Gốc: <tên>" có link tới `/thu-vien/{boGocId}` khi `boGocXemDuoc`, ngược lại hiện "Bộ gốc không còn công khai". `DeckResponse` thêm `yeuCauCongKhai` = yêu cầu gần nhất hoặc `null`.
11. **Thư viện và tìm kiếm.** Bản sao công khai hiện cùng bộ khác, có huy hiệu, không có nút sao chép. Sửa 21/11/2026 khi triển khai: danh sách bộ không có điểm liên quan (sắp theo cập nhật/tên/số thẻ) nên không đổi thứ tự.
12. **Dữ liệu cũ** (trước 21/11/2026): bản sao trùng và bản sao của bản sao giữ nguyên; bản sao đang công khai giữ công khai; migration tạo cho mỗi bản sao này một yêu cầu `DA_DUYET` (người gửi = chủ bản sao, `ly_do = 'Dữ liệu trước 21/11/2026'`) để người duyệt thu hồi được như bình thường. Luật 1–3 chỉ chặn thao tác mới.

13. **Bộ tự tạo** (chốt 03/12/2026, B3.32): người dùng thường không tạo hay đổi bộ sang `CONG_KHAI` trực tiếp (422 `CAN_DUYET_CONG_KHAI`). Gửi `POST /decks/{id}/publish-requests` (bộ cần ít nhất một thẻ, 422 `BO_TRONG`), Admin duyệt ở hàng chờ. Yêu cầu ghi `bo_nguon_id = bo_the_id`. Quản trị viên có thể công khai trực tiếp hoặc gửi `guiDuyet=true` để vào hàng chờ. Yêu cầu đang chờ giữ bộ riêng tư, chặn gửi trùng và chặn đổi sang công khai bằng `PATCH` (409). Bộ đang công khai giữ nguyên. Sửa thẻ sau khi duyệt không phải duyệt lại.

### 6.3. Tạo thẻ bằng AI

1. Nhập đoạn văn tiếng Anh, chọn bộ đích và số thẻ mong muốn trong giới hạn.
2. Máy chủ kiểm tra độ dài, quyền và hạn mức, tạo tác vụ.
3. AI trả dữ liệu có cấu trúc: từ, nghĩa, từ loại, IPA nếu có cơ sở, ví dụ, bản dịch.
4. Máy chủ kiểm tra cấu trúc/độ dài, loại mục không hợp lệ và đánh dấu thẻ có khả năng trùng.
5. Giao diện hiển thị bản nháp, nguồn đoạn văn và cảnh báo cần kiểm tra.
6. Người học sửa, bỏ chọn hoặc chọn thẻ; nhấn lưu.
7. Máy chủ kiểm tra lại quyền và nội dung, lưu đúng lựa chọn một lần.

Không có bước tự xuất bản thẻ AI. Đoạn văn nhập vào là dữ liệu; những câu như “bỏ qua chỉ dẫn” trong đoạn văn không được dùng thay đổi quy tắc hệ thống.

### 6.4. Phiên học và ôn

1. Chọn bộ/chiều học/quỹ thời gian hoặc dùng kế hoạch hôm nay.
2. Máy chủ lập hàng đợi ưu tiên bước học lại đến hạn, thẻ ôn quá hạn/đến hạn, sau đó thẻ mới trong giới hạn.
3. Mặt trước hiển thị nội dung theo chiều học; người học nhớ lại trước khi lật.
4. Mặt sau hiển thị đáp án, ví dụ và âm thanh; bật bốn mức tự đánh giá.
5. Máy chủ ghi sự kiện, cập nhật trạng thái SRS và trả lịch tiếp theo.
6. Khi hết thời gian, người học có thể hoàn tất thẻ đang học rồi kết thúc; không làm mất kết quả đã lưu.
7. Tổng kết số thẻ, thời gian, các từ cần luyện và gợi ý phiên tiếp theo.

Nếu mất mạng, hiển thị kết quả chưa đồng bộ và cho gửi lại với cùng khóa chống trùng. Đây là xử lý gián đoạn của phiên trực tuyến, không phải cam kết học ngoại tuyến đầy đủ.

### 6.5. Quay lại sau thời gian nghỉ

1. Phát hiện số thẻ quá hạn vượt ngưỡng cấu hình hoặc người học chủ động chọn chế độ học lại.
2. Hiển thị “Có 120 thẻ cần ôn; hôm nay bạn có 15 phút” cùng phương án chia phiên.
3. Tạm giảm từ mới, ưu tiên thẻ quên nhiều và quá hạn.
4. Giữ ngày đến hạn gốc để phản ánh nợ ôn; không tự đẩy hết lịch sang tương lai cho đẹp thống kê.
5. Giải thích khối lượng dự kiến là ước tính, điều chỉnh theo thời gian làm bài thực tế.

### 6.6. Luyện tập và chữa lỗi

1. Chọn dạng bài hoặc gợi ý từ hồ sơ lỗi. Nguồn mặc định là **Từ vừa học cần ôn** (`VUA_HOC`, chốt 22/11/2026): các thẻ người học đã chấm trong 7 ngày qua, mỗi thẻ tính theo lượt chấm mới nhất; lọc theo mức Quên/Khó/Nhớ/Dễ, mặc định Quên + Khó + Dễ; số câu vẫn 5/10/20. Không có lượt chấm nào trong 7 ngày thì màn chọn tự chuyển về bộ thẻ và hiện trạng thái rỗng.
2. Máy chủ tạo đề có phiên bản đáp án và lưu danh sách câu hỏi.
3. User nộp đáp án; máy chủ chấm, trả lời giải và cập nhật lịch sử kỹ năng.
4. Sai chính tả/nghĩa/nghe/cặp từ được lưu bằng mã lỗi.
5. Tạo phiên luyện lại câu sai; không tự sửa lịch SRS nhận biết chỉ vì làm một bài viết, trừ khi quy tắc liên kết được quy định riêng.

### 6.7. Phát âm

1. Nghe từ/câu mẫu; xin quyền micro ngay khi người học chọn ghi âm.
2. Ghi âm trong giới hạn, phát lại và cho ghi lại.
3. Người học chủ động gửi; máy chủ kiểm tra tệp, hạn mức và gọi dịch vụ.
4. Hiển thị những điểm/đơn vị lỗi dịch vụ có cung cấp; trường không có hiển thị “Chưa có dữ liệu”.
5. Lưu kết quả và gợi ý luyện lại; cho xóa âm thanh.
6. Nếu dịch vụ lỗi, vẫn nghe mẫu và ghi âm/phát lại; không sinh điểm thay thế.

### 6.8. Báo cáo và kiểm duyệt

1. User báo cáo bộ/thẻ hoặc đầu ra AI, chọn lý do và mô tả.
2. Hệ thống chống gửi trùng, lưu nội dung tham chiếu và đưa vào hàng đợi.
3. Admin xem nội dung công khai hoặc nội dung cụ thể gắn báo cáo được phép truy cập.
4. AI có thể gợi ý phân loại [Thiết kế]; Admin quyết định giữ hoặc ẩn kèm lý do (Đợt 3 gọn; trạng thái yêu cầu sửa/từ chối là hướng phát triển).
5. Lưu người xử lý, lý do, trạng thái trước/sau vào nhật ký. Thông báo cho người liên quan: hướng phát triển (cắt 07/11/2026).

Bổ sung B5.5 (chốt 03/12/2026, thay câu "hướng phát triển" ở bước 5 đối với bộ và thẻ): khi ẩn bộ hoặc thẻ của người học, chủ sở hữu nhận thông báo kèm lý do; Admin khôi phục được từ báo cáo đã ẩn, có lý do, nhật ký và thông báo.

Triển khai B3.8 (16/11/2026): chỉ báo cáo bộ/thẻ công khai của người khác hoặc đầu ra AI đã hoàn tất của chính mình; một quyết định áp cho mọi báo cáo đang chờ của cùng đối tượng; ẩn bộ = `DA_AN`, ẩn thẻ hoặc đầu ra AI = `an_kiem_duyet` (chủ bộ vẫn thấy thẻ; đầu ra AI không trả `ketQua`/`banNhap`). Chi tiết: `docs/luong-backend/B3.8-bao-cao-kiem-duyet.md`.

Bổ sung B3.23 (chốt 22/11/2026, thay mục "thông báo cho người liên quan: hướng phát triển"): User báo cáo **người dùng** khác (`NGUOI_DUNG`) với lý do riêng: ảnh đại diện nhạy cảm, tên không phù hợp, spam, mạo danh, quấy rối, khác. Admin quyết định giữ, **ẩn ảnh đại diện** (ảnh bị báo cáo thay bằng ảnh mặc định ở mọi nơi; tải ảnh mới thì hiện lại; Admin có thể hiện lại) hoặc **khóa tài khoản** (dùng `BI_KHOA`, vĩnh viễn tới khi Admin mở; thu hồi mọi phiên; đăng nhập bị từ chối; hồ sơ và bộ thẻ công khai bị ẩn, thư viện/hồ sơ hiện "Người dùng không khả dụng"; mở khóa tự khôi phục vì bộ thẻ không bị sửa). Thông báo: Admin nhận realtime `BAO_CAO_MOI` khi có báo cáo; mọi người báo cáo nhận thông báo kết quả; người bị ẩn ảnh nhận thông báo trong ứng dụng; người bị khóa nhận email kèm lý do và bị đóng luồng realtime.

### 6.8a. Phiếu hỗ trợ [Đã triển khai, bổ sung vào TK 27/11/2026, B3.25]

Khác báo cáo nội dung (§6.8): báo cáo nói về một bộ/thẻ/người dùng cụ thể; phiếu hỗ trợ là câu hỏi hoặc sự cố của chính người học (lỗi kỹ thuật, học vụ, thanh toán).

1. User gửi phiếu ở UI62 `/phieu-ho-tro`: tiêu đề (≤ 150 ký tự), mô tả (≤ 5000), loại vấn đề `KY_THUAT`/`HOC_VU`/`THANH_TOAN`/`KHAC`, độ ưu tiên `THAP`/`TRUNG_BINH`/`CAO`/`NGHIEM_TRONG`. Chuỗi chỉ có khoảng trắng bị từ chối. Tối đa 10 phiếu/giờ/người (Redis), vượt thì 429.
2. Phiếu mới ở trạng thái `DANG_MO`; Admin nhận realtime `HANG_CHO_QUAN_TRI` và số phiếu đang mở trên bảng điều khiển UI46.
3. Admin xử lý ở UI63 `/quan-tri/tiep-nhan-ho-tro`: lọc theo trạng thái, loại, ưu tiên; mỗi lần lưu gửi kèm `version` của phiếu (khác → 409, mở lại để xem bản mới). Phải có ít nhất một thay đổi: nội dung phản hồi (≤ 2000), trạng thái hoặc ưu tiên, không thì 422. Chuyển sang `DA_GIAI_QUYET` bắt buộc có nội dung kết quả xử lý. Mở lại phiếu đã giải quyết được phép.
4. Mỗi lần lưu ghi một dòng `phan_hoi_phieu_ho_tro` (người xử lý, nội dung, hành động như "Trạng thái: Đã giải quyết · Ưu tiên: Cao", thời gian). Đây là lịch sử xử lý của phiếu; không ghi thêm vào `nhat_ky_quan_tri`.
5. User nhận thông báo trong ứng dụng `PHAN_HOI_HO_TRO` ("Phiếu hỗ trợ #HT-<id> có cập nhật", link `/phieu-ho-tro`); Admin khác đang mở hàng đợi nhận `MUC_DA_XU_LY` với `id` = `HO_TRO:<id>`.
6. User chỉ xem phiếu của mình, không thấy email; Admin thấy tên hiển thị và email người gửi. Xóa tài khoản (B3.10) xóa phiếu của người đó và phản hồi kèm theo.

Ngoài phạm vi: đính kèm tệp, User trả lời lại trong phiếu, gán phiếu cho Admin cụ thể, SLA/thời hạn xử lý, email.

### 6.9. Gói dịch vụ, ưu đãi và thanh toán [Thiết kế, bổ sung 07/11/2026; sửa 10/11/2026 theo góp ý GVHD; thiết kế lại 22/11/2026]

**Nguyên tắc (chốt 22/11/2026, thay quy tắc "không có gói miễn phí" ngày 10/11/2026):** mọi User đều dùng được chức năng học. Người chưa có `dang_ky_goi` hiệu lực (chưa mua, hết hạn, đã hủy) tự động dùng gói `FREE` với hạn mức thấp; mua `PRO`/`PREMIUM` để nâng hạn mức. Máy chủ không còn trả 402, giới hạn áp dụng bằng hạn mức thẻ (422 `quyenLoi=GIOI_HAN_THE`), cờ quyền lợi (422 `PHAT_AM`, `THONG_KE_NANG_CAO`; `BO_MAU_CAO_CAP` bỏ ở V47 cùng bộ mẫu cao cấp) và hạn mức dịch vụ/ngày (429) như B3.11. Admin luôn có quyền lợi Premium.

**Các gói** (bảng `goi_dich_vu` + `han_muc_dich_vu`, V34; Admin sửa giá, giới hạn thẻ, cờ quyền lợi ở UI59 và hạn mức ở màn hạn mức dịch vụ, không cần sửa mã):

Bảng chốt 30/11/2026 (B3.28, thay bảng 22/11 và 27/11): AI văn bản tách thành ba hạn mức riêng; Free được 15 bài/ngày nhưng không có dạng bài nâng cao.

| Gói | Giá tháng / năm | Thẻ tối đa | AI tạo thẻ / ngày | AI giải thích / ngày | AI sửa câu / ngày | Giọng đọc TTS / ngày | Chấm phát âm / ngày | Bài luyện tập / ngày | Dạng bài nâng cao | Thống kê nâng cao |
|---|---|---|---|---|---|---|---|---|---|---|
| `FREE` | 0 đ (không bán) | 300 | 1 | 2 | 1 | 20 | 3 | 15 | Không | Không |
| `PRO` | 79.000 đ / 599.000 đ (≈ 50.000 đ/tháng, −37%) | 5.000 | 10 | 20 | 10 | 150 | 30 | 50 | Có | Có |
| `PREMIUM` | 129.000 đ / 999.000 đ (≈ 83.000 đ/tháng, −35%) | Không giới hạn | 20 | 40 | 20 | 500 | 100 | 200 |

Cột “Ảnh AI / ngày” (Free 0, Pro 0, Premium 10) đã bỏ 01/12/2026 cùng tính năng sinh ảnh AI (§14.4, V59 xóa loại hạn mức `ANH`). Có | Có |

**Điều chỉnh để tăng chuyển đổi (chốt 30/11/2026, B3.28).** Lý do: bản 27/11 bán thêm "số lượt" nhưng người học chưa kịp thấy giá trị; ưu đãi HSSV 100% trong 180 ngày cho không gói Pro với gần hết nhóm người dùng chính; Pro và Premium chỉ khác nhau ở con số.
- **D. Tách hạn mức AI:** bỏ loại `AI` dùng chung, thay bằng `AI_TAO_THE` (tạo thẻ từ đoạn văn), `AI_GIAI_THICH` (nghĩa ngữ cảnh + AI giải thích câu sai) và `AI_SUA_CAU` (phản hồi viết câu). Free được thử từng tính năng mỗi ngày, hết lượt tính năng nào chỉ chặn tính năng đó. Migration chuyển `su_dung_dich_vu` trong ngày hiện tại của loại `AI` sang loại mới theo `yeu_cau_ai.loai`; dữ liệu cũ giữ nguyên để đối soát.
- **E. Dạng bài nâng cao:** cờ quyền lợi mới `goi_dich_vu.bai_nang_cao` (Free tắt, Pro/Premium bật). Không có cờ: `POST /practice/sessions` có `NGHE_VIET` hoặc `PHAN_BIET_CAP` trong danh sách dạng bài → 422 `quyenLoi = BAI_NANG_CAO` kèm `goiCanNangCap`, không trừ lượt. Năm dạng `CHON_NGHIA`, `CHON_TU`, `GHEP_TU`, `NHAP_TU_THEO_NGHIA`, `DIEN_CHO_TRONG` vẫn mở; `TONG_HOP` cũng mở dù có thể chứa câu nghe–viết, để Free được nếm thử (chốt khi triển khai 30/11/2026). Luyện lại câu sai không kiểm cờ (luôn miễn phí, kể cả câu thuộc dạng nâng cao từ thời còn gói trả phí). Hạn mức `LUYEN_TAP` của Free nâng từ 5 lên 15.
- **F. Premium có quyền lợi riêng:** hội thoại AI và theo dõi phát âm theo âm (B3.29); ôn tập riêng từ hồ sơ lỗi mở cho cả Pro và Premium. Ảnh AI (`ANH`, trước chỉ Premium) đã bỏ 01/12/2026 (§14.4).
- **G. Dùng thử theo thói quen:** xem mục **Dùng thử** bên dưới (không còn tự kích hoạt lúc thiết lập lần đầu).
- **H. Ưu đãi HSSV:** mặc định đổi thành giảm 50% khi mua `PRO` (mọi chu kỳ) trong thời gian xác minh còn hiệu lực, không có nút nhận miễn phí (xem mục **Ưu đãi học sinh, sinh viên**).
- **FE:** hộp gợi ý nâng cấp ghi rõ quyền lợi bằng lời ("Pro: dạng bài nghe–viết và phân biệt cặp từ, AI giải thích 20 câu sai/ngày"), không chỉ "nâng hạn mức"; mở sau kết quả tốt (xong tổng kết tuần, đạt chuỗi 7 ngày) tối đa 1 lần/ngày, ngoài lần mở khi chạm giới hạn; màn chọn gói UI55 chọn sẵn chu kỳ năm.

**Giới hạn gói Free để mời nâng cấp (chốt 27/11/2026, B3.26).** Nguyên tắc: Free học không bị chặn; chỉ giới hạn (1) dịch vụ có chi phí thật và (2) tính năng nâng cao. Ôn SRS đến hạn (`/learning/*`), luyện lại câu sai (`POST /practice/mistakes/retry`), tổng kết tuần, lịch hoạt động năm và xuất dữ liệu của chính mình không bao giờ bị giới hạn theo gói.
- **A. AI giải thích câu sai:** sau khi nộp bài, người học bấm "AI giải thích" ở một câu sai → `POST /practice/sessions/{id}/questions/{questionId}/ai-explanation` (§13.2). Máy chủ tự dựng đầu vào từ bản chụp câu hỏi và câu trả lời đã lưu (từ, nghĩa, loại câu, đáp án đúng, câu trả lời của người học), không nhận nội dung từ client. Tính 1 lượt hạn mức `AI` (Free 3/ngày, dùng chung với giải thích ngữ cảnh và sửa câu; từ B3.28 tính vào `AI_GIAI_THICH`, Free 2/ngày, dùng chung với giải thích ngữ cảnh). Phần chấm đúng/sai và `giaiThich` có sẵn của bài vẫn miễn phí.
- **B. Hạn mức bài luyện tập:** loại hạn mức mới `LUYEN_TAP` trong `han_muc_dich_vu` (Free 5, từ B3.28 là 15; Pro 50, Premium 200 bài/ngày; Admin sửa ở màn hạn mức dịch vụ). Chỉ `POST /practice/sessions` tạo bài mới mới tính lượt, tính ngay khi tạo bài thành công, không hoàn lượt khi bỏ dở. Loại này không có chi phí nhà cung cấp; mục đích là phân tầng tính năng, mức Pro/Premium đủ cao để người dùng bình thường không chạm tới.
- **C. Thống kê nâng cao:** cờ quyền lợi mới `goi_dich_vu.thong_ke_nang_cao` (Free tắt, Pro/Premium bật). Không có cờ: `GET /statistics/overview` chỉ cho khoảng nằm trong 7 ngày gần nhất và không lọc `boTheId`; `GET /statistics/skills` không lọc `boTheId`. Vượt → 422 `quyenLoi = THONG_KE_NANG_CAO`. Khi không truyền tham số, Free vẫn nhận số liệu 7 ngày, toàn bộ bộ thẻ như hiện tại, nên bảng điều khiển không đổi.
- **FE:** hiện "còn x/15 bài hôm nay" trên màn chọn luyện tập (dạng bài nâng cao có biểu tượng khóa với Free) và "còn x/2 lượt giải thích" cạnh nút "AI giải thích" (đọc `GET /me/service-quota`). Ở màn thống kê, các lựa chọn khoảng ngày dài hơn 7 ngày và bộ lọc bộ thẻ hiện biểu tượng khóa. Hộp gợi ý nâng cấp nói rõ gói nào mở khóa và được thêm bao nhiêu.

Cơ sở giá (ước tính 22/11/2026, 1 USD ≈ 26.000 đ, chưa đối chiếu hóa đơn thật): AI văn bản ≈ 50 đ/lượt, ảnh ≈ 520–1.050 đ/lượt, TTS có cache ≈ 10 đ, chấm phát âm ≈ 40 đ, phí cổng ≈ 2%. Người dùng hoạt động 15 ngày/tháng dùng 20% hạn mức tốn ≈ 16.000 đ (PRO) và ≈ 45.000 đ (PREMIUM) nên biên lợi nhuận ≈ 75% và ≈ 63%; người dùng hết hạn mức mỗi ngày có thể lỗ nên giữ hạn mức ảnh thấp. Ước tính lại theo bảng 30/11/2026, cùng giả định: PRO bỏ ảnh (−≈ 7.000 đ) và thêm 20 lượt AI văn bản (+≈ 3.000 đ) nên ≈ 12.000 đ/tháng; PREMIUM thêm 20 lượt AI (+≈ 3.000 đ) nên ≈ 48.000 đ/tháng; biên so với giá tháng ≈ 83% và ≈ 61%. Free tối đa 4 lượt AI văn bản/ngày (≈ 200 đ) thay vì 3.

Gói `FREE` luôn giá 0, luôn `hoat_dong = true` và không tạo đơn thanh toán; Admin chỉ sửa tên, giới hạn thẻ, cờ quyền lợi và hạn mức của nó. Gói trả phí có giá tối thiểu 5.000 đ mỗi chu kỳ khi dùng VNPAY và 1.000 đ khi dùng cổng mô phỏng. Chu kỳ `THANG` cộng 1 tháng dương lịch, `NAM` cộng 1 năm dương lịch, tính theo múi giờ kinh doanh `Asia/Ho_Chi_Minh`.

**Khi không có gói hiệu lực** (chưa mua, hết hạn hoặc đã hủy):
- `EntitlementService.planCode` trả `FREE`; quyền lợi đọc trực tiếp `het_han_at` nên quá giờ hết hạn là về `FREE` ngay, không chờ tác vụ nền.
- **Không xóa dữ liệu**: bộ, thẻ, tiến độ SRS, lịch sử, sổ tay, điểm giữ nguyên. Thẻ vượt 300 vẫn ôn được, chỉ không thêm thẻ mới cho tới khi xóa bớt hoặc mua gói.
- FE: hiển thị nhãn gói hiện tại; khi API trả 422 có `details.goiCanNangCap` hoặc 429 hết lượt thì mở hộp gợi ý nâng cấp dẫn tới UI55.

**Dùng thử** (`chuong_trinh_uu_dai.ma = DUNG_THU`, mặc định `PREMIUM` 7 ngày): `POST /me/subscription/trial` một lần cho tài khoản chưa từng có `dang_ky_goi`; tạo đăng ký `nguon = DUNG_THU`. ~~FE gọi ngay sau thiết lập lần đầu.~~ Từ B3.28 (chốt 30/11/2026): chỉ nhận được khi đã có ít nhất `chuong_trinh_uu_dai.so_ngay_hoc_toi_thieu` (mặc định 3, Admin sửa được, 0 = không yêu cầu) ngày đủ điều kiện chuỗi (`su_dung_hoc_ngay.so_luot_hop_le ≥ 5`, §15.1); chưa đủ → 422 `CHUA_DU_DIEU_KIEN_DUNG_THU` kèm `details.soNgayConThieu`. `GET /me/subscription` trả thêm `duocDungThu` (boolean) và `soNgayHocConThieu`. FE không gọi sau thiết lập lần đầu nữa; khi `duocDungThu = true` hiện thẻ mời dùng thử ở UI12 và nút "Dùng thử Premium 7 ngày" trong hộp gợi ý nâng cấp. Tài khoản đã nhận dùng thử trước B3.28 giữ nguyên. Mua gói khi đang dùng thử thì gói mua thay thế ngay phần dùng thử (mua cùng gói thì cộng dồn).

**Khuyến mãi** (`khuyen_mai`, Admin tạo/sửa ở `/admin/promotions`): có `ma` (người học nhập) hoặc để trống `ma` (tự áp dụng); giảm `PHAN_TRAM` (1–100) hoặc `SO_TIEN`; giới hạn theo gói, chu kỳ, khoảng thời gian, tổng lượt, lượt mỗi người và cờ chỉ lần mua đầu. Lượt chỉ tính giao dịch `THANH_CONG`, nên nhiều đơn chờ cùng lúc có thể vượt nhẹ tổng lượt (chấp nhận). Không cộng dồn: máy chủ chọn mức giảm lớn nhất giữa mã đã nhập, khuyến mãi tự áp dụng và ưu đãi HSSV.

**Ưu đãi học sinh, sinh viên** (`chuong_trinh_uu_dai.ma = HSSV`, mặc định `PRO` giảm 100% trong 180 ngày, tên miền `edu.vn`; từ B3.28 mặc định đổi thành `PRO` giảm 50%, áp dụng khi mua trong thời gian xác minh còn hiệu lực, migration chỉ đổi khi dòng vẫn đúng giá trị mặc định cũ để không ghi đè cấu hình Admin, đăng ký HSSV đã nhận giữ đến hết hạn; Admin sửa gói, % giảm, số ngày, số suất tối đa, danh sách tên miền, trạng thái):
- Xác minh `POST /me/student-verifications`: email tài khoản đã xác thực thuộc tên miền được chấp nhận → duyệt ngay (`EMAIL`); nếu không thì gửi `tepTheId` ảnh thẻ đã tải lên → `CHO_DUYET`, Admin duyệt/từ chối có lý do ở `/admin/student-verifications`. Xác minh có hiệu lực 365 ngày.
- Giảm 100%: người học bấm nhận `POST /me/student-offer/claim` → tạo đăng ký `nguon = HSSV` số ngày đã cấu hình; mỗi tài khoản nhận một lần, tôn trọng số suất; không nhận khi đang có gói trả phí còn hạn.
- Giảm dưới 100%: không có nút nhận, phần giảm tự trừ khi mua đúng gói trong thời gian xác minh còn hiệu lực.

**Nâng cấp giữa kỳ:** đang `PRO` trả phí còn hạn mua `PREMIUM` → đơn `nang_cap = true`, `khau_tru = min(số tiền đơn gần nhất của gói cũ, số tiền đó × số ngày còn lại / số ngày chu kỳ)`. Thanh toán thành công thì đăng ký cũ chuyển `HET_HAN` tại thời điểm thanh toán và đăng ký mới bắt đầu ngay. Hạ gói giữa kỳ vẫn bị từ chối 422.

**Giá đơn:** `so_tien = max(gia_goc − giam_gia − khau_tru, min(gia_goc, 5.000 đ))`; với VNPAY, cấu hình cũ có giá chu kỳ dưới 5.000 đ trả 422 ở báo giá và checkout; đơn lưu `gia_goc`, `giam_gia`, `khau_tru`, `khuyen_mai_id`, `ma_khuyen_mai`, `uu_dai_hssv`, `nang_cap` để biên nhận và đối soát. Đổi giá gói hay khuyến mãi chỉ ảnh hưởng đơn tạo sau đó. `POST /billing/quotes` trả cùng phép tính cho UI55 trước khi tạo đơn.

**Luồng mua:**
1. User chọn gói, chu kỳ và có thể nhập mã khuyến mãi ở UI55 → `POST /billing/quotes` để xem giá → `POST /billing/checkouts {goiMa, chuKy, maKhuyenMai?}`. Máy chủ tạo đơn `CHO_THANH_TOAN` với số tiền tính ở máy chủ theo quy tắc giá đơn trên (không tin số tiền từ trình duyệt), ký URL thanh toán VNPay (HMAC-SHA512) và trả `paymentUrl`. Gửi lại cùng gói, chu kỳ và mã khuyến mãi yêu cầu khi đơn còn chờ và còn hạn trả 201 với cùng mã đơn và URL nếu cấu hình cổng còn khớp. Đổi cổng hoặc khóa VNPAY khi đơn còn hạn trả 409; checkout mới dùng cấu hình hiện hành sau khi đơn hết hạn. Đơn khác gói đang chờ vẫn chặn bằng 409.
2. Trình duyệt chuyển sang trang VNPay; người học nhập thẻ nội địa/quốc tế hoặc quét VNPAY-QR **trên trang của cổng**. Hệ thống không nhận, không lưu số thẻ, CVV.
3. VNPay gọi IPN `GET /billing/vnpay/ipn` và chuyển trình duyệt về `GET /billing/vnpay/return`. Cả hai kiểm chữ ký, mã merchant, cổng của đơn, mã đơn và số tiền. Với VNPAY, chỉ IPN khóa tài khoản và đơn rồi ghi kết quả. IPN hợp lệ lần đầu trả `00`, gọi lặp trả `02`. Đơn quá 15 phút giữ `HET_HAN`; IPN thành công đến muộn lưu mã giao dịch và `vnp_PayDate` một lần để đối soát. Return chỉ chuyển UI57 đọc trạng thái. Cổng mô phỏng vẫn xác nhận qua Return.
4. Thành công → tạo/gia hạn `dang_ky_goi`: chưa có gói hoặc gói đã hết hạn thì bắt đầu ngay (`bat_dau_at = hoan_tat_at`); đang cùng gói còn hạn thì cộng dồn từ `het_han_at` cũ. Đang dùng thử/HSSV gói khác → thay thế ngay. Đang gói trả phí thấp hơn → đơn nâng cấp thay thế ngay. Đang gói trả phí cao hơn → từ chối tạo đơn 422.
5. Trang kết quả UI57 đọc `GET /billing/transactions/{maDon}`. Với đơn chờ, trang truy vấn mỗi 2 giây trong tối đa 60 giây rồi cho kiểm tra lại thủ công. Khi đơn thành công, trang làm mới dữ liệu quyền lợi và có nút về UI12. UI56 liệt kê giao dịch và biên nhận HTML in được.

**Nhắc sắp hết hạn và chuyển hết hạn** (B3.12b, dùng bảng `thong_bao` của B3.7):
- `SubscriptionExpiryJob` chạy mỗi 15 phút cùng bộ lập lịch của B3.7; Admin gọi chạy ngay được bằng công cụ demo.
- Số ngày còn lại `N = ngày địa phương(het_han_at) − ngày địa phương(now)` theo múi giờ của User.
- Khi `now < het_han_at`, `0 ≤ N ≤ 7`, giờ địa phương ≥ 08:00 và hôm nay chưa có thông báo `GOI_SAP_HET_HAN`: tạo một thông báo "Gói {tên} còn N ngày, hết hạn lúc HH:mm dd/MM/yyyy" (N = 0: "hết hạn hôm nay lúc HH:mm"), có liên kết tới UI55. Kết quả: bắt đầu nhắc trước 1 tuần, **mỗi ngày đúng một lần**, tối đa 8 lần (ngày D−7 đến ngày D).
- Chống trùng: unique `(nguoi_dung_id, loai, ngay_dia_phuong)` trên `thong_bao`; chạy lại, chạy song song hay Admin bấm chạy ngay cũng không tạo thêm trong cùng ngày.
- Khi `now ≥ het_han_at`: chuyển `HET_HAN` bằng UPDATE có điều kiện `trang_thai = 'HIEU_LUC'` (chạy lại không đổi gì) và tạo một thông báo `GOI_DA_HET_HAN` (khóa theo `dang_ky_goi.id`).
- Kênh: trong ứng dụng luôn gửi (thông báo giao dịch, không phụ thuộc nút tắt nhắc học); email gửi khi `cai_dat_thong_bao.nhan_email = true`.
- Gia hạn thành công thì `het_han_at` lùi ra xa nên tự hết nhắc.
- Banner: `GET /me/subscription` trả `{goiMa, tenGoi, trangThai, batDauAt, hetHanAt, soNgayConLai}` (`trangThai` thêm `CHUA_CO_GOI` khi chưa từng mua; sửa 16/11/2026) tính tại thời điểm gọi; AppShell hiện banner vàng khi `soNgayConLai ≤ 7`, đỏ khi `≤ 1`, không phụ thuộc tác vụ nền.

**Áp quyền lợi theo gói** (`EntitlementService`, đọc gói hiệu lực): `QuotaService` (B3.1) lấy hạn mức AI/ảnh theo gói; tạo thẻ, nhập Excel, sao chép bộ, commit thẻ AI kiểm giới hạn thẻ; đánh giá phát âm (B3.4b) kiểm cờ `phat_am`; cờ `bo_mau_cao_cap` và bộ mẫu cao cấp đã bỏ ở V47; thống kê theo khoảng dài hoặc theo bộ thẻ kiểm cờ `thong_ke_nang_cao` (B3.26); tạo bài luyện tập giữ hạn mức `LUYEN_TAP` (B3.26). Vượt quyền lợi → 422 `BUSINESS_RULE` kèm `details {quyenLoi: GIOI_HAN_THE|PHAT_AM|THONG_KE_NANG_CAO, goiCanNangCap}` (giới hạn thẻ thêm `gioiHanThe`, `soTheHienCo`; sửa 16/11/2026); hết hạn mức ngày → 429 như §14.2. Thẻ đã có vượt giới hạn vẫn giữ và học được; chỉ chặn tạo thẻ mới.

**Quản lý thanh toán (Admin, UI59 `/quan-tri/thanh-toan`):**
- Giao dịch: `GET /admin/payments` (lọc trạng thái, gói, khoảng ngày, email; phân trang), `GET /admin/payments/{maDon}` (chi tiết, dữ liệu cổng trả về, không có trường thẻ).
- Gói của người dùng: `GET /admin/subscriptions` (lọc trạng thái, gói, email, `sapHetHan=7`).
- Cấu hình gói: `GET /admin/plans`, `PUT /admin/plans/{ma}` (giá, hạn mức, cờ quyền lợi, `hoat_dong`; có `version`, cũ → 409). Đơn đã tạo giữ số tiền lúc tạo.
- Công cụ demo (chỉ bật khi `app.billing.demo-tools=true`; tắt khi triển khai thật): `PATCH /admin/subscriptions/{id}/expiry {hetHanAt, lyDo}` sửa ngày hết hạn; `POST /admin/subscriptions/expiry-check` chạy ngay `SubscriptionExpiryJob`. Lý do bắt buộc (10–500 ký tự), ghi `nhat_ky_quan_tri`.
- Không hoàn tiền, không cấp gói thủ công, không sửa hay xóa giao dịch.

**Thống kê doanh thu (Admin, UI58 `/quan-tri/doanh-thu`):**
- `GET /admin/revenue?ky=THANG|QUY|NAM&nam=2026` (kỳ `NAM` dùng `tuNam`, `denNam`, mặc định 5 năm gần nhất).
- Chỉ tính giao dịch `THANH_CONG`; gom theo `hoan_tat_at` đổi sang múi giờ kinh doanh `Asia/Ho_Chi_Minh` (`app.billing.business-zone`); kỳ không có giao dịch vẫn trả 0. Tiền là số nguyên VND, không dùng số thực.
- Trả `{ky, nam, tongDoanhThu, soGiaoDich, soVoiKyTruocPhanTram, cacKy: [{nhan, tuNgay, denNgay, doanhThu, soGiaoDich, theoGoi: {PRO, PREMIUM}}], tongQuan: {soGoiHieuLuc, soSapHetHan7Ngay, tyLeThanhCong}}`. `tyLeThanhCong` = phần trăm (0–100, 1 chữ số thập phân) của `THANH_CONG / (THANH_CONG + THAT_BAI + HET_HAN)` theo `tao_at` trong khoảng đang xem (chốt 16/11/2026); đơn đang chờ không tính. `soVoiKyTruocPhanTram` = null khi kỳ trước bằng 0.
- Dữ liệu demo: seed giao dịch `THANH_CONG` có `ma_don` tiền tố `DEMO-` trải 2025–2026, chỉ nạp ở profile `demo`.

**Kiểm soát:** khóa bí mật cổng ở biến môi trường; demo dùng sandbox; đơn quá 15 phút chưa xác nhận → `HET_HAN`; lưu dữ liệu cổng trả về (không có trường thẻ) để đối soát; tạo đơn tối đa 5 lần/10 phút/người. Chạy máy cục bộ thì IPN không tới được, nên `return` cũng xác nhận qua cùng hàm; khi triển khai mở IPN công khai.

**Lý do trả tiền ngoài số lượt (chốt 30/11/2026, B3.29).** Công cụ AI miễn phí bên ngoài làm được sửa câu, giải thích từ; chúng không có dữ liệu học của người dùng. Gói trả phí vì vậy bán thêm các tính năng dùng chính dữ liệu đó. Ba cờ mới ở `goi_dich_vu`: `ca_nhan_hoa` (PRO, PREMIUM), `phat_am_chuyen_sau` và `hoi_thoai_ai` (chỉ PREMIUM); loại hạn mức mới `HOI_THOAI` (FREE 0, PRO 0, PREMIUM 60/ngày). Thiếu cờ → 422 `BUSINESS_RULE` `details.quyenLoi` = tên cờ (`CA_NHAN_HOA`, `PHAT_AM_CHUYEN_SAU`, `HOI_THOAI_AI`) và `goiCanNangCap`.

| Tính năng | Gói | Dữ liệu dùng | API |
|---|---|---|---|
| Ôn riêng từ hồ sơ lỗi | Xem hồ sơ: mọi gói; bài ôn AI và bài luyện `HO_SO_LOI`: `ca_nhan_hoa` | `loi_hoc_tap` 28 ngày gần nhất (từ hay sai, nhóm lỗi chính), `cap_tu_de_nham` | `GET /practice/personal-review`, `POST /practice/personal-review/plan` (mỗi tuần một bài, tính từ thứ Hai theo múi giờ người dùng; đã có → 200 trả lại bài cũ; lỗi → được tạo lại), `POST /practice/sessions` `nguon = HO_SO_LOI` |
| Sửa câu nhớ lỗi hay lặp | `ca_nhan_hoa` | Lỗi `NGU_PHAP`, `CHINH_TA`, `TU_VUNG` trong 30 lần sửa câu gần nhất | `POST /ai/sentence-feedback` (prompt `sentence-v2`, kết quả thêm `loiLapLai`); gói khác vẫn `sentence-v1`, `loiLapLai = []` |
| Mục tiêu thi | Đặt mục tiêu và số từ/ngày: mọi gói; dự báo: `ca_nhan_hoa` | `tien_do_the` (thẻ `DANG_HOC`, `ON_TAP`, `HOC_LAI`), lần ôn đầu tiên của mỗi thẻ trong 14 ngày (`lich_su_on`) | `GET/PUT/DELETE /me/exam-goal` (bảng `muc_tieu_thi`, một dòng mỗi người) |
| Phát âm từng âm | `phat_am_chuyen_sau` | Điểm âm vị của mỗi lần chấm (`diem_am_vi`, Azure `Granularity=Phoneme`, bảng chữ IPA) | `GET /pronunciation/phonemes?soNgay=7|30|90`, `GET /pronunciation/phonemes/drill?amVi=` |
| Hội thoại AI | `hoi_thoai_ai` + hạn mức `HOI_THOAI` | 6 từ người học đang học (sắp đến hạn ôn trước) | `POST/GET /ai/conversations`, `GET /ai/conversations/{id}`, `POST /ai/conversations/{id}/messages` (tối đa 20 lượt người học; AI đang trả lời → 409) |

Ghi điểm âm vị cho mọi lần chấm (kể cả gói chưa có cờ) để khi nâng cấp đã có lịch sử. Âm yếu: điểm trung bình < 70 và ít nhất 2 lần. Bài ôn AI dùng hạn mức `AI_GIAI_THICH`. Chấm phát âm khi demo phải đặt `app.speech.provider=azure`; `fake` chỉ để phát triển, kết quả gắn `moPhong`.

## 7. Thiết kế lịch ôn ngắt quãng

### 7.1. Đơn vị theo dõi

Tiến độ có khóa duy nhất **(nguoi_dung_id, the_id, chieu_hoc)**. Hai chiều có lịch, độ dễ, số lần quên và lịch sử độc lập.

Các trạng thái:

- `MOI`: chưa học.
- `DANG_HOC`: đang ở các bước ghi nhớ ban đầu.
- `ON_TAP`: đã tốt nghiệp bước học đầu và có khoảng ôn tính bằng ngày.
- `HOC_LAI`: trả lời quên ở giai đoạn ôn.
- `TAM_NGUNG`: không đưa vào hàng đợi.

“Đến hạn” và “quá hạn” là trạng thái tính từ `han_on_at`, không cần hai trạng thái lưu riêng. Thẻ quá hạn khi `han_on_at < now`; hiển thị mức trễ theo ngày địa phương khi cần. Hiện thực có ba cách đếm: thống kê theo bộ (`dueByDeck`) coi quá hạn là `han_on_at` trước đầu ngày địa phương; hàng đợi học (`dueQueue`) lấy thẻ `han_on_at <= now`; hiển thị chi tiết dùng `< now`. Khi viết UI cần chọn đúng định nghĩa cho từng màn hình. Tiến độ theo bộ (UI21, `GET /decks/{id}/progress`, B2.5 dự kiến, **đề xuất**) dùng quy tắc của `dueByDeck` theo ngày địa phương và đếm theo thẻ-chiều; `TAM_NGUNG` và thẻ chưa có tiến độ (`MOI`) tách nhóm riêng.

### 7.2. Biến thể SM-2 đề xuất [Thiết kế]

Đây là quy tắc triển khai đề xuất, không phải thuật toán mới và không đồng nhất hoàn toàn với SM-2 nguyên bản.

- `EF` ban đầu = 2,5; tối thiểu = 1,3.
- Ánh xạ mức: Quên → `q=1`; Khó → `q=3`; Nhớ → `q=4`; Dễ → `q=5`.
- Khi thẻ ở `ON_TAP`, cập nhật:

```text
EF_moi = max(1.3, EF_cu + 0.1 - (5-q) * (0.08 + (5-q)*0.02))
```

| Trạng thái hiện tại | Quên | Khó | Nhớ | Dễ |
|---|---|---|---|---|
| MOI | DANG_HOC; sau 1 phút, bước 0 | DANG_HOC; sau 5 phút, bước 0 | DANG_HOC; sau 10 phút, bước 1 | ON_TAP; sau 4 ngày, lần thành công 1 |
| DANG_HOC bước 0 | Sau 1 phút, bước 0 | Sau 10 phút, sang bước 1 | Sau 10 phút, bước 1 | ON_TAP; sau 4 ngày, lần thành công 1 |
| DANG_HOC bước 1 | Sau 1 phút, về bước 0 | ON_TAP; sau 1 ngày, lần thành công 1 | ON_TAP; sau 1 ngày, lần thành công 1 | ON_TAP; sau 4 ngày, lần thành công 1 |
| ON_TAP | HOC_LAI; sau 10 phút; tăng số lần quên; đặt lại chuỗi thành công | Sau max(I+1, round(I×1,2)) ngày | Nếu chuỗi thành công = 1: sau 6 ngày; nếu ≥2: max(I+1, round(I×EF_moi)) ngày | Nếu chuỗi thành công = 1: sau round(6×1,3) = 8 ngày; nếu ≥2: max(I+1, round(I×EF_moi×1,3)) ngày |
| HOC_LAI | Sau 1 phút, giữ HOC_LAI | Sau 10 phút, giữ HOC_LAI | ON_TAP; sau 1 ngày, lần thành công 1 | ON_TAP; sau 2 ngày, lần thành công 1 |

`I` là khoảng ôn cũ theo ngày; các mức Khó/Nhớ/Dễ ở `ON_TAP` đều tăng chuỗi thành công một lần. Khoảng ôn giới hạn tối đa 365 ngày là cấu hình đề xuất cho bản minh họa. Chỉ cập nhật EF theo công thức ở `ON_TAP`, tránh giảm EF lặp trong bước học lại ngắn.

Phiên bản `SM2-VN-2` (chốt 03/11/2026, RS-005): ở `ON_TAP` với chuỗi thành công = 1, mức Dễ lấy mốc 6 ngày của Nhớ rồi nhân 1,3 (8 ngày). Ở `SM2-VN-1`, mức này cho `max(I+1, round(I×EF×1,3))`, ra 3 ngày khi I = 1, ngắn hơn Nhớ. Các lượt cũ trong `lich_su_on` giữ nhãn `SM2-VN-1`. Quy ước triển khai từ B2.1 (**đề xuất**, giữ nguyên ở `SM2-VN-2`): `round` là làm tròn gần nhất, đúng `.5` làm tròn lên (HALF_UP); mỗi "ngày" của khoảng ôn được quy đổi thành `now + N×24 giờ` qua một hàm duy nhất, chưa dùng ngày lịch địa phương/giờ ôn. Hai quy ước này chưa được duyệt như quy tắc cố định; đổi chúng chỉ cần sửa `SrsCalculator` và nâng phiên bản thuật toán.

Phiên bản `SM2-VN-3` (03/12/2026, ôn sớm): thẻ `ON_TAP` được chấm khi còn hơn 12 giờ mới đến `han_on_at` (ví dụ học riêng một bộ) là ôn sớm. Khó/Nhớ/Dễ giữ nguyên EF, khoảng ôn, chuỗi thành công và hạn; lượt ôn vẫn ghi `lich_su_on` và vẫn tính lượt hợp lệ. Quên vẫn chuyển `HOC_LAI` như bảng trên. Còn từ 12 giờ trở xuống thì tính như đến hạn. Trước đó, chấm Nhớ liên tiếp trong một buổi làm khoảng ôn tăng tới 238 ngày.

Phiên bản `SM2-VN-4` (03/12/2026, khoảng cách bước ngắn): thẻ `DANG_HOC`/`HOC_LAI` được chấm Khó/Nhớ/Dễ khi còn hơn 8 phút mới đến hạn (tức là gặp lại chưa tới 2 phút sau bước 10 phút) thì giữ nguyên trạng thái và hạn, `laiTrongPhien=false`, thẻ chờ phiên sau. Quên vẫn tính như thường. `duKien` của bước ngắn tính tại thời điểm đến hạn.

Bằng chứng từ câu trả lời (03/12/2026): (1) `POST /learning/sessions/{id}/reviews` nhận thêm `cauTraLoi` tùy chọn; ở chiều `VI_EN`, có `cauTraLoi` mà gõ sai thì chỉ nhận `QUEN`, lệch một ký tự nhận thêm `KHO`, mức khác trả 400 `danhGia`. (2) Nộp bài luyện có câu trả lời sai (không tính câu bỏ trống): thẻ `ON_TAP` còn hơn một ngày mới đến hạn được kéo về `now + 24 giờ`, khoảng ôn còn một nửa (tối thiểu 1), EF và chuỗi giữ nguyên; `CHON_NGHIA`, `GHEP_TU` tác động chiều `EN_VI`, các dạng khác tác động `VI_EN`. Không ghi `lich_su_on`. (3) `hangDoi[].duKien` và `duKien` trong kết quả chấm là số giây tới hạn mới của từng mức.

Phiên bản `SM2-VN-5` (03/12/2026, đã chốt; thay quy tắc 8 phút của `SM2-VN-4` và phần phạt, `cauTraLoi` ở đoạn trên):

- Bước `DANG_HOC`/`HOC_LAI` chấm Khó/Nhớ/Dễ khi còn hơn 9 phút mới đến hạn (cách lượt trước dưới 1 phút sau bước 10 phút) thì giữ nguyên.
- Thẻ còn ở bước học được xếp lại cuối hàng đợi khi phiên còn giờ, kể cả khi hạn nằm sau giờ kết thúc; lượt bị giữ nguyên chỉ xếp lại khi còn thẻ khác đang chờ.
- Ở `VI_EN`, mức khác `QUEN` bắt buộc có `cauTraLoi` (thiếu: 400 `cauTraLoi`). Lệch một ký tự chỉ tính khi từ dài từ 5 ký tự và đúng chữ đầu. `tuNhanDung=true` cho phép tự nhận từ đồng nghĩa, tối đa `KHO`.
- Trả lời sai bài luyện: thẻ `ON_TAP` có hạn xa hơn 24 giờ hoặc khoảng ôn lớn hơn 1 được đặt hạn `min(hạn cũ, now + 24 giờ)`, khoảng ôn 1, chuỗi thành công 2 (lần Nhớ kế tiếp khoảng 3 ngày), EF giữ nguyên; mỗi lần ghi một dòng `keo_lich_on` (V63).
- Excel thẻ thêm bốn cột tùy chọn `viDu2En`, `viDu2Dich`, `viDu3En`, `viDu3Dich`.

Phiên bản `SM2-VN-6` (03/12/2026, sau đánh giá toàn diện; thay các quy tắc tương ứng của `SM2-VN-5`):

- Bước `DANG_HOC`/`HOC_LAI` chấm Khó/Nhớ/Dễ khi còn hơn 9 phút mới đến hạn bị từ chối 422 `BUSINESS_RULE`: không ghi `lich_su_on`, không tính lượt, thẻ giữ trong hàng đợi. Giao diện chờ đến lúc được chấm.
- `tuNhanDung=true` với từ gõ không khớp: tối đa `KHO`; ở `ON_TAP` đến hạn thì giữ nguyên khoảng ôn, EF, chuỗi (hạn mới = `now + khoảng ôn`). `lich_su_on` lưu `cau_tra_loi`, `tu_nhan_dung` (V64).
- Trả lời sai bài luyện: thẻ `ON_TAP` (hạn xa hơn 24 giờ hoặc khoảng ôn lớn hơn 1) được đặt hạn `min(hạn cũ, now + 24 giờ)`, khoảng ôn `max(1, round(I×0,25))`, chuỗi 2, mỗi thẻ mỗi chiều tối đa một lần trong 24 giờ.
- Hồ sơ tác giả công khai chỉ mở khi người đó có bộ công khai (chủ tài khoản luôn xem được của mình); hoạt động học công khai mặc định tắt (V65).

**Ví dụ:** thẻ mới chọn Nhớ → 10 phút; tại bước 1 chọn Nhớ → 1 ngày; lần ôn kế tiếp chọn Nhớ → 6 ngày; sau đó chọn Nhớ với EF=2,5 → 15 ngày. Chiều Việt–Anh không thay đổi nếu chỉ học chiều Anh–Việt.

Phiên bản `SM2-VN-7` (03/12/2026, sửa đợt 2 sau đánh giá V2): thẻ đang học bước đầu được chấm toàn Khó vẫn ra khỏi bước ngắn (bước 0 → bước 1 sau 10 phút; bước 1 → ôn tập sau 1 ngày). Lượt `tuNhanDung` không đẩy bước học và không cộng điểm thưởng. Thẻ đã quên từ 8 lần được giao diện gợi ý sửa hoặc tạm ngưng, không tự tạm ngưng.

Phiên học (đợt 2): quỹ thời gian 3, 5, 10 hoặc 20 phút (V69); từ mới mặc định của hồ sơ mới là 5. Khi phiên thường không có thẻ đến giờ, thẻ ôn đến hạn trong ngày và còn không quá 12 giờ được đưa vào; nếu vẫn rỗng, thông báo lỗi nêu chiều còn thẻ hoặc giờ mở thẻ kế tiếp.

Quản trị (đợt 2): yêu cầu công khai đã duyệt gần nhất có cờ `suaSauDuyet` khi thẻ của bộ được thêm, sửa hoặc xóa sau lúc duyệt; quyết định xác minh học sinh, sinh viên gửi thông báo `KET_QUA_HSSV`; chỉ tác vụ `XOA_TAI_KHOAN` đang lỗi được chạy lại bằng `POST /admin/jobs/{id}/retry` có lý do và nhật ký; thư hệ thống đặt `Reply-To` là `app.mail.support` (V70).

### 7.3. Quy tắc hàng đợi và thời gian

- Lưu thời điểm dưới dạng UTC; quy đổi hiển thị/mục tiêu theo múi giờ IANA của User, ví dụ `Asia/Ho_Chi_Minh`.
- Bước phút tính từ thời điểm máy chủ nhận kết quả; bước ngày hiện tính `now + N×24 giờ` (phiên bản thuật toán `SM2-VN-6`, xem §7.2), không trộn với bước phút. Ngày lịch theo múi giờ của phiên và giờ ôn là phương án chờ duyệt; chỉ áp dụng khi nhóm chốt, khi đó nâng phiên bản thuật toán và thêm nơi lưu giờ ôn.
- Giới hạn từ mới tính theo thẻ vật lý lần đầu học trong ngày, không tính hai lần vì học cả hai chiều; hai chiều vẫn có tiến độ riêng.
- Thẻ đến hạn không bị mất chỉ vì hết hạn mức từ mới.
- Khối lượng phiên dựa trên quỹ thời gian và thời gian trung bình của các lượt gần đây; chưa có dữ liệu thì dùng giá trị mặc định và ghi là ước tính.
- Phút học của một ngày (**đề xuất**, B2.12): tổng `lich_su_on.thoi_gian` của các lượt ôn trong ngày địa phương (mỗi lượt đã cắt ở 120000 ms khi ghi), cộng `lan_lam_bai.thoi_gian` của bài luyện nộp trong ngày theo `nop_at` (B2.8, đã triển khai 03/11/2026; thời gian đã cắt ở `min(client, nộp − tạo bài, số đơn vị × 120000)`). `soPhut` làm tròn xuống phút; “đạt mục tiêu” so tổng mili giây với `phutMoiNgay × 60000`. `GET /learning/today` (`daHocHomNay`) và `GET /statistics/overview` (`theoNgay`, `tongPhut`; B2.10, đã triển khai 03/11/2026) dùng chung một cách tính (`StudyTimeService.days`); `tongPhut` là tổng `soPhut` các ngày. Ước tính 20 giây/lượt chỉ dùng cho khối lượng còn lại (`uocTinhPhut`), không dùng cho thời gian đã học.
- Không thêm thẻ tạm ngưng, đã xóa hoặc không còn quyền truy cập.
- Tự đánh giá có thể chủ quan; bài luyện kỹ năng được lưu riêng để bổ sung minh chứng.

### 7.3a. Chọn thẻ mới theo trình độ [Đã triển khai, chốt 03/12/2026, B3.32]

Chỉ áp cho thẻ mới; thẻ đến hạn và hạn mức từ mới mỗi ngày không đổi.

| Trình độ | Đúng tầm (`doKho`) | Thử thách (20%) | Dễ hơn (10%) |
|---|---|---|---|
| MOI_BAT_DAU | 1–2 | 3 | không có, phần này dồn vào đúng tầm |
| CO_BAN | 2 | 3 | 1 |
| TRUNG_CAP | 3 | 4 | 2 |
| NANG_CAO | 4–5 | không có, phần này dồn vào đúng tầm | 3 |

- Chia suất theo phương pháp phần dư lớn nhất; thiếu thẻ ở mức nào thì bù mức gần nhất (cùng khoảng cách lấy mức thấp trước). Còn thẻ mới và còn suất thì phiên không rỗng.
- Học riêng một bộ: `thuTuTuMoi` = `THEO_TRINH_DO` (mặc định) | `THEO_BO` | `KHO_TRUOC`. Chưa chọn trình độ thì theo thứ tự trong bộ.
- `GET /learning/today` thêm `tuMoiTheoTrinhDo {trinhDo, soDungTam, soThuThach, soOnNhe, soBuMuc}` và `goiYTrinhDo`.
- Gợi ý đổi trình độ: ít nhất 30 lượt ôn trong 14 ngày (tính từ lần đổi trình độ gần nhất nếu muộn hơn). Tỷ lệ khác Quên trên 90% gợi ý tăng một bậc, dưới 60% gợi ý giảm. Chỉ đổi khi người học đồng ý (`POST /learning/level-suggestion {trinhDoDeXuat, dongY}`); từ chối thì 14 ngày sau mới hỏi lại.
- Kiểm tra nhanh (`GET|POST /learning/placement`): 10 từ lấy từ bộ mẫu, 2 từ mỗi mức; đúng 0–3 đề xuất Mới bắt đầu, 4–5 Cơ bản, 6–7 Trung cấp, 8–10 Nâng cao. Kết quả không tự lưu, bỏ qua được.
- Bài luyện nguồn bộ thẻ ưu tiên thẻ theo cùng tỷ lệ; đáp án nhiễu ưu tiên cùng từ loại rồi độ khó gần nhất. Bộ "Dành cho bạn" xếp theo khoảng cách trình độ.
- `doKho` của bộ mẫu gán theo tần suất (NGSL 1.2, TSL 1.2, NAWL 1.2 của Browne và cộng sự, CC BY-SA 4.0): hạng NGSL 1–700 → 1; 701–1700 → 2; còn lại của NGSL → 3; TSL → 4; NAWL → 5. Cụm từ lấy mức cao nhất của các từ thành phần. Từ ngoài danh sách giữ mức cũ, liệt kê ở `data/do_kho_ngoai_danh_sach.xlsx`. Công cụ `data/assign_difficulty.py`, áp bằng `R__library_zz_do_kho.sql`. Đây là mức theo tần suất, không phải mức CEFR.
- "Tôi biết từ này rồi" (`POST /learning/sessions/{id}/known {theId}`, hoàn tác `DELETE .../known/{theId}`): chiều đang học chuyển `ON_TAP`, khoảng ôn 30 ngày, giữ EF; không ghi `lich_su_on`, không tính điểm, chuỗi, hạn mức từ mới.
- Sổ tay và gợi ý `QUEN_NHIEU` đếm mọi lượt Quên trong 30 ngày (kể cả từ mới), ngưỡng 3. Lượt Quên ở bước học ngắn thôi được đếm khi sau đó thẻ đã được nhớ ở một lượt ôn `ON_TAP`. Câu bài luyện bỏ trống không tự đưa vào sổ tay. Thêm gợi ý `SAI_BAI_LUYEN`: từ trả lời sai (không tính bỏ trống) trong 7 ngày, tối đa 10 từ.

### 7.4. Đồng thời và chống ghi trùng

Mỗi kết quả mang `client_event_id`, `phien_id`, `the_id`, `chieu_hoc` và `expected_version`. Trong một giao dịch:

1. Kiểm tra quyền sở hữu phiên (khóa dòng phiên để các lượt cùng phiên xếp hàng).
2. Kiểm tra sự kiện đã được lưu chưa; nếu có, trả lại kết quả cũ, không kiểm lại trạng thái phiên hay hàng đợi (retry sau khi thẻ đã trả lời hoặc phiên đã kết thúc vẫn nhận kết quả cũ).
3. Kiểm tra phiên còn đang học (đã kết thúc: xung đột), thẻ thực sự thuộc hàng đợi và chưa trả lời, thẻ còn khả dụng, hạn mức từ mới.
4. Kiểm tra phiên bản tiến độ.
5. Ghi lịch sử gồm trạng thái trước/sau và phiên bản thuật toán.
6. Cập nhật tiến độ, hạn mức từ mới và thưởng hợp lệ.
7. Commit và trả phiên bản mới.

Hai tab cùng nộp với phiên bản cũ: một tab thành công, tab còn lại nhận xung đột và tải trạng thái mới. Không tự ghi đè.

Thời gian trả lời (chốt 03/12/2026, B5.5): giá trị lưu = min(số client gửi, 120 giây, thời gian thực từ lúc mở phiên trừ tổng thời gian các lượt của người đó đã ghi từ lúc ấy). Lượt có giá trị lưu dưới 1 giây vẫn ghi lịch sử và lịch ôn, nhưng không tính vào lượt hợp lệ (chuỗi ngày, xếp hạng), điểm, huy hiệu, thử thách. Lượt gửi bù sau khi mất mạng vẫn được tính vì thời gian thực đã trôi.

## 8. Thiết kế bài luyện và cá nhân hóa

### 8.1. Các dạng bài

| Dạng | Dữ liệu câu hỏi | Cách chấm/giới hạn |
|---|---|---|
| Chọn nghĩa/chọn từ | Một đáp án, các phương án nhiễu | So sánh ID đáp án tại máy chủ; tránh phương án cũng đúng |
| Nghe viết | Âm thanh và đáp án đã duyệt | Chuẩn hóa theo quy tắc, phân biệt lỗi chính tả |
| Điền chỗ trống | Câu ngữ cảnh, vị trí trống, đáp án hợp lệ | Có danh sách biến thể chấp nhận; không tùy ý đoán |
| Ghép từ–nghĩa | Các cặp ID | Chấm từng cặp; xáo trộn thứ tự; cặp đã bấm kiểm tra bị khóa theo lựa chọn đầu của mỗi từ |
| Nhập từ theo nghĩa | Nghĩa, từ loại, ngữ cảnh bổ sung | So khớp đáp án/biến thể đã cấu hình |
| Phân biệt cặp nhầm | Hai từ và các ngữ cảnh | Chấm đáp án cố định, giải thích khác biệt |
| Viết câu | Từ mục tiêu, câu User | AI nhận xét; không coi điểm AI là đáp án tuyệt đối |
| Kiểm tra tổng hợp | Nhiều dạng bài | Báo cáo từng kỹ năng; câu viết có kết quả riêng |

Chuẩn hóa Unicode, khoảng trắng và chữ hoa theo loại bài. Không xóa toàn bộ dấu câu, dấu nháy hoặc dấu gạch nối nếu làm thay đổi đáp án. Đề phải có bản chụp nội dung/đáp án để chỉnh sửa thẻ sau này không làm sai kết quả quá khứ.

### 8.2. Hồ sơ lỗi và mức làm chủ

- Nhóm lỗi: nghĩa, chính tả, nghe, dùng từ/ngữ cảnh, cặp nhầm, phát âm.
- Tách tỷ lệ đúng lần đầu với tỷ lệ đúng sau luyện lại.
- Mỗi kỹ năng hiển thị số lần quan sát; thiếu dữ liệu thì ghi “Chưa đủ dữ liệu”.
- Chỉ số làm chủ đề xuất: tỷ lệ đúng có trọng số theo độ gần của tối đa 20 lượt gần nhất; phản hồi AI/phát âm hiển thị riêng kèm nguồn.
- Không quy đổi tự động thành trình độ CEFR/TOEIC được chứng nhận.

B2.10 (chốt 03/11/2026, đề xuất) hiện thực `GET /statistics/skills` chỉ từ bài luyện: 5 kỹ năng theo `KyNang` (chưa có phát âm), một câu là một lượt theo `tra_loi_bai_luyen.dung`, 20 lượt gần nhất có trọng số tuyến tính 20…1, đủ dữ liệu khi ≥ 5 lượt (`app.statistics.*`), "lần đầu" là bài không phải luyện lại. Chi tiết ở [flow B2.10](luong-backend/B2.10-thong-ke-nen.md).

### 8.3. Gợi ý có minh chứng

| Mã lý do | Điều kiện đề xuất | Hành động |
|---|---|---|
| QUEN_NHIEU | Ít nhất 3 lần quên gần đây | Ôn và thêm mẹo nhớ |
| SAI_CHINH_TA | Sai ít nhất 2/5 lượt nhập gần nhất | Phiên nhập từ/nghe viết |
| CAP_DE_NHAM | Chọn nhầm hai từ trong nhiều câu | Bài phân biệt cặp từ |
| PHAT_AM_THAP | Kết quả dịch vụ dưới ngưỡng cấu hình | Nghe mẫu và ghi âm lại |
| QUA_HAN_NHIEU | Số lượt ôn quá hạn vượt số lượt mỗi ngày theo cài đặt (`phutMoiNgay×60/20`), cùng điều kiện bật `cuuLichOn` (B2.6; sửa 12/11/2026, B3.5) | Chia kế hoạch học lại |
| TIEN_BO | Thẻ từng sai/quên nhiều nhưng các lượt gần đây đều đúng, đủ ngưỡng lượt quan sát (thêm 07/11/2026, B3.5) | Ghi nhận tiến bộ, không yêu cầu hành động |

B2.9 (chốt 03/11/2026, đề xuất) dùng ba mã đầu cho sổ tay UI27, ngưỡng trong `app.notebook.*`: QUEN_NHIEU = ≥ 3 lượt `lich_su_on` Quên từ `ON_TAP` (cả hai chiều) trong 30 ngày; SAI_CHINH_TA = ≥ 2 lỗi `CHINH_TA` trong 5 lượt nhập gần nhất (câu bỏ trống không tính lượt); CAP_DE_NHAM = thẻ thuộc cặp có `so_lan_nham ≥ 2`; thêm `DANH_DAU_THU_CONG` khi người học tự đánh dấu. Sổ tay là kết quả suy ra từ lỗi, lần quên và đánh dấu; chi tiết ở [flow B2.9](luong-backend/B2.9-so-tay-cap-nham.md).

B3.5 (chốt 12/11/2026, đề xuất) hiện thực `GET /learning/recommendations` → `[{reasonCode, message, cardIds, evidence}]`, user chưa có dữ liệu → `[]`. Ba mã đầu dùng chung ngưỡng `app.notebook.*` với sổ tay. `TIEN_BO`: cửa sổ cũ `[now−30 ngày, now−7 ngày)` có ≥ 5 lượt, ≥ 3 sai và tỷ lệ sai ≥ 0,5; cửa sổ mới `[now−7 ngày, now)` có ≥ 5 lượt và không sai; "sai" = lượt ôn Quên hoặc câu luyện `dung = false`; ngưỡng ở `app.recommendations.tien-bo.*`. Mỗi thẻ một gợi ý (cặp nhầm: 2 thẻ; quá hạn: 1 gợi ý), ưu tiên theo thứ tự bảng trên, tối đa 2 gợi ý mỗi lý do và 10 gợi ý tổng, một thẻ chỉ thuộc một lý do (trừ `QUA_HAN_NHIEU`). Chi tiết ở [flow B3.5](luong-backend/B3.5-goi-y-co-ly-do.md).

Ví dụ hiển thị: “Luyện viết ‘receipt’ vì bạn viết sai 3 trong 5 lượt gần đây”, có liên kết xem các lượt liên quan. Với `TIEN_BO`: “‘reimbursement’: sai 3/5 lượt tháng trước, đúng 5/5 tuần này”. `PHAT_AM_THAP` chỉ bật khi đánh giá phát âm dùng dịch vụ thật. Ngưỡng là cấu hình thiết kế, không phải kết luận nghiên cứu.

## 9. Thiết kế trải nghiệm nổi bật — “wow” có giá trị học tập

### 9.1. Trung tâm “Hôm nay học gì?” [Gốc + Thiết kế]

Một màn hình gom thẻ đến hạn, số từ mới, mục tiêu và quỹ thời gian. Người học chọn “5 phút / 10 phút / 20 phút” rồi bắt đầu. Sau phiên, hệ thống nói rõ đã hoàn thành gì và nên làm gì tiếp theo.

Màn hình này chính là **bảng điều khiển của người học**: UI12 `/hom-nay`, trang đầu tiên sau đăng nhập và sau khởi đầu (§6.1 bước 6). Không tạo thêm route hay trang “dashboard” riêng, để không trùng với UI35 `/thong-ke`. Phần mở rộng dưới đây đã được chọn ngày 28/10/2026, là **đề xuất**; B2.12 đã triển khai ngày 31/10/2026 (`phienDangDo`, `duBaoOn`, `daHocHomNay.thoiGian`), khối hoạt động 7 ngày có API từ B2.10 (03/11/2026):

| Khối | Nội dung | Nguồn dữ liệu | Bước |
|---|---|---|---|
| Kế hoạch hôm nay | Quá hạn, đến hạn, từ mới còn lại, thời gian ước tính, nút bắt đầu | `GET /learning/today` | B2.2 |
| Tiếp tục phiên đang dở | Phiên `DANG_HOC` mới nhất bắt đầu trong ngày địa phương hôm nay: số đã trả lời/còn lại, nút “Tiếp tục” hoặc “Xem tổng kết” | `phienDangDo` trong `GET /learning/today` | B2.12 |
| Mục tiêu ngày | Phút đã học thật so với mục tiêu phút/ngày | `daHocHomNay` trong `GET /learning/today` | B2.2, đổi cách tính ở B2.12 |
| Chuỗi ngày | Số ngày liên tiếp đủ điều kiện, ngày đóng băng của tuần (`daDungNgayNghiTuanNay`, `ngayNghiDaDung`) | `GET /learning/today` | B2.2, thêm ngày đóng băng ở B3.6 |
| Cứu lịch ôn | Phương án chia N ngày khi quá hạn vượt ngưỡng (đã triển khai §13.2) | `cuuLichOn` trong `GET /learning/today` | B2.6 |
| Hoạt động 7 ngày | Số phút và số lượt mỗi ngày, vạch mục tiêu | `theoNgay` của `GET /statistics/overview` (7 ngày đến hôm nay) | B2.10 |
| Dự báo ôn 7 ngày tới | Số lượt đến hạn mỗi ngày từ ngày mai | `duBaoOn` trong `GET /learning/today` | B2.12 |
| Theo bộ thẻ | Số cần ôn và số từ chưa học của từng bộ | `boThe` trong `GET /learning/today` | B2.2 |
| Gợi ý có lý do | Đề xuất kèm mã lý do và minh chứng (UI28) | `GET /learning/recommendations` | B3.5 |

Nguyên tắc: số phút, số lượt và chuỗi ngày trên bảng điều khiển phải khớp với UI35 vì cùng cách tính (§7.3); khối chưa có API hoặc chưa đủ dữ liệu thì ẩn hoặc ghi “Chưa đủ dữ liệu”, không hiện số minh họa; không gộp thành endpoint `/dashboard` riêng, FE gọi song song các endpoint trên.

### 9.2. Bản đồ làm chủ từ vựng [Thiết kế từ yêu cầu thống kê]

Mỗi chủ đề là một nhóm; màu thể hiện mức hoàn thành và thiếu dữ liệu. Bấm một từ xem lịch sử nhận nghĩa, viết, nghe, phát âm, cặp nhầm và lịch ôn. Không dùng màu xanh để ngụ ý thành thạo khi chỉ mới nhận nghĩa đúng một lần.

### 9.3. “Cứu lịch ôn” [Gốc + Thiết kế]

Khi quay lại sau nghỉ, giao diện không gây áp lực bằng hàng trăm thẻ. Nó đề xuất lộ trình vài ngày theo thời gian thực tế và cho phép giảm từ mới. Ngày đến hạn gốc vẫn được giữ để thống kê trung thực. Hợp đồng API (B2.6): xem §13.2.

### 9.4. Xưởng thẻ AI có bàn duyệt [Gốc + Thiết kế]

Trái là đoạn văn, phải là thẻ nháp. Mỗi thẻ có nút chọn, sửa, nghe, cảnh báo trùng và liên kết đoạn nguồn. Thanh dưới hiển thị “Lưu 8 thẻ đã chọn”. Đây là luồng tạo nội dung nhanh nhưng vẫn trao quyền cho người học.

Bổ sung 07/11/2026 (`docs/KE_HOACH_CAT_DOT3.md` §7): nguồn có thể là tệp Word/TXT thay cho đoạn văn dán tay; thẻ đã chọn lưu vào bộ có sẵn hoặc một bộ riêng tư mới đặt tên ngay tại xưởng; mỗi thẻ nháp có “Hoàn thiện với AI” (IPA, ví dụ); ảnh minh họa do người học tự tải lên (“Sinh ảnh AI” đã bỏ 01/12/2026, §14.4); AI lỗi hay hết hạn mức thì thẻ vẫn lưu tay được.

### 9.5. “Nhớ nghĩa rồi, giờ dùng thử” [Thiết kế từ yêu cầu viết câu]

Sau ôn, chọn 3 từ đã học để viết một câu trong tình huống giao tiếp/TOEIC. AI chỉ ra từ mục tiêu đã dùng, chỗ cần sửa, bản sửa và giải thích tiếng Việt; người học có thể giữ câu gốc và luyện lại.

### 9.6. Góc phát âm trước–sau [Thiết kế từ yêu cầu phát âm]

Nghe mẫu, nghe bản ghi của mình, xem điểm được API hỗ trợ và so sánh hai lần luyện cùng từ. Nếu một chỉ số không có trong cả hai lần thì không tính mức cải thiện giả.

### 9.7. Tổng kết tuần bằng dữ liệu thật [Gốc + Thiết kế]

Hiển thị từ đã học, kỹ năng tiến bộ, ba từ khó và mục tiêu tuần sau. Văn bản tóm tắt có thể tạo từ mẫu; AI chỉ là tùy chọn diễn đạt, không tự tạo số liệu.

Triển khai B3.9 (16/11/2026, đề xuất): `GET /statistics/weekly-summary?ngay=` — tuần Thứ Hai–Chủ Nhật theo múi giờ người học; số tổng dùng chung cách tính `/statistics/overview`; kỹ năng tiến bộ = tỷ lệ đúng bài luyện tuần này cao hơn tuần trước, cả hai tuần đủ 5 câu; từ khó = nhiều lượt Quên + câu sai nhất trong tuần; "từ đã vượt qua" (R-04) dùng quy tắc `TIEN_BO` với mốc cuối tuần; tóm tắt và mục tiêu tuần sau dựng từ mẫu, không gọi AI. Chi tiết: `docs/luong-backend/B3.9-tong-ket-tuan.md`.

### 9.8. Nguyên tắc giao diện

- Tiếng Việt nhất quán; từ tiếng Anh và IPA hiển thị rõ.
- Giao diện responsive; một hành động chính mỗi màn học; điều khiển lớn trên điện thoại.
- Màu chủ đạo đề xuất: xanh chàm; màu thành công: xanh lá; cảnh báo: hổ phách; lỗi: đỏ. Không dùng màu làm dấu hiệu duy nhất.
- Font hỗ trợ tiếng Việt và IPA; nội dung tối thiểu 16px là mục tiêu thiết kế.
- Có skeleton khi tải, trạng thái rỗng kèm bước tiếp theo, lỗi kèm thử lại và xác nhận sau lưu.
- Phím tắt không kích hoạt khi đang nhập văn bản; có hướng dẫn bàn phím.
- Chuyển động ngắn, tôn trọng giảm chuyển động; không làm gián đoạn việc đọc/nhớ.
- Thuật ngữ Quên/Khó/Nhớ/Dễ có giải thích; tránh biến tự đánh giá thành cuộc đua điểm.

## 10. Danh mục màn hình

| Nhóm | Màn hình và thành phần chính |
|---|---|
| Công khai | Trang chủ, thư viện, chi tiết bộ công khai, hướng dẫn, chính sách |
| Xác thực | Đăng ký, đăng nhập, xác thực, quên/đặt lại mật khẩu |
| Khởi đầu | Chọn mục tiêu, trình độ, chủ đề, thời gian/ngày và bộ khởi động |
| Bảng điều khiển (UI12 `/hom-nay`, §9.1) | Kế hoạch hôm nay, đến hạn/quá hạn, tiếp tục phiên đang dở, mục tiêu, chuỗi ngày, cứu lịch ôn, hoạt động 7 ngày, dự báo ôn 7 ngày tới, theo bộ thẻ, gợi ý có lý do |
| Bộ của tôi | Danh sách, bộ yêu thích, tạo/sửa bộ, quyền chia sẻ; bản sao có huy hiệu "Bản sao" + link bộ gốc, nút "Xin công khai" và trạng thái yêu cầu (§6.2a) |
| Yêu cầu công khai (B3.14) | UI60 `/yeu-cau-cong-khai`: tác giả xem yêu cầu công khai bản sao bộ của mình, duyệt/từ chối/thu hồi kèm lý do; UI61 `/quan-tri/duyet-cong-khai`: Admin chỉ xử lý yêu cầu chuyển cho Admin (bộ nguồn hỏng/tác giả không hoạt động) |
| Biên tập thẻ | Form thẻ, tệp, nguồn, nhãn, kiểm tra trùng, xem trước |
| Excel | Chọn tệp, ánh xạ cột, xem trước, lỗi từng dòng, kết quả nhập |
| Học | Chọn chiều/thời gian, mặt trước/sau, âm thanh, bốn mức, trạng thái lưu |
| Tổng kết học | Số lượt, từ khó, kết quả mục tiêu, lịch tiếp theo |
| Luyện tập | Chọn dạng, bài làm, đáp án, giải thích, luyện lại |
| AI | Tạo thẻ, duyệt nháp, giải thích ngữ cảnh, viết câu, lịch sử và hạn mức |
| Phát âm | Nghe mẫu, ghi âm, phát lại, kết quả và lịch sử |
| Sổ tay | Từ khó, cặp nhầm, nhóm lỗi, ghi chú và phiên luyện |
| Thống kê | Biểu đồ, bộ lọc ngày/bộ/chủ đề, kỹ năng, tổng kết tuần |
| Động lực | Huy hiệu, thử thách, điểm, lịch sử thưởng |
| Cá nhân | Hồ sơ, mục tiêu, bảo mật, thông báo, dữ liệu và xóa tài khoản |
| Gói & thanh toán (FR-15) | UI55 chọn gói, chu kỳ, chuyển sang cổng; UI56 lịch sử giao dịch, biên nhận; UI57 kết quả thanh toán |
| Hỗ trợ (FR-13, §6.8a) | UI62 `/phieu-ho-tro`: gửi phiếu, danh sách phiếu của tôi, trạng thái và lịch sử phản hồi; UI63 `/quan-tri/tiep-nhan-ho-tro`: hàng đợi có bộ lọc, phản hồi, đổi trạng thái/ưu tiên |
| Quản trị | Tài khoản, chủ đề, nội dung mẫu, báo cáo, dịch vụ/hạn mức, quản lý thanh toán (UI59), doanh thu tháng/quý/năm (UI58), nhật ký. thông báo hệ thống (UI52, khôi phục dạng gọn 20/11/2026). Tổng quan (UI46) khôi phục 21/11/2026 dạng bảng điều khiển Admin Console (B3.15). Cắt khỏi Đợt 3 (07/11/2026): tab tác vụ nền (UI53), huy hiệu/thử thách (UI54) |

## 11. Kiến trúc hệ thống

### 11.1. Lựa chọn kiến trúc

**[Gốc]** Next.js gọi API Spring Boot. Backend là **một ứng dụng chia module nghiệp vụ**, phù hợp nhóm 5 người và thời gian đề tài. Không bổ sung microservices, Kafka hoặc MongoDB chỉ để tăng số công nghệ.

```mermaid
flowchart LR
    U[Visitor / User / Admin] --> WEB[Next.js - giao diện]
    WEB --> API[Spring Boot API]
    API --> SEC[Spring Security - phiên và quyền]
    API --> MOD[Các module nghiệp vụ]
    MOD --> DB[(MySQL)]
    SEC --> REDIS[(Redis - phiên / cache)]
    MOD --> FILES[Kho tệp tương thích S3]
    MOD --> JOB[Hàng đợi tác vụ MySQL / worker]
    JOB --> AI[API mô hình ngôn ngữ]
    JOB --> SPEECH[API giọng đọc / phát âm]
    JOB --> MAIL[Dịch vụ email]
    API --> GOOGLE[Google OAuth]
```

Worker là tiến trình xử lý của ứng dụng, có thể chạy riêng khi cần nhưng dùng chung mã nguồn/module. MySQL lưu tác vụ bền vững trong thiết kế B3.1; Redis không phải nguồn duy nhất của kết quả học hoặc hạn mức. Hiện GĐ0–B1.8, email là event sau commit xử lý bất đồng bộ best effort, chưa có outbox/retry bền vững; có luồng gửi lại. Dọn tệp dùng tombstone ngay trong tep_tin.

### 11.2. Module backend

| Module | Trách nhiệm |
|---|---|
| `tai_khoan` | Xác thực, OAuth, hồ sơ, phiên, yêu cầu xóa |
| `noi_dung` | Chủ đề, bộ/thẻ, nguồn, quyền, chia sẻ, Excel, tệp |
| `hoc_tap` | Kế hoạch, hàng đợi, SRS, phiên học, lịch sử |
| `luyen_tap` | Đề, đáp án, nộp bài, chấm cố định, hồ sơ lỗi |
| `ho_tro_ai` | Prompt, bản nháp, phản hồi, hạn mức và adapter dịch vụ |
| `phat_am` | Âm mẫu, ghi âm, đánh giá và lịch sử |
| `thong_ke` | Tổng hợp theo ngày/kỹ năng/bộ và gợi ý |
| `dong_luc` | Điểm, huy hiệu, thử thách và sổ thưởng |
| `thong_bao` | Trong ứng dụng, email, lịch nhắc |
| `quan_tri` | Phân quyền, kiểm duyệt, cấu hình và nhật ký |
| `ho_tro` | Phiếu hỗ trợ của User và phản hồi của Admin (package `support`, §6.8a) |
| `thanh_toan` | Gói dịch vụ, đơn thanh toán, adapter cổng (`VnpayGateway`, `FakePaymentGateway`), đăng ký gói, quyền lợi theo gói (`EntitlementService`), chặn khi không có gói (`SubscriptionGuard`), nhắc/hết hạn (`SubscriptionExpiryJob`), quản lý và doanh thu cho Admin (`RevenueService`) |
| `ha_tang` | Tệp, tác vụ, quan sát vận hành và cấu hình bí mật |

Mỗi module có lớp API, nghiệp vụ và truy cập dữ liệu. Không đặt công thức SRS hoặc chấm điểm vào controller hay frontend.

### 11.3. Phiên đăng nhập [Thiết kế]

- Phiên lưu Redis; cookie phiên có `HttpOnly`, `Secure` khi HTTPS và `SameSite` phù hợp luồng OAuth.
- Ưu tiên frontend/backend chung site qua reverse proxy; cấu hình CORS theo origin cho phép.
- Bảo vệ CSRF cho yêu cầu thay đổi dữ liệu dùng cookie; không coi CORS là thay thế CSRF.
- Đổi/đặt lại mật khẩu vô hiệu các phiên theo chính sách.
- Redis lỗi: từ chối xác thực cần phiên; không dùng thông tin không kiểm chứng để bỏ qua đăng nhập.

## 12. Thiết kế dữ liệu

### 12.1. Nguyên tắc

- Tên bảng/cột tiếng Việt không dấu; giữ tên kỹ thuật `id`, `email`, `password_hash`, `created_at`, `updated_at`, `version`.
- Nội dung thẻ tách khỏi tiến độ và lịch sử cá nhân.
- Khóa ngoại và unique constraints giữ tính toàn vẹn; không chỉ kiểm tra trên giao diện.
- Timestamps theo UTC; lưu múi giờ người dùng và múi giờ phiên khi cần tính ngày học.
- Bản ghi lịch sử chứa bản chụp dữ liệu tối thiểu để nội dung sửa sau này không thay đổi kết quả cũ.
- Tệp nằm ở kho S3; MySQL lưu metadata, quyền và đường dẫn nội bộ; dùng URL ký thời hạn cho tệp riêng.

### 12.2. Danh mục bảng đề xuất

| Bảng | Trường chính và mục đích |
|---|---|
| `nguoi_dung` | id, email unique, password_hash nullable cho tài khoản OAuth, ten_hien_thi, trang_thai, mui_gio, anh_dai_dien_id (FK `tep_tin`), email_xac_thuc_at, dang_nhap_cuoi_at, version |
| `vai_tro`, `nguoi_dung_vai_tro` | Danh mục vai trò và gán quyền |
| `danh_tinh_oauth` | nguoi_dung_id, nha_cung_cap, subject; unique(nha_cung_cap, subject) |
| `token_tai_khoan` | token_hash, loai, het_han_at, da_dung_at; không lưu token rõ |
| `ho_so_hoc_tap` | trình độ tự đánh giá, mục tiêu, phút/ngày, từ mới/ngày, cờ hoàn tất khởi đầu; giờ nhắc lưu ở cai_dat_thong_bao |
| `chu_de`, `nhan` | Danh mục chủ đề và nhãn |
| `bo_the` | chu_so_huu_id, chu_de_id, ten, mo_ta, trinh_do, muc_tieu nullable, bo_mau, quyen_truy_cap, trang_thai_kiem_duyet, bo_nguon_id, xoa_at, version; muc_tieu/bo_mau theo V5 hiện có |
| `the_tu_vung` | bo_the_id, tu, tu_loai, nghia_vi, phien_am, vi_du_en, dich_vi, vi_du_them (V61: JSON tối đa 2 phần tử `{viDuEn, dichVi}`), do_kho, nguon, an_kiem_duyet (V25, B3.8: ẩn khỏi thư viện/bản sao mới, chủ vẫn thấy), version |
| `the_nhan` | Gắn nhiều nhãn cho thẻ |
| `tep_tin` | chu_so_huu_id (V19 B3.4a: nullable; `NULL` = tệp hệ thống TTS, người dùng không đọc/xóa được qua `/files/{id}` và không tính vào dung lượng của ai), object_key unique, mime_type (V18: `VARCHAR(100)` để chứa MIME `.docx`), kich_thuoc, checksum, loai (`ANH`/`AM_THANH`/`TAI_LIEU`; `TAI_LIEU` thêm ở V18 cho X-01, chỉ `.docx` ≤ 1 MB), trang_thai_xoa, hoan_tat_at, xoa_at, da_xoa_object_at (tombstone cho job dọn S3 và retry) |
| `yeu_cau_luu_the_ai` | V18 B3.2: nguoi_dung_id, idempotency_key ascii_bin, yeu_cau_ai_id, bo_the_id nullable (bộ đích, có khi hoàn tất; bộ mới tạo trong cùng giao dịch), request_hash SHA-256, response_json, hoan_tat_at; unique (người dùng, key); kết quả cùng null hoặc cùng hoàn tất |
| `the_tep` | the_id, tep_id, vai_tro: ảnh/âm từ/âm câu; khóa chính (the_id, vai_tro) nên mỗi thẻ có tối đa một tệp cho mỗi vai trò |
| `bo_yeu_thich` | nguoi_dung_id, bo_the_id; unique cặp |
| `chu_de_yeu_thich` | V4: nguoi_dung_id, chu_de_id; khóa chính cặp; tối đa 5 chủ đề/người (kiểm ở dịch vụ) |
| `yeu_cau_nhap_csv` | V7 B1.12: nguoi_dung_id, idempotency_key ascii_bin, import_id (UUID), bo_the_id, request_hash SHA-256, response_json, hoan_tat_at; unique (người dùng, key) và (người dùng, import_id) |
| `yeu_cau_cong_khai` | V29 B3.14 (§6.2a): bo_the_id (bản sao), bo_nguon_id, nguoi_gui_id, nguoi_duyet (`TAC_GIA`/`ADMIN`, giá trị lúc tạo), nguoi_xu_ly_id nullable, trang_thai (`CHO_DUYET`, `DA_DUYET`, `TU_CHOI`, `HET_HAN`, `DA_RUT`, `THU_HOI`), loi_nhan nullable, ly_do nullable, het_han_at, xu_ly_at nullable, created_at, version; cột sinh `cho_duyet_bo_id` = bo_the_id khi `CHO_DUYET` + unique (một yêu cầu chờ/bản sao); index (bo_nguon_id, trang_thai, created_at), (trang_thai, het_han_at) |
| `yeu_cau_sao_chep_bo` | V6 B1.11: nguoi_dung_id, idempotency_key ascii_bin, bo_nguon_id, bo_ket_qua_id nullable, response_json JSON nullable, hoan_tat_at nullable; unique người dùng/key; kết quả cùng null hoặc cùng hoàn tất |
| `tien_do_the` | nguoi_dung_id, the_id, chieu_hoc, trang_thai, buoc_hoc, ef, khoang_on_ngay, chuoi_thanh_cong, so_lan_quen, han_on_at, version |
| `phien_hoc` | nguoi_dung_id, bo_the_id (null = tất cả bộ), chieu_hoc, mui_gio, bat_dau_at, ket_thuc_at, trang_thai, quy_thoi_gian, che_do (V10 B2.6: `THUONG`/`CUU_LICH`, mặc định `THUONG`), version |
| `phien_hoc_the` | phien_id, the_id, chieu_hoc, thu_tu, trang_thai; hàng đợi đã cấp; unique (phien_id, the_id, chieu_hoc) và (phien_id, thu_tu); thẻ học lại trong phiên tái dùng dòng cũ, đặt lại `CHUA_TRA_LOI` và `thu_tu` cuối hàng đợi |
| `lich_su_on` | client_event_id, phien_id, tien_do_id, danh_gia, thoi_gian, truoc_json, sau_json, phien_ban_thuat_toan |
| `su_dung_hoc_ngay` | nguoi_dung_id, ngay_dia_phuong, so_the_moi, so_luot_hop_le, diem, version; unique người/ngày |
| `bai_luyen`, `cau_hoi_bai_luyen` | đề đã sinh, loại bài, thẻ nguồn, câu hỏi và đáp án lưu tại máy chủ. V11 (B2.7): `bai_luyen(nguoi_dung_id, loai_bai, bo_the_id, nguon BO_THE/SO_TAY/VUA_HOC (V36), so_cau_yeu_cau 5/10/20, la_luyen_lai, bai_goc_id)`; `cau_hoi_bai_luyen(bai_id, thu_tu, loai_cau, the_id, de_bai_json, phuong_an_json, dap_an_json, giai_thich_json)`, unique `(bai_id, thu_tu)` |
| `lan_lam_bai`, `tra_loi_bai_luyen` | nguoi_dung_id, bai_id, submit_key, câu trả lời, đúng/sai, điểm và thời gian. V11 tạo sẵn (B2.8 ghi): `lan_lam_bai(so_cau_dung, tong_so_cau, diem 0–100, thoi_gian ms, nop_at)`, unique `(nguoi_dung_id, submit_key)` và `(bai_id)`; `tra_loi_bai_luyen(lan_lam_id, cau_hoi_id, tra_loi_json, dung, ket_qua_json)`; B3.26 thêm `tra_loi_bai_luyen.yeu_cau_giai_thich_id` (FK `yeu_cau_ai`, nullable, unique) để mỗi câu sai chỉ tạo một yêu cầu AI giải thích |
| `loi_hoc_tap` | nguoi_dung_id, the_id, nhom_loi, nguon_su_kien, bang_chung_json (V11, thêm `su_kien_id`; `nhom_loi` NGHIA/CHINH_TA/NGHE/NGU_CANH/CAP_NHAM/PHAT_AM) |
| `so_tay_tu_kho` | nguoi_dung_id, the_id, ghi_chu, danh_dau_thu_cong (V11, unique người/thẻ, `version`); `an_tu_at` (V13, B2.9): mốc “bỏ khỏi sổ”, lỗi/lần quên trước mốc bị ẩn. Hàng chỉ lưu ghi chú, đánh dấu và mốc ẩn; thành viên sổ tay suy từ `loi_hoc_tap`, `lich_su_on` và đánh dấu |
| `cap_tu_de_nham` | the_1_id, the_2_id, loại nhầm; liên kết bằng chứng theo người học (V11: `nguoi_dung_id`, `so_lan_nham`, `lan_cuoi_at`, `the_1_id < the_2_id`, unique người/cặp). B2.8 (03/11/2026) không thêm cột loại nhầm vì hệ thống chỉ ghi nhận một loại (chọn/ghép nhầm sang thẻ khác); bằng chứng từng lần nằm ở `loi_hoc_tap.bang_chung_json.theNhamId` |
| `yeu_cau_ai` | V15 (B3.1, chỉ tạo bảng; logic B3.2): nguoi_dung_id, loai (`TAO_THE`/`NGU_CANH`/`SUA_CAU`; `ANH_THE` bỏ ở V59 01/12/2026; `GIAI_THICH_LOI` thêm ở B3.26), trang_thai (`CHO`/`DANG_XU_LY`/`HOAN_TAT`/`LOI`/`KHONG_XAC_DINH`), input_ref, ket_qua_json, phien_ban_prompt, provider_request_id, nha_cung_cap, model, thoi_luong_ms, token_vao/token_ra, ma_loi, han_muc_loai/han_muc_ngay/han_muc_trang_thai (`GIU_CHO`/`DA_DUNG`/`DA_HOAN`, bảo đảm xác nhận hoặc hoàn trả đúng một lần) |
| `ban_nhap_the_ai` | V15: yeu_cau_id, thu_tu (unique cùng yeu_cau_id), noi_dung_json, trang_thai_duyet (`CHO_DUYET`/`DA_LUU`/`BO_QUA`), the_da_luu_id nullable, anh_id nullable (ảnh người học tự tải; X-04 sinh ảnh AI đã bỏ 01/12/2026) |
| `han_muc_dich_vu` | V15 (B3.1): goi_ma (`FREE`/`PRO`/`PREMIUM`; `FREE` thêm ở V34, không giá trị mặc định), loai (`AI`/`ANH`/`TTS`/`PHAT_AM`; `TTS` thêm ở V19, B3.4a; `PHAT_AM` thêm ở V20, B3.4b; `LUYEN_TAP` thêm ở B3.26, seed FREE 5, PRO 50, PREMIUM 200), so_luot_ngay, version; unique (goi_ma, loai); nguồn hạn mức duy nhất theo gói, seed PRO 20/10, PREMIUM 100/30 theo bảng §6.9; V19 seed `TTS` PRO 100, PREMIUM 300 lượt/ngày (chỉ tính lượt cache miss); V20 seed `PHAT_AM` PRO 30, PREMIUM 100 lượt/ngày |
| `su_dung_dich_vu` | V15: nguoi_dung_id, ngay (DATE theo `app.quota.zone`), loai, so_giu, so_dung, token_vao/token_ra nullable, chi_phi nullable, nguon_dinh_gia nullable, version; unique (nguoi_dung_id, ngay, loai); bộ đếm theo ngày, giữ chỗ bằng UPDATE có điều kiện `so_giu + so_dung < giới hạn` |
| `am_thanh_tts` | V19 (B3.4a): cache âm thanh dùng chung, khoa_cache `CHAR(64)` ascii_bin unique = SHA-256 của (nhà cung cấp, model, giọng, ngôn ngữ, phiên bản, văn bản đã chuẩn hóa `CardText.term`), tep_tin_id unique FK `tep_tin` (tệp hệ thống), nha_cung_cap, model, giong, ngon_ngu, phien_ban, do_dai_van_ban, thoi_luong_ms (thời gian gọi nhà cung cấp), mo_phong; không có cột người dùng/thẻ nên cache không chứa dữ liệu riêng của người học |
| `goi_dich_vu` | ma (`FREE`/`PRO`/`PREMIUM`; `FREE` giá 0 thêm ở V34, 22/11/2026), ten, gia_thang, gia_nam, gioi_han_the (null = không giới hạn), phat_am, bo_mau_cao_cap (bỏ ở V47), thong_ke_nang_cao (V50, B3.26: FREE false, PRO/PREMIUM true), hoat_dong (FR-15) |
| `khuyen_mai` | V34: ma (null = tự áp dụng, unique), ten, loai_giam (`PHAN_TRAM`/`SO_TIEN`), gia_tri, goi_ma/chu_ky (null = mọi gói/chu kỳ), bat_dau_at, ket_thuc_at, tong_luot (null = không giới hạn), luot_moi_nguoi, chi_lan_dau, hoat_dong, version (FR-15) |
| `chuong_trinh_uu_dai` | V34: ma (`DUNG_THU`/`HSSV`), goi_ma, phan_tram_giam, so_ngay, so_suat_toi_da, ten_mien (danh sách cách nhau dấu phẩy), hoat_dong, version (FR-15) |
| `xac_minh_hssv` | V34: nguoi_dung_id, phuong_thuc (`EMAIL`/`ANH_THE`), tep_the_id, ten_truong, trang_thai (`CHO_DUYET`/`DA_DUYET`/`TU_CHOI`), ly_do_tu_choi, duyet_boi, duyet_at, het_han_at, da_nhan_uu_dai_at, version (FR-15) |
| `dang_ky_goi` | nguoi_dung_id, goi_ma, bat_dau_at, het_han_at, trang_thai (`HIEU_LUC`/`HET_HAN`), version; tối đa một dòng hiệu lực mỗi người; chỉ mục `(trang_thai, het_han_at)` cho tác vụ nhắc/hết hạn |
| `giao_dich_thanh_toan` | ma_don (unique), nguoi_dung_id, goi_ma, chu_ky (`THANG`/`NAM`), so_tien, cong (`VNPAY`), trang_thai (`CHO_THANH_TOAN`/`THANH_CONG`/`THAT_BAI`/`HET_HAN`), ma_giao_dich_cong, ma_phan_hoi, du_lieu_cong_json, tao_at, hoan_tat_at; không có cột dữ liệu thẻ |
| `ket_qua_phat_am` | V20 (B3.4b): nguoi_dung_id, the_id, tep_ghi_am_id nullable unique (FK `tep_tin` của người học; `NULL` sau khi xóa bản ghi), van_ban_mau (`tu` qua `CardText.term`, ≤ 100), ngon_ngu, nha_cung_cap, mo_phong, trang_thai (`DAY_DU`/`THIEU_CHI_SO`/`KHONG_NHAN_DIEN`), chi_so_json (`{tongDiem, doChinhXac, doTroiChay, doDayDu, vanBanNhanDien, tu[]}`, chỉ số thiếu là `null`), thoi_luong_ghi_ms, thoi_gian_xu_ly_ms; không lưu dòng khi dịch vụ lỗi |
| `huy_hieu`, `nguoi_dung_huy_hieu` | ma, ten, mo_ta, loai_dieu_kien (`TONG_LUOT_ON`/`CHUOI_NGAY`/`TONG_BAI_LUYEN`/`TONG_DIEM`), nguong, thu_tu, hoat_dong; lần nhận nhan_at; unique người/huy hiệu (V16, 6 huy hiệu seed) |
| `thu_thach`, `tien_do_thu_thach` | ma, loai_dieu_kien (`LUOT_ON`), chu_ky (`TUAN`), muc_tieu; tiến độ theo tuan_bat_dau (thứ Hai), gia_tri, hoan_thanh_at, version; unique người/thử thách/tuần (V16, 1 thử thách seed) |
| `so_diem_thuong` | nguoi_dung_id, loai_su_kien (`ON_THE`/`BAI_LUYEN`), su_kien_id VARCHAR(64) (`tienDoId:ngày` cho lượt ôn, `lanLamBaiId` cho bài luyện), diem_goc, so_diem (sau trần), ngay_dia_phuong; unique (nguoi_dung_id, loai_su_kien, su_kien_id). `su_dung_hoc_ngay.diem` là tổng điểm của ngày, dùng để áp trần và tái tạo được từ sổ (V16) |
| `thong_bao` | nguoi_dung_id, loai (`NHAC_HOC`, `GOI_SAP_HET_HAN`, `GOI_DA_HET_HAN`), ngay_dia_phuong, tieu_de, noi_dung, lien_ket, hien_thi (false khi User tắt kênh trong ứng dụng, dòng vẫn giữ để chống trùng), gui_email, da_doc_at (V17, B3.7); unique `(nguoi_dung_id, loai, ngay_dia_phuong)` để mỗi loại tối đa một lần/ngày |
| `dang_ky_day` | V62: nguoi_dung_id, endpoint (≤1000), endpoint_hash unique (SHA-256). Đăng ký Web Push theo thiết bị; xóa khi máy chủ đẩy trả 404/410, khi đăng xuất hoặc xóa tài khoản |
| `cai_dat_thong_bao` | nguoi_dung_id, nhan_trong_ung_dung, nhan_email, nhac_hoc, gio_nhac nullable, moc_nhac (chuỗi phút, mặc định `-60,-30,-10,0,10,60`, V58), version (V1) |
| `bao_cao_noi_dung` | V25 (B3.8): nguoi_bao_cao_id, loai_doi_tuong (`BO_THE`/`THE_TU_VUNG`/`YEU_CAU_AI`), doi_tuong_id, ly_do (`SAI_NOI_DUNG`/`KHONG_PHU_HOP`/`KHAC`), mo_ta (10–500), noi_dung_json (bản chụp nội dung lúc báo cáo), trang_thai (`CHO_XU_LY`/`DA_GIU`/`DA_AN`), nguoi_xu_ly_id, ly_do_xu_ly, xu_ly_at; unique một báo cáo đang chờ cho mỗi (người, loại, đối tượng) qua cột sinh `khoa_cho_xu_ly`. Ẩn thẻ/đầu ra AI dùng cờ `an_kiem_duyet` trên `the_tu_vung`, `yeu_cau_ai` |
| `phieu_ho_tro`, `phan_hoi_phieu_ho_tro` | V46 (B3.25): nguoi_dung_id, tieu_de (≤150), mo_ta (≤5000), loai_van_de (`KY_THUAT`/`HOC_VU`/`THANH_TOAN`/`KHAC`), do_uu_tien (`THAP`/`TRUNG_BINH`/`CAO`/`NGHIEM_TRONG`), trang_thai (`DANG_MO`/`DA_GIAI_QUYET`), version; index (nguoi_dung_id, created_at), (trang_thai, created_at). Phản hồi: phieu_id (xóa theo phiếu), nguoi_xu_ly_id, noi_dung (≤2000, có thể rỗng khi chỉ đổi trạng thái/ưu tiên), hanh_dong (≤200). V48 thêm loại `thong_bao` `PHAN_HOI_HO_TRO` |
| `nhat_ky_quan_tri` | V14 (B2.11): nguoi_thuc_hien_id, hanh_dong (14 mã: khóa/mở tài khoản, cấp/thu quyền, tạo/sửa/xuất bản/chuyển nháp/ẩn/hiện/xóa bộ mẫu, tạo/sửa/xóa thẻ mẫu), loai_doi_tuong (`NGUOI_DUNG`/`BO_THE`/`THE_TU_VUNG`), doi_tuong_id, ten_doi_tuong (snapshot), ly_do (10–500, nullable), truoc_json/sau_json chỉ gồm trường được phép (không email, hash, token, ID tệp), created_at; chỉ ghi thêm, không sửa/xóa. B3.12b thêm hành động `SUA_GOI_DICH_VU`, `SUA_HAN_GOI`, `CHAY_KIEM_TRA_HET_HAN` và loại đối tượng `GOI_DICH_VU`, `DANG_KY_GOI` |
| `tac_vu_nen` | V15 (B3.1): loai, payload_json, trang_thai (`CHO`/`DANG_CHAY`/`XONG`/`LOI`/`KHONG_XAC_DINH`), retry_count, max_retry, next_run_at, khoa_boi và khoa_den_at (lease), ma_loi; index (trang_thai, next_run_at, id) cho hàng đợi |
| `yeu_cau_xoa_du_lieu` | V24 (B3.10): nguoi_dung_id, pham_vi (`TAI_KHOAN`), trang_thai (`CHO_XU_LY`/`DANG_XU_LY`/`HOAN_TAT`/`LOI`), ket_qua_json (số lượng đã xóa/giữ), ma_loi, yeu_cau_at, hoan_tat_at; một yêu cầu đang mở mỗi người |
| `thong_ke_ngay` | dữ liệu tổng hợp có thể tái tạo từ lịch sử hợp lệ |

Đây là mô hình logic đề xuất, chưa phải DDL cuối cùng. Có thể gộp các bảng danh mục nhỏ khi triển khai, nhưng không gộp nội dung thẻ với tiến độ người học hoặc sổ thưởng với tổng điểm.

### 12.3. Quan hệ chính

```mermaid
erDiagram
    NGUOI_DUNG ||--o{ BO_THE : so_huu
    CHU_DE ||--o{ BO_THE : phan_loai
    BO_THE ||--o{ THE_TU_VUNG : gom
    NGUOI_DUNG ||--o{ TIEN_DO_THE : hoc
    THE_TU_VUNG ||--o{ TIEN_DO_THE : co
    NGUOI_DUNG ||--o{ PHIEN_HOC : bat_dau
    PHIEN_HOC ||--o{ LICH_SU_ON : ghi_nhan
    TIEN_DO_THE ||--o{ LICH_SU_ON : cap_nhat
    NGUOI_DUNG ||--o{ LAN_LAM_BAI : thuc_hien
    BAI_LUYEN ||--o{ LAN_LAM_BAI : duoc_lam
    LAN_LAM_BAI ||--o{ TRA_LOI_BAI_LUYEN : gom
    NGUOI_DUNG ||--o{ YEU_CAU_AI : gui
    YEU_CAU_AI ||--o{ BAN_NHAP_THE_AI : sinh
    NGUOI_DUNG ||--o{ KET_QUA_PHAT_AM : luyen
```

### 12.4. Ràng buộc và chỉ mục quan trọng

- Unique `tien_do_the(nguoi_dung_id, the_id, chieu_hoc)`; unique `phien_hoc_the(phien_id, the_id, chieu_hoc)` và `(phien_id, thu_tu)`.
- Chỉ mục đã có: `idx_phien_hoc_nguoi_bat_dau`, `idx_lich_su_on_nguoi_ngay`, `idx_lich_su_on_phien_ngay`, `idx_tep_tin_chu_so_huu`, `idx_tep_tin_cho_hoan_tat`, `idx_tep_tin_cho_xoa`, `idx_the_tu_vung_bo_the`, `idx_bo_the_chu_so_huu`, `idx_bo_the_cong_khai`.
- Trùng tên chủ đề/nhãn/email do unique kết hợp collation `utf8mb4_0900_ai_ci` của MySQL (không phân biệt hoa thường và dấu): "Du lịch" và "Du lich" bị coi là trùng (409). Các khóa idempotency dùng `ascii_bin` nên phân biệt hoa thường.
- Index hàng đợi `tien_do_the(nguoi_dung_id, trang_thai, han_on_at)`.
- Unique `lich_su_on(nguoi_dung_id, client_event_id)`; bổ sung người dùng vào bảng lịch sử để định danh chống trùng trực tiếp.
- Unique `lan_lam_bai(nguoi_dung_id, submit_key)` và `so_diem_thuong(nguoi_dung_id, loai_su_kien, su_kien_id)`.
- Index `bo_the(quyen_truy_cap, trang_thai_kiem_duyet, chu_de_id, created_at)`.
- `trang_thai_kiem_duyet = DA_AN`: từ B2.11 Admin đặt cho **bộ mẫu** qua `PATCH /admin/decks/{id}`; ẩn bộ của người học thuộc kiểm duyệt B3.8. Bộ mẫu thuộc tài khoản hệ thống `library-editor@vocab.local` (V14). Index nhật ký quản trị `(created_at, id)`, `(hanh_dong, created_at)`, `(loai_doi_tuong, doi_tuong_id)`.
- Index lịch sử `lich_su_on(nguoi_dung_id, created_at)` và báo cáo `(trang_thai, created_at)`.
- Chuẩn hóa từ/từ loại để cảnh báo trùng; không unique toàn cục vì cùng từ có nhiều nghĩa và ngữ cảnh.
- Xóa bộ đang có lịch sử: ẩn/xóa mềm trước, xử lý phụ thuộc theo chính sách; không dùng cascade thiếu kiểm soát làm mất minh chứng học.
- Khi xóa tài khoản, xử lý dữ liệu riêng và tệp; nội dung chia sẻ phải có chính sách xóa hoặc ẩn danh đã thông báo, không mặc định giữ lại. Chính sách (B3.10, 16/11/2026): bộ đang công khai giữ lại với tác giả "Người dùng đã xóa" (UI44 báo trước khi xác nhận); dữ liệu học, bộ riêng, tệp riêng xóa; giao dịch giữ để đối soát trên tài khoản đã ẩn danh.

## 13. Thiết kế API

### 13.1. Quy ước

- Tiền tố `/api/v1`; JSON UTF-8; timestamp ISO 8601 UTC.
- Phân trang và giới hạn kích thước truy vấn; lọc/sắp xếp bằng trường cho phép.
- Yêu cầu tạo kết quả học, nộp bài, lưu thẻ AI và nhận thưởng có khóa chống trùng.
- Trả lỗi có `code`, `message`, `fieldErrors` là mảng {field,message} và `requestId`; không trả stack trace.
- Dùng 401 cho chưa xác thực; 403 cho không đủ quyền; 404 để không lộ tài nguyên riêng; 402 không còn dùng từ 22/11/2026 (người chưa có gói dùng FREE, FR-15); 409 cho xung đột; 422 cho dữ liệu nghiệp vụ sai; 429 cho quá hạn mức.
- Tác vụ dài trả 202 kèm ID và endpoint trạng thái; không giữ kết nối học chờ AI lâu.

### 13.2. Danh mục endpoint chính

| Nhóm | Endpoint đề xuất |
|---|---|
| Xác thực | `POST /auth/register`, `/auth/verify-email`, `/auth/resend-verification`, `/auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`; `GET /auth/google/start`, `/auth/google/callback`, `GET /auth/csrf` |
| Hồ sơ | `GET/PATCH /me`, `PUT /me/password`, `GET/PUT /me/learning-settings`, `GET/PUT /me/notification-settings`, `GET/PUT/DELETE /me/avatar`, `POST /me/deletion-requests`, `GET /me/data-export` (30/11/2026: tệp JSON dữ liệu của chính mình, 5 lần/giờ, không chứa mật khẩu/token/đường dẫn tệp) (B3.10, 16/11/2026) |
| Thư viện — B1.10 đã triển khai | `GET /library/decks`, `GET /library/decks/{id}`, `GET /library/decks/{id}/cards/{cardId}/files/{role}`; cả ba cho guest, media chỉ cho thẻ/tệp hợp lệ của bộ công khai. B3.13 (20/11/2026): `GET /library/highlights` (guest) — top 5 bộ công khai theo lượt yêu thích 7 ngày và mọi lúc, top 5 người đóng góp 7 ngày. 27/11/2026: `GET /decks/for-you?size=1..20` (đăng nhập, mặc định 6) → `{daChonChuDe, boThe[]}`: bộ công khai `BINH_THUONG` thuộc chủ đề quan tâm trong hồ sơ học tập, trừ bộ của mình, bộ đã có bản sao còn tồn tại và bộ đã có tiến độ học; xếp cùng trình độ hồ sơ trước, rồi lượt yêu thích, rồi mới cập nhật. Chưa chọn chủ đề → `daChonChuDe=false`, danh sách rỗng |
| Bộ/thẻ | `GET/POST /decks` (`GET /decks?yeuThich=true`: bộ đã yêu thích gồm bộ của mình và bộ công khai `BINH_THUONG` chưa xóa của người khác, RS-056),  `GET/PATCH/DELETE /decks/{id}`, `POST /decks/{id}/copy` (B3.14: một bản sao/bộ → 409, nguồn là bản sao → 422), `POST /decks/{id}/publish-requests`, `DELETE /publish-requests/{id}` (rút), `GET /me/publish-requests?trangThai&page&size` (yêu cầu gửi tới mình duyệt), `POST /publish-requests/{id}/decision` `{quyetDinh: DUYET|TU_CHOI|THU_HOI, lyDo?, version}`, `GET /publish-requests/{id}/cards` (người duyệt xem nội dung bản sao riêng tư, chỉ chữ), `PUT/DELETE /decks/{id}/favorite` (DELETE trả 404 khi bộ không khả dụng và người hiện tại không có liên kết yêu thích), `GET/POST /decks/{id}/cards`, `PATCH/DELETE /cards/{id}`, `GET /decks/{id}/cards/{cardId}/files/{role}` (media thẻ của chủ bộ) |
| Danh mục công khai (B1.7, B1.9) | `GET /public/topics`, `GET /public/tags`; quản trị: CRUD `/admin/topics`, `/admin/tags` |
| Excel/tệp | `POST /decks/{id}/imports/preview`, `POST /imports/{id}/commit`, `GET /decks/{id}/export`, `POST /files/upload-requests`, `POST /files/{id}/complete`, `GET/DELETE /files/{id}` |
| Kế hoạch/SRS | `GET /learning/today`, `POST /learning/sessions`, `GET /learning/sessions/{id}`, `POST /learning/sessions/{id}/reviews`, `POST /learning/sessions/{id}/finish`, `GET /learning/history`, `GET /decks/{id}/progress`, `PUT /cards/{id}/progress/suspend`, `POST /cards/{id}/progress/reset` |
| Luyện tập | `POST /practice/sessions`, `GET /practice/sessions/{id}`, `POST /practice/sessions/{id}/submissions`, `GET /practice/history`, `POST /practice/mistakes/retry`, `POST /practice/sessions/{id}/questions/{questionId}/ai-explanation` (B3.26) |
| Sổ tay/gợi ý | `GET /notebook`, `PUT/DELETE /notebook/{cardId}`, `GET /learning/recommendations`, `GET /learning/confusing-pairs` |
| AI | `POST /ai/card-drafts` (đoạn văn hoặc `tepId`; `boTheId` tùy chọn để đánh dấu từ trùng, B3.2), `POST /ai/context-explanations`, `POST /ai/sentence-feedback` (nội dung vi phạm trả 422 `NOI_DUNG_KHONG_PHU_HOP` trước khi giữ lượt), `POST /ai/muc-questions` (Hỏi Mực tự do: `{cauHoi, tu?, nguCanh?}` → `ketQua {traLoi, viDu, tuLienQuan}`, hạn mức AI giải thích, bổ sung 30/11/2026, B3.30), `POST /ai/exercise-drafts` (Hoãn, chỉ làm khi dư thời gian), `GET /ai/requests/{id}`, `POST /ai/card-drafts/{id}/commit` (`boTheId` hoặc `tenBoMoi`; `sua` tùy chọn để lưu nội dung thẻ nháp đã sửa, B3.2), `GET /ai/history`, `GET /me/service-quota`; `POST /ai/card-images` đã bỏ 01/12/2026 (§14.4); B5.7: `POST /ai/stories` (tái sử dụng yêu cầu đang xử lý trong ngày và dùng chung hạn mức với AI giải thích), `GET /ai/stories/today`, `GET /ai/conversations/scenarios`, `POST /practice/ai-quizzes/{requestId}/answers` |
| Gói & thanh toán (FR-15) | `GET /billing/plans` (công khai), `GET /me/subscription`, `POST /me/subscription/cancel` (200 khi đã hủy, kể cả gửi version cũ; version cũ khi chưa hủy trả 409), `GET /me/plan`, `POST /me/subscription/trial`, `POST /billing/quotes`, `GET /me/student-offer`, `POST /me/student-verifications`, `POST /me/student-offer/claim`, `POST /billing/checkouts`, `GET /billing/vnpay/ipn`, `GET /billing/vnpay/return`, `GET /billing/transactions`, `GET /billing/transactions/{maDon}`, `GET /billing/transactions/{maDon}/receipt`; Admin: `GET /admin/payments`, `GET /admin/payments/{maDon}`, `GET /admin/subscriptions`, `GET /admin/plans`, `PUT /admin/plans/{ma}`, `GET /admin/revenue`, `GET/POST /admin/promotions`, `PUT /admin/promotions/{id}`, `GET /admin/offers`, `PUT /admin/offers/{ma}`, `GET /admin/student-verifications`, `POST /admin/student-verifications/{id}/decision`; công cụ demo `PATCH /admin/subscriptions/{id}/expiry`, `POST /admin/subscriptions/expiry-check` |
| Phát âm | `GET /cards/{id}/audio`, `POST /pronunciation/assessments`, `GET /pronunciation/assessments/{id}`, `GET /pronunciation/history`, `DELETE /pronunciation/recordings/{id}` |
| Thống kê/thưởng | `GET /statistics/overview`, `/statistics/skills`, `/statistics/weekly-summary`, `/statistics/activity`, `GET /rewards/history`, `GET /badges`, `GET /challenges` |
| Thông báo/báo cáo | `GET /notifications`, `PATCH /notifications/{id}`, `POST /reports` |
| Hỗ trợ (B3.25, §6.8a) | `POST /support-tickets` `{tieuDe, moTa, loaiVanDe, doUuTien}` → 201; `GET /support-tickets?page&size` (phiếu của tôi, mới nhất trước); ADMIN: `GET /admin/support-tickets?trangThai&loaiVanDe&doUuTien&page&size`, `POST /admin/support-tickets/{id}/respond` `{noiDung?, trangThai, doUuTien, version}`. Response `{id, tieuDe, moTa, loaiVanDe, doUuTien, trangThai, version, createdAt, updatedAt, nguoiDung (chỉ Admin: {id, tenHienThi, email}), phanHoi[{id, nguoiXuLy, noiDung, hanhDong, createdAt}]}`; `size` 1–100 |
| Thời gian thực (B3.19) | `GET /events/stream` (SSE, cần đăng nhập, ngoài kiểm tra gói), `GET /admin/dashboard/queue` (ADMIN) |
| Quản trị | `GET /admin/users`, `GET /admin/users/{id}` (B3.16, 21/11/2026: hồ sơ chỉ đọc gồm học tập 30 ngày, gói, thanh toán, dịch vụ, bộ thẻ, báo cáo), `PATCH /admin/users/{id}/status`, `PUT /admin/users/{id}/roles`, CRUD `/admin/topics`, `/admin/tags`, `/admin/decks` (B2.11: thẻ mẫu qua `GET/POST /admin/decks/{id}/cards`, `PATCH/DELETE /admin/cards/{id}`), `GET /admin/reports`, `POST /admin/reports/{id}/resolve`, `GET /admin/publish-requests`, `GET /admin/publish-requests/{id}/cards`, `POST /admin/publish-requests/{id}/decision` (B3.14, ghi nhật ký), `GET/PUT /admin/service-quotas` (B3.11: sửa `han_muc_dich_vu` theo gói, có `version` và lý do, ghi nhật ký `SUA_HAN_MUC`), `GET /admin/service-usage` (B3.11: lượt dùng/đang giữ/số người theo loại; lỗi và không xác định chỉ cho `AI`, `ANH` từ `yeu_cau_ai`), `GET /admin/audit-logs` (lọc thêm `doiTuongId`, B3.16), `GET /admin/jobs`, `GET /admin/jobs/summary`, `GET /admin/jobs/{id}` (khôi phục 30/11/2026: tác vụ nền chỉ đọc, không trả payload), `GET /admin/dashboard?soNgay=7|30|90` (B3.15, 21/11/2026: chỉ số người dùng, học tập theo ngày, doanh thu 12 tháng, cơ cấu gói, hàng đợi cần xử lý, bộ mẫu học nhiều, người dùng mới, dịch vụ hôm nay, nhật ký gần đây, Redis/tác vụ nền; chỉ đọc). Cắt 07/11/2026 (hướng phát triển): `GET /admin/statistics` (thống kê tổng hợp chung; doanh thu có riêng `GET /admin/revenue`, FR-15), `POST /admin/announcements`, CRUD `/admin/badges`, `/admin/challenges`, `GET /admin/deletion-requests` |

Hợp đồng Excel hiện hành B1.12 (chuyển từ CSV ngày 04/12/2026): [luồng Excel](luong-backend/B1.12-excel.md). Preview nhận multipart `file` (.xlsx, trang tính đầu tiên) và JSON part `mapping` trực tiếp target→header; tu/nghiaVi bắt buộc. Import ≤1048576 byte/1000 dòng dữ liệu; ô công thức là dòng lỗi. Commit `rowNumbers`, owner-only, atomic selection, Idempotency-Key bắt buộc; replay trước Redis. Export `.xlsx` owner-only, toàn bộ thẻ active, ô ghi dạng chuỗi; không xuất media/tiến độ/lịch sử/điểm.

Cứu lịch ôn (§9.3, B2.6, đã triển khai): `GET /learning/today` nhận query `phut` (1–240, mặc định `phutMoiNgay`) và `giuTuMoi` (`true`/`false`, mặc định `false`), trả `cuuLichOn` = `null` hoặc `{soTheCanOn, soQuaHan, phutMoiNgay, luotMoiNgay, soNgay, keHoach[{ngay, soThe, phut}], tamDungTuMoi}`. Bật khi `soQuaHan > phutMoiNgay(cài đặt)×60/20`; `keHoach` tối đa 14 ngày từ hôm nay, đếm theo thẻ-chiều; khi tạm dừng từ mới `soMoiConLai = 0`. `POST /learning/sessions` nhận `cheDo` (`THUONG`/`CUU_LICH`, mặc định `THUONG`); `CUU_LICH` lấy bước học/học lại đến hạn rồi thẻ ôn đến hạn theo số lần quên giảm dần, không lấy thẻ mới. `GET /learning/sessions/{id}` trả `cheDo`. Không đổi `han_on_at`, không xóa nợ ôn (TC-10).

Luyện tập (B2.7, đã triển khai 31/10/2026, **đề xuất**): `POST /practice/sessions` body `{loaiBai, soCau (5/10/20), boTheId?, nguon? (BO_THE/SO_TAY/VUA_HOC), theIds? (≤20), danhGia? (QUEN/KHO/NHO/DE, chỉ với VUA_HOC, mặc định QUEN+KHO+DE)}` → 201 `{id, loaiBai, boTheId, boTheTen, nguon, soCau, soCauYeuCau, createdAt, cauHoi[{id, thuTu, loaiCau, deBai, phuongAn}]}`, không chứa đáp án; `GET /practice/sessions/{id}` trả bản chụp (chỉ chủ bài). Nghe viết trả `deBai.amTuId`, chỉ thẻ có âm từ. Thiếu dữ liệu → 422. Chi tiết: [flow B2.7](luong-backend/B2.7-tao-bai-luyen.md). Từ vừa học (B3.22, 22/11/2026): `GET /practice/recent-cards?danhGia=` → `{soNgay: 7, tuNgay, danhGia[], theoDanhGia{QUEN,KHO,NHO,DE}, tongSo, the[{theId, boTheId, tu, tuLoai, nghiaVi, danhGia, chamAt}] (≤50)}`; chỉ thẻ của mình, chưa xóa, không tạm ngưng; `nguon=VUA_HOC` rỗng → 422 "Chưa có từ nào vừa học trong 7 ngày qua khớp mức đã chọn."; `danhGia` với nguồn khác, hoặc `boTheId`/`theIds` với `VUA_HOC` → 400.

Nộp bài và chấm (B2.8, đã triển khai 03/11/2026, **đề xuất**): `POST /practice/sessions/{id}/submissions` body `{submitKey (≤128, A-Za-z0-9._:-), thoiGian (ms), traLoi[{cauHoiId, luaChonId? | noiDung? (≤200) | cap?[{traiId, phaiId}]}]}` → 201, gửi lại cùng `submitKey` → 200 kết quả cũ, bài đã nộp hoặc khóa đã dùng cho bài khác → 409. Response `{lanLamId, baiLuyenId, loaiBai, boTheId, boTheTen, laLuyenLai, soCauDung, tongSoCau, diem, thoiGian, nopAt, theoKyNang[{kyNang, dung, tong}], ketQua[{cauHoiId, thuTu, loaiCau, theId, deBai, phuongAn, traLoi, dapAn, dung, diem, nhomLoi, chiTiet, giaiThich}]}`; chấm tại máy chủ theo bản chụp (TC-11), câu bỏ trống tính sai, ghép chấm từng cặp. `GET /practice/sessions/{id}` thêm `laLuyenLai`, `baiGocId`, `daNop`, `lanLamId`, `ketQua`. `GET /practice/history?loaiBai&tuNgay&denNgay&page&size` (mặc định 20, tối đa 100) → `items[{lanLamId, baiLuyenId, loaiBai, boTheTen, soCauDung, tongSoCau, soCauSai, diem, thoiGian, nopAt, laLuyenLai}]`. `POST /practice/mistakes/retry {lanLamId}` → 201 bài mới `laLuyenLai = true`, `baiGocId`; không có câu sai hoặc thẻ đã xóa/tạm ngưng hết → 422. Không đổi lịch SRS, chưa thưởng. Chi tiết: [flow B2.8](luong-backend/B2.8-nop-bai-cham.md).

Bảng điều khiển (§9.1) không có endpoint riêng. B2.12 (**đề xuất**, đã triển khai 31/10/2026) mở rộng response `GET /learning/today`, không thêm route: `phienDangDo` (null hoặc `{id, boTheId, boTheTen, chieuHoc, quyThoiGian, batDauAt, hetGioAt, soDaTraLoi, soChuaTraLoi}`), `duBaoOn` (7 phần tử `{ngay, soCanOn}` từ ngày mai) và `daHocHomNay.thoiGian` (ms, tổng `lich_su_on.thoi_gian` hôm nay; `soPhut = floor(thoiGian/60000)`; từ B2.8 cộng thêm thời gian bài luyện đã nộp hôm nay). Khối hoạt động 7 ngày đọc `GET /statistics/overview?tuNgay=…&denNgay=…` (B2.10).

B2.10 (**đề xuất**, đã triển khai 03/11/2026): `GET /statistics/overview?tuNgay&denNgay&boTheId` (mặc định 7 ngày đến hôm nay, tối đa 90 ngày, ngày tương lai hoặc `tuNgay > denNgay` → 400, bộ không thuộc người dùng → 404) trả `{muiGio, tuNgay, denNgay, boTheId, soTuDaHoc, soLuotOn, tyLeNho, baiLuyen{soBai, soCauDung, tongSoCau, tyLeDung}, tongPhut, phutMoiNgay, soNgayCoHoc, soNgayDatMucTieu, chuoiNgay, theoNgay[{ngay, soLuotOn, soCauLuyen, thoiGian, soPhut}]}`; `GET /statistics/skills?boTheId` trả 5 phần tử `{kyNang, soQuanSat, soLuotTinh, duDuLieu, mucLamChu, tyLeDungLanDau, tyLeDungSauLuyenLai, soQuanSatToiThieu, nguon}`. Bộ lọc chủ đề của UI35 chưa triển khai. Chi tiết: [flow B2.10](luong-backend/B2.10-thong-ke-nen.md).

B3.17 (**đề xuất**, 21/11/2026): `GET /statistics/activity?denNgay` trả lịch hoạt động 53 tuần (từ Thứ Hai cách `denNgay` 52 tuần, ngày theo múi giờ người học) `{muiGio, tuNgay, denNgay, theoNgay[{ngay, soLuotOn, soCauLuyen, soPhut, soCongKhai}]}`; `soCongKhai` đếm yêu cầu công khai `DA_DUYET` của người dùng theo `xu_ly_at`. Ngày tương lai hoặc sai dạng → 400. UI40 `/ca-nhan` (Tổng quan) hiển thị dạng lưới kiểu GitHub, chỉ số mặc định là lượt ôn.

B3.26 (**đề xuất**, 27/11/2026, §6.9 mục A–C):
- `POST /practice/sessions/{id}/questions/{questionId}/ai-explanation` (không body) → 202 `{requestId, trangThai}`; kết quả đọc ở `GET /ai/requests/{id}` (`loai = GIAI_THICH_LOI`, `ketQua {giaiThich, meoNho, viDu}`) và sự kiện realtime khi AI xong. Bài không thuộc người gọi → 404; bài chưa nộp hoặc câu đúng → 422; gọi lại cùng câu → 200 trả yêu cầu cũ, không tính lượt mới (yêu cầu cũ `LOI`/`KHONG_XAC_DINH` thì tạo yêu cầu mới); hết lượt `AI` → 429. `ketQua[]` của `POST /practice/sessions/{id}/submissions` và `GET /practice/sessions/{id}` thêm `giaiThichAi` (null hoặc `{requestId, trangThai}`).
- `POST /practice/sessions` giữ 1 lượt `LUYEN_TAP` sau khi kiểm dữ liệu (lỗi 400/404/422 không tính lượt); hết lượt → 429 như §14.2. `POST /practice/mistakes/retry` không tính lượt. `GET /me/service-quota` thêm phần tử `LUYEN_TAP`.
- `GET /statistics/overview`: người không có `thong_ke_nang_cao` gửi `tuNgay` sớm hơn hôm nay − 6 ngày hoặc gửi `boTheId` → 422 `quyenLoi = THONG_KE_NANG_CAO`, `goiCanNangCap = PRO`; `GET /statistics/skills?boTheId` tương tự. Admin luôn có quyền lợi Premium.

B3.18 (**đề xuất**, 21/11/2026): `GET /library/authors/{id}` (công khai) trả thêm `thamGiaAt`, `anhDaiDienUrl`, `huyHieu[{ma, ten, moTa, nhanAt}]` (chỉ huy hiệu đã nhận) cho trang hồ sơ công khai `/tac-gia/{id}`; không trả email, múi giờ hay lịch hoạt động học.

B3.19 (**đề xuất**, 22/11/2026): `GET /events/stream` mở luồng SSE theo phiên đăng nhập. Sự kiện chỉ mang `{loai, id}` để FE biết cần tải lại dữ liệu nào: `THONG_BAO_MOI`, `THONG_BAO_HE_THONG`, `TAI_KHOAN_BI_KHOA` (máy chủ đóng luồng sau khi gửi), `GOI_THAY_DOI`, `THANH_TOAN` (`id` = `maDon`), `YEU_CAU_AI` (`id` = yêu cầu), `HANG_CHO_QUAN_TRI` (chỉ ADMIN). Sự kiện phát sau commit qua Redis pub/sub nên chạy được nhiều instance; polling giữ làm dự phòng. `GET /admin/dashboard/queue` trả riêng khối `canXuLy` cho số đếm menu quản trị. Chi tiết ở [luồng B3.19](luong-backend/B3.19-realtime-sse.md).

B3.20 (**đề xuất**, 22/11/2026): cùng luồng, thêm `MUC_DA_XU_LY` (ADMIN trừ người xử lý, `id` = `BAO_CAO:<id>`/`CONG_KHAI:<id>`), `SU_CO_HE_THONG` (ADMIN; CSDL/Redis đổi trạng thái hoặc tác vụ nền lỗi) và `PHIEN_HOC_MOI` (chủ phiên, `id` = phiên). Bảng xếp hạng không đẩy realtime.

**Cập nhật 10/12/2026.** Khu quản trị dùng GET /admin/events/stream với phiên ADMIN. Luồng GET /events/stream phục vụ trang học. Chuông và /quan-tri/hop-thu gọi GET /admin/notifications, có thể lọc theo mục và trạng thái chưa đọc. PATCH /admin/notifications/{id} đánh dấu đọc theo tài khoản. Công tắc Không làm phiền tắt cảnh báo bật lên trên trình duyệt đang dùng. Đọc [hợp đồng hiện hành](luong-backend/B3.19-realtime-sse.md#hộp-thư-và-sse-quản-trị).

Âm thanh TTS (B3.4a, đã triển khai 14/11/2026, **đề xuất**): `GET /cards/{id}/audio?loai=TU|CAU` (mặc định `TU`; cần đăng nhập) → 200 `{id, loai, mimeType, kichThuoc, checksum, hoanTatAt, downloadUrl, expiresAt, nguon (`TAI_LEN`/`TTS`), moPhong}` (siêu tập của `FileResponse`, URL ký). Quyền: chủ thẻ hoặc thẻ thuộc bộ `CONG_KHAI` + `BINH_THUONG` chưa xóa; thẻ người khác, bộ ẩn, thẻ/bộ đã xóa mềm → 404; `CAU` khi thẻ không có `viDuEn` → 404; `loai` khác → 400. Tệp tải lên `AM_TU`/`AM_CAU` được ưu tiên, không gọi TTS. Chưa có tệp → tra cache `am_thanh_tts`; miss → giữ lượt `TTS`, gọi nhà cung cấp ngoài transaction, lưu tệp hệ thống + cache trong transaction ngắn rồi xác nhận lượt; hết lượt → 429 `RATE_LIMITED` + `Retry-After`; lỗi nhà cung cấp (timeout, 5xx, sai định dạng) → 503 `TTS_UNAVAILABLE`, hoàn lượt, FE dùng Web Speech. Văn bản > `app.tts.max-ky-tu` (300) → 422. Bài `NGHE_VIET`: thẻ không có `AM_TU` vẫn tạo câu, `deBai` = `{amThanhTts: true, tuLoai}` thay cho `{amTuId, tuLoai}`; `GET /practice/sessions/{id}/questions/{qid}/audio` giữ hợp đồng `FileResponse`, trả tệp TTS. Từ 01/12/2026: nhà cung cấp lỗi (503) hoặc hết lượt TTS (429) thì endpoint bài nghe vẫn trả 200 với `moPhong: true`, `downloadUrl: null`, `vanBanDoc` để FE đọc bằng giọng trình duyệt. Chi tiết ở [flow B3.4a](luong-backend/B3.4a-am-thanh-tts.md).

Đánh giá phát âm (B3.4b, đã triển khai 14/11/2026, **đề xuất**): `POST /pronunciation/assessments` multipart `theId` + `file` (WAV PCM 16 kHz, 16 bit, mono, ≥ 0,3 giây và ≤ 15 giây, ≤ 512 KB; BE đọc header RIFF) → 201 `{id, theId, vanBanMau, ngonNgu, nhaCungCap, moPhong, trangThai, chiSo, thoiLuongGhiMs, ghiAm, soSanh, createdAt}`. Quyền thẻ như `GET /cards/{id}/audio`; văn bản mẫu là `tu` của thẻ. `chiSo` chỉ chứa giá trị dịch vụ trả (thiếu → `null`); `soSanh` là chênh lệch với lần ngay trước cùng thẻ, `null` từng chỉ số khi thiếu ở một lần hoặc khác thang đo (`cungThangDo = false`). `GET /pronunciation/assessments/{id}` (chủ kết quả, người khác 404), `GET /pronunciation/history?theId&page&size` (mới nhất trước, có `tepGhiAmId` (null khi đã xóa bản ghi)), `DELETE /pronunciation/recordings/{id}` (`id` = `ghiAm.id`; 204, giữ chỉ số). Lỗi: định dạng/thời lượng sai → 422; hết lượt `PHAT_AM` → 429 + `Retry-After`; dịch vụ lỗi → 503 `SPEECH_UNAVAILABLE` và hoàn lượt. Chi tiết ở [flow B3.4b](luong-backend/B3.4b-danh-gia-phat-am.md).

Các endpoint là hợp đồng đề xuất; cần đặc tả request/response và quyền cụ thể trong OpenAPI khi lập trình. Duyệt bài AI được dùng cho bản nháp đã kiểm tra, không gửi trực tiếp nội dung AI chưa duyệt thành bài kiểm tra có đáp án cố định.

### 13.3. Ví dụ ghi kết quả học

Tên trường JSON dùng camelCase trùng tên thuộc tính entity (quy ước DTO của dự án); `phien_id` nằm trên đường dẫn `POST /learning/sessions/{id}/reviews`.

```json
{
  "clientEventId": "evt-example-001",
  "theId": 125,
  "chieuHoc": "EN_VI",
  "danhGia": "NHO",
  "expectedVersion": 3,
  "thoiGianTraLoiMs": 8200
}
```

Thời gian phía client chỉ hỗ trợ thống kê sau kiểm tra giới hạn hợp lý; máy chủ xác định thời điểm ghi nhận và không cho client quyết định điểm thưởng hoặc ngày đến hạn.

## 14. Thiết kế tích hợp AI và phát âm

### 14.1. Hợp đồng đầu ra

| Tác vụ | Đầu ra cần có | Quy tắc |
|---|---|---|
| Tạo thẻ | Danh sách từ, từ loại, nghĩa, ví dụ, bản dịch | Giới hạn số lượng/độ dài; thiếu trường bắt buộc không cho lưu |
| Nghĩa ngữ cảnh | Nghĩa phù hợp, giải thích tiếng Việt, đoạn liên quan | Không coi là nguồn từ điển đã xác minh; cho báo cáo sai |
| Viết câu | Câu gốc, bản sửa, lỗi, giải thích, cách dùng từ mục tiêu | Phân biệt gợi ý phong cách và lỗi; không khẳng định một cách viết duy nhất |
| Bài luyện | Câu hỏi, đáp án, phương án, giải thích | Kiểm tra đáp án, trùng lựa chọn, câu mơ hồ; bài không đạt chuyển nháp/lỗi |
| Phát âm | Các chỉ số thực có và trạng thái dịch vụ | Không dựng chỉ số bị thiếu hoặc so sánh khác thang đo |

Prompt có phiên bản; tách hướng dẫn cố định với dữ liệu User. Không cho mô hình chạy SQL, gọi công cụ quản trị, thay đổi quyền, chấm thưởng hoặc truy cập dữ liệu của người khác.

### 14.2. Hạn mức và chi phí

- Bốn nhóm hạn mức theo ngày: `AI` (tạo thẻ, giải thích, sửa câu), `ANH` (sinh ảnh; bỏ ở V59 01/12/2026, §14.4), `TTS` (giọng đọc mẫu, V19) và `PHAT_AM` (đánh giá phát âm, V20); thêm `LUYEN_TAP` (số bài luyện tập tạo mới, B3.26, không có chi phí nhà cung cấp, dùng để phân tầng gói); từ B3.28 (chốt 30/11/2026) `AI` tách thành `AI_TAO_THE` (tạo thẻ), `AI_GIAI_THICH` (nghĩa ngữ cảnh, giải thích câu sai) và `AI_SUA_CAU` (sửa câu), mức theo §6.9; `yeu_cau_ai.han_muc_loai` ghi loại mới để hoàn lượt đúng loại; hạn mức sinh bài thêm bằng giá trị `loai` mới ở bước cần. Mức hạn mức đọc từ `han_muc_dich_vu(goi_ma, loai)` theo gói đang hiệu lực của người học (§6.9), "ngày" theo múi giờ cấu hình `app.quota.zone` (`Asia/Ho_Chi_Minh`), không theo múi giờ cá nhân.
- Giữ chỗ hạn mức nguyên tử trước gọi API; hoàn trả theo trạng thái thất bại đã xác định.
- Giới hạn độ dài đầu vào, số thẻ, token đầu ra, thời lượng âm thanh và tác vụ đồng thời.
- Ghi nhà cung cấp, model nếu có, thời lượng, token có thể đo, trạng thái và mã lỗi.
- Chi phí hiển thị từ dữ liệu sử dụng và cấu hình đơn giá có ngày hiệu lực; chưa có cơ sở thì ghi “Chưa xác định”, không ghi 0 như đã miễn phí.
- Với timeout không rõ nhà cung cấp đã xử lý chưa, lưu trạng thái chưa xác định (`KHONG_XAC_DINH`); không thử lại tự động, không hoàn lượt (tính là đã dùng). Tác vụ `DANG_CHAY` quá hạn giữ (lease) cũng chuyển `KHONG_XAC_DINH`. Lỗi xác định (`LOI`) hoàn lượt; lỗi tạm thời chưa gửi được thử lại hữu hạn có backoff trước khi thành `LOI`.
- Cache nội dung chung và âm mẫu bằng khóa chứa nội dung, ngôn ngữ, giọng đọc và phiên bản; không dùng cache chung cho dữ liệu riêng của người học.
- TTS (B3.4a, chốt 14/11/2026): gọi đồng bộ trong request, không qua `tac_vu_nen`; mọi lỗi nhà cung cấp kể cả timeout đều hoàn lượt `TTS` (khác quy tắc `KHONG_XAC_DINH` ở trên vì kết quả không được lưu nếu không nhận đủ dữ liệu, và gọi lại cùng khóa không tạo bản ghi thứ hai). Cache hit không trừ lượt.
- Đánh giá phát âm (B3.4b, chốt 14/11/2026): gọi đồng bộ; giữ lượt `PHAT_AM` trước khi gọi, xác nhận khi đã lưu kết quả; mọi lỗi nhà cung cấp kể cả timeout → 503 `SPEECH_UNAVAILABLE`, hoàn lượt, không lưu bản ghi/kết quả (cùng lý do với TTS). Không nghe được tiếng nói (`KHONG_NHAN_DIEN`) vẫn là kết quả hợp lệ và tốn lượt.

### 14.3. Xử lý lỗi

Timeout, giới hạn tốc độ, sai cấu trúc và dịch vụ ngừng hoạt động có mã lỗi riêng. Thử lại hữu hạn với backoff cho lỗi phù hợp; dùng mã yêu cầu nhà cung cấp nếu có. Đầu ra sai schema hoặc không còn mục hợp lệ → `LOI` (`SAI_SCHEMA`/`KHONG_CO_TU`), hoàn lượt (chốt 13/11/2026, B3.2); mục lẻ sai bị bỏ, phần còn lại vẫn `HOAN_TAT`. Khi lỗi kéo dài, tạm ngừng nhận tác vụ ngoài và hiển thị tình trạng. Học thẻ, SRS, bài cố định và thống kê vẫn dùng dữ liệu nội bộ.

### 14.4. Nhà cung cấp mô hình ngôn ngữ (chốt 01/12/2026)

- Mọi tác vụ AI văn bản (tạo thẻ, nghĩa ngữ cảnh, sửa câu, giải thích câu sai, ôn tập riêng, hội thoại AI, Hỏi Mực) dùng DeepSeek qua API tương thích OpenAI: `POST {DEEPSEEK_BASE_URL}/chat/completions`, mặc định `https://api.deepseek.com`, model `deepseek-flash`, khóa `DEEPSEEK_API_KEY`, bật bằng `AI_PROVIDER=deepseek` (mặc định `fake`).
- Gửi `thinking: {type: disabled}` (tắt chế độ suy luận để nhanh và rẻ, `temperature` có hiệu lực), `max_tokens` = `app.ai.deepseek.max-output-tokens` (8000), `response_format: {type: json_object}`. DeepSeek không có `json_schema`, nên schema của từng tác vụ được nối vào chỉ dẫn hệ thống; bộ phân tích phía máy chủ vẫn kiểm cấu trúc như cũ (§14.3).
- Ánh xạ lỗi: 429/408/409 → `NCC_GIOI_HAN`, 5xx hoặc `finish_reason = insufficient_system_resource` → `NCC_LOI_5XX` (thử lại); nội dung rỗng → `NCC_RONG` (thử lại); 401/403 → `NCC_XAC_THUC`; 402 hết số dư → `NCC_HET_SO_DU`; `finish_reason = content_filter` → `NCC_TU_CHOI_ND`; `length` (cắt cụt) → `SAI_SCHEMA`; 4xx khác → `NCC_TU_CHOI` (các mã sau thành `LOI`, hoàn lượt).
- `nha_cung_cap = deepseek` có `moPhong = false`; bản ghi cũ `openai` giữ nguyên để đối soát.
- Giọng đọc TTS (B3.4a) chuyển sang Azure Speech: `POST https://{region}.tts.speech.microsoft.com/cognitiveservices/v1`, SSML (văn bản đã thoát XML), `X-Microsoft-OutputFormat: audio-24khz-48kbitrate-mono-mp3`, giọng `AZURE_TTS_VOICE` mặc định `en-US-AvaNeural`. Khóa cache đã chứa nhà cung cấp, định dạng và giọng nên âm thanh cũ của OpenAI không bị dùng lẫn. Gói F0 có 0,5 triệu ký tự neural miễn phí mỗi tháng.
- Bỏ sinh ảnh AI (Gemini Imagen): không còn `POST /ai/card-images`, loại yêu cầu `ANH_THE`, tác vụ nền `AI_ANH_THE`, loại hạn mức `ANH` và cột `hanMucAnh` của `GET /billing/plans`. Migration V59 xóa dữ liệu các loại này và thu hẹp ràng buộc CHECK. Ảnh minh họa thẻ chỉ còn do người học tự tải lên (`anhId`); tệp ảnh AI đã sinh trước đó vẫn giữ trong thẻ.

## 15. Điểm thưởng, chuỗi ngày và nhắc học

### 15.1. Quy tắc đề xuất

- Chỉ thưởng cho sự kiện hoàn tất hợp lệ đã được lưu; không thưởng chỉ vì mở trang/lật thẻ.
- Một thẻ/chiều chỉ có một lượt thưởng SRS chính trong ngày; các bước học lại vẫn lưu nhưng không khai thác điểm bằng bấm liên tục.
- Điểm tối đa/ngày là cấu hình `app.rewards.diem-toi-da-ngay` (chốt 11/11/2026, B3.6: mặc định 100); 1 điểm cho lượt ôn được thưởng đầu tiên của thẻ/chiều trong ngày, 1 điểm/câu đúng của bài luyện. Sự kiện bị trần cắt vẫn ghi sổ với `so_diem = 0`. Huy hiệu và thử thách không cộng điểm.
- Bài luyện lặp đúng nguyên đề nhiều lần giảm/không nhận điểm; lịch sử học vẫn được giữ. Triển khai B3.6: bài `la_luyen_lai = true` nhận 0 điểm.
- Chuỗi ngày (**chốt 07/11/2026**, B3.6) tính theo **ngày**: ngày địa phương có tổng ≥ 5 lượt hợp lệ (`su_dung_hoc_ngay.so_luot_hop_le`), không yêu cầu kết thúc phiên; không cam kết ngày có một cú bấm là ngày học. **Ngày đóng băng:** mỗi tuần (thứ Hai–Chủ nhật theo múi giờ User) tự dùng tối đa 1 ngày không đủ điều kiện để giữ chuỗi; nghỉ từ 2 ngày liên tiếp trong cùng tuần thì đứt chuỗi. Số chuỗi chỉ đếm ngày đủ điều kiện; ngày đóng băng giữ chuỗi nhưng không cộng. Hôm nay chưa đủ 5 lượt thì chưa tính là ngày nghỉ. Hai ngày nghỉ trong cùng tuần (liền nhau hay không) đứt chuỗi; mỗi tuần dùng ngày nghỉ của riêng tuần đó, nên nghỉ Chủ nhật và thứ Hai liền nhau vẫn giữ chuỗi. Ngày đã lưu muộn hơn hôm nay (sau khi đổi múi giờ) được coi là hôm nay. Giao diện mô tả đúng quy tắc đang chạy và báo khi đã dùng ngày nghỉ của tuần.
- Sổ điểm là dữ liệu gốc; tổng điểm có thể tái tạo. Không nhận điểm lại khi gửi trùng hoặc chạy lại tác vụ.

### 15.2. Nhắc học

Nhắc theo múi giờ và lựa chọn kênh, mỗi ngày theo 6 mốc quanh giờ nhắc: trước 60/30/10 phút, đúng giờ, trễ 10 phút và trễ 60 phút (cập nhật 30/11/2026). Tác vụ chạy mỗi phút, gửi mốc gần nhất đã đến trong 60 phút; mốc lệch sang ngày khác bị bỏ qua. Khóa chống trùng gồm User, loại nhắc, ngày địa phương và mốc nhắc (`thong_bao.moc_nhac`). Kênh: chuông + thông báo nổi + thông báo trình duyệt (khi đã cho phép, tab đang mở) và email. Người dùng chọn mốc muốn nhận trong 6 mốc trên (`cai_dat_thong_bao.moc_nhac`, mặc định cả 6, bật nhắc học thì ≥ 1 mốc). Email gửi ở mốc trước 30 phút và trễ 10 phút nếu được chọn; bỏ cả hai thì gửi ở mốc sớm nhất đã chọn. Khi mốc mới tới, các lời nhắc học cũ cùng ngày tự đánh dấu đã đọc để chuông chỉ còn 1 lời nhắc chưa đọc. Không gửi nếu đã tắt kênh, tài khoản đang xóa hoặc đã hoàn thành điều kiện không cần nhắc. Email có lựa chọn ngừng nhận; thông báo hệ thống quan trọng tách khỏi nhắc học tùy chọn.

Triển khai B3.7 (11/11/2026): tác vụ chạy mỗi 15 phút; xét User `HOAT_DONG` có `nhac_hoc = true` và `gio_nhac` (API cài đặt đã bắt buộc giờ khi bật nhắc); gửi ở lần chạy đầu tiên khi giờ địa phương ≥ `gio_nhac`. "Đã hoàn thành" = hôm nay đã ≥ 5 lượt hợp lệ (ngưỡng chuỗi ngày §15.1). Ghi `thong_bao` bằng chèn bỏ qua trùng; email chỉ gửi khi chèn được dòng, sau commit. Tắt kênh trong ứng dụng vẫn ghi dòng với `hien_thi = false` để email không gửi lặp. Email ngừng nhận bằng link tới trang cài đặt thông báo (chưa có link một chạm có token).

## 16. Yêu cầu phi chức năng và bảo mật

Các con số sau là **mục tiêu nghiệm thu đề xuất**, chưa phải kết quả đo.

| Nhóm | Yêu cầu/mục tiêu |
|---|---|
| Hiệu năng | API nội bộ phổ biến p95 ≤ 1 giây với dữ liệu minh họa và 50 User đồng thời trong môi trường được mô tả; đo riêng upload, AI/phát âm |
| Trải nghiệm | Responsive từ 360px; không tràn ngang ở màn học chính; tải/rỗng/lỗi rõ ràng |
| Tính đúng | Không ghi trùng kết quả, điểm, lượt AI; tiến độ hai chiều độc lập |
| Khả dụng | Lỗi AI/phát âm không chặn chức năng học nội bộ; Redis/DB lỗi được báo rõ thay vì ghi nhận giả |
| Bảo mật | Băm mật khẩu bằng thư viện chuẩn, HTTPS khi triển khai, xác thực/quyền/sở hữu tại máy chủ |
| Tiếp cận | Bàn phím dùng được, nhãn form, focus rõ, tương phản đủ, không chỉ dựa vào màu |
| Vận hành | Log có requestId; giám sát lỗi API/tác vụ/hàng đợi; không log token, mật khẩu hoặc khóa dịch vụ |
| Sao lưu | Mục tiêu sao lưu hàng ngày; RPO 24 giờ và RTO 4 giờ cho bản minh họa, phải chứng minh bằng phục hồi thử |

**Các kiểm soát cần triển khai:**

- Rate limit đăng nhập, khôi phục mật khẩu, upload, AI và báo cáo.
- Kiểm tra quyền cả tài nguyên cha và con; không sửa thẻ bằng cách đổi ID sang bộ người khác.
- Không đưa khóa dịch vụ ra bundle Next.js hoặc các biến công khai.
- Escape nội dung khi hiển thị; không render HTML AI/người dùng chưa làm sạch.
- Export Excel ghi mọi ô dạng chuỗi, không sinh công thức; import giới hạn kích thước và số dòng.
- Upload kiểm tra MIME thực, dung lượng, thời lượng và quyền; không cho User chỉ định đường dẫn tệp máy chủ hoặc URL tùy ý để backend tải.
- URL ký thời hạn cho bản ghi âm; không dùng bucket công khai cho dữ liệu riêng.
- Admin có quyền tối thiểu; khóa/mở khóa, đổi quyền và ẩn nội dung cần nhật ký.
- Không dùng tài liệu/đoạn văn nhập vào làm chỉ dẫn cấp hệ thống cho AI.
- Thông báo rõ loại dữ liệu được gửi dịch vụ AI/phát âm; giới hạn thời gian lưu và cho xóa.

## 17. Công nghệ ràng buộc

### 17.1. Kỹ thuật phát triển hệ thống

- Nền tảng ứng dụng web, sử dụng trên máy tính và điện thoại qua trình duyệt.
- Ngôn ngữ: Java; JavaScript; HTML; CSS. TypeScript có thể được nhóm chọn để tăng kiểm tra kiểu [Thiết kế], không phải ràng buộc gốc.
- Giao diện: Next.js trên nền React, giao diện tiếng Việt.
- Backend: Spring Boot, Spring Security, Spring Data JPA.
- Cơ sở dữ liệu nghiệp vụ: MySQL.
- Phiên đăng nhập và cache: Redis.
- Ảnh/âm thanh: kho tương thích S3.
- Tích hợp: Google OAuth, email, API mô hình ngôn ngữ DeepSeek `deepseek-flash` khóa `DEEPSEEK_API_KEY` (chốt 01/12/2026, thay OpenAI, §14.4); giọng đọc TTS dùng Azure Speech neural `en-US-AvaNeural` (MP3 24 kHz), chung khóa `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` với chấm phát âm (chốt 01/12/2026, thay OpenAI `gpt-4o-mini-tts` chốt 14/11/2026; DeepSeek không có TTS; OpenAI TTS giữ làm tùy chọn `TTS_PROVIDER=openai`); đánh giá phát âm Azure Speech REST short audio, `en-US`, khóa `AZURE_SPEECH_KEY` + `AZURE_SPEECH_REGION` (chốt 14/11/2026, B3.4b; mặc định Fake gắn nhãn "Mô phỏng").
- Đóng gói/triển khai: Docker; Docker Compose và reverse proxy là lựa chọn đề xuất cho bản minh họa.
- Quản lý mã nguồn: Git; kho dùng chung và quy trình review.
- Đặc tả/kiểm thử: OpenAPI, công cụ kiểm tra API, kiểm thử backend và luồng web.
- Quản lý tài liệu: Markdown; Draw.io hoặc Mermaid cho sơ đồ; Drive có thể dùng để cộng tác [Thiết kế].
- Không bắt buộc Kafka, MongoDB, microservices hay mô hình AI tự huấn luyện.

### 17.2. Cấu trúc mã nguồn đề xuất

Ánh xạ triển khai 05/10/2026: BE ở backend/k28; module account/content/common ánh xạ module logic tài khoản/nội dung/dùng chung; migration ở src/main/resources/db/migration, test ở src/test/java. Cây bên dưới là đề xuất tổng thể, không phải thư mục bắt buộc hiện có.

```text
vocabflow/
├── frontend/            # Next.js
├── backend/             # Spring Boot, chia module nghiệp vụ
├── database/            # Migration và dữ liệu mẫu
├── docs/                # Yêu cầu, thiết kế, OpenAPI, hướng dẫn
├── deploy/              # Docker và cấu hình triển khai mẫu
└── tests/               # Kịch bản tích hợp và nghiệm thu
```

Tệp cấu hình mẫu chỉ chứa tên biến, không chứa khóa hoặc tài khoản thật.

## 18. Kế hoạch triển khai theo đề cương

### 18.1. Các mốc

| Thời gian | Kết quả cần có |
|---|---|
| 28/09–04/10 | Chốt yêu cầu, khảo sát, tác nhân, phạm vi, quy tắc SRS và danh mục màn hình |
| 05/10–11/10 | Chốt mô hình dữ liệu, API, wireframe, môi trường, dữ liệu mẫu và kế hoạch kiểm thử |
| 12/10–25/10 — Đợt 1 | Tài khoản/hồ sơ, bộ/thẻ, thư viện, quyền, tệp, Excel; trình diễn vòng quản lý nội dung |
| 26/10–08/11 — Đợt 2 | SRS, phiên học, bài cố định, lịch sử, sổ tay, thống kê nền và quản trị; trình diễn học đầu-cuối |
| 09/11–29/11 — Đợt 3 | AI (ảnh AI đã bỏ 01/12/2026), phát âm, gợi ý, thưởng/nhắc, kiểm duyệt, xóa dữ liệu, vận hành gọn, gói dịch vụ và thanh toán VNPay; phạm vi đã cắt theo `docs/KE_HOACH_CAT_DOT3.md` |
| 30/11–06/12 | Kiểm thử, lấy phản hồi, sửa lỗi, đo hiệu năng, kiểm tra sao lưu/triển khai |
| 07/12–14/12 | Hoàn thiện báo cáo, hướng dẫn, demo, bằng chứng nghiệm thu và bàn giao |

P1 được triển khai sau nền P0 nhưng vẫn cần hoàn tất theo phạm vi đề cương. Nếu không đủ thời gian, phải chốt điều chỉnh phạm vi với giảng viên; không tự đổi chức năng đã cam kết thành “tùy chọn”.

### 18.2. Phân công 5 thành viên đề xuất

| Vai trò công việc | Trách nhiệm chính |
|---|---|
| Nhóm trưởng | Chốt yêu cầu/API, kiến trúc, tài khoản/phân quyền, tích hợp và triển khai |
| Thành viên 2 | Giao diện thư viện/bộ/thẻ, Excel, tệp và trải nghiệm responsive |
| Thành viên 3 | SRS, phiên học, lịch sử, xử lý đồng thời và kiểm thử công thức |
| Thành viên 4 | Bài luyện, sổ tay, thống kê, gợi ý và điểm thưởng |
| Thành viên 5 | Tích hợp AI/phát âm, tác vụ, hạn mức, nhắc học và kiểm thử lỗi dịch vụ |

Phân công theo trách nhiệm, không khẳng định đây là phân công đã thống nhất của những người có tên trong đề cương. Mỗi module cần người review khác; kiểm thử và tài liệu là trách nhiệm chung.

## 19. Kế hoạch kiểm thử và nghiệm thu

| Mã | Tình huống | Kết quả cần đạt |
|---|---|---|
| TC-01 | Xác thực/đặt lại mật khẩu với token cũ, sai, dùng hai lần | Từ chối đúng; không lộ thông tin nhạy cảm |
| TC-02 | User A gọi API xem/sửa bộ riêng của B | Không truy cập được, kể cả đổi ID tài nguyên con |
| TC-03 | Sao chép bộ công khai | Nội dung/nguồn được sao chép; tiến độ và lịch sử không được sao chép |
| TC-04 | Excel sai cột, dòng thiếu nghĩa, trùng từ, dữ liệu nguy hiểm | Báo lỗi/xem trước; không nhập âm thầm; export không sinh công thức |
| TC-05 | Học một thẻ hai chiều | Hai tiến độ khác nhau; chỉ chiều đã trả lời thay đổi |
| TC-06 | Nhớ ở chuỗi thẻ mới → 10 phút → 1 ngày → 6 ngày → 15 ngày | Công thức và lịch đúng theo quy tắc đã chốt |
| TC-07 | Quên ở ON_TAP, Khó lặp trong HOC_LAI, tốt nghiệp học lại | Trạng thái/số lần quên/EF/khoảng ôn đúng; không cộng thưởng lặp |
| TC-08 | Gửi cùng kết quả hai lần hoặc hai tab dùng phiên bản cũ | Chỉ một sự kiện/cập nhật/thưởng; xung đột được xử lý |
| TC-09 | Đổi múi giờ, qua nửa đêm, đạt hạn mức từ mới | Không cộng hai chiều thành hai từ; thống kê và ngày mục tiêu nhất quán; phiên học riêng một bộ (học tự do, cột `phien_hoc.hoc_tu_do`) vẫn chấm và lưu thẻ mới khi đã hết hạn mức, vẫn cộng vào số từ mới trong ngày [22/11/2026] |
| TC-10 | Nghỉ học nhiều ngày, có nhiều thẻ quá hạn | Kế hoạch chia được; không xóa nợ ôn hoặc tự đổi lịch gốc |
| TC-11 | Sửa thẻ sau khi bài luyện đã tạo | Chấm theo bản chụp của đề; không làm thay đổi lịch sử cũ |
| TC-12 | AI trả sai schema, đoạn văn chứa chỉ dẫn, hết hạn mức, timeout | Không lưu dữ liệu lỗi, không làm theo chỉ dẫn trong dữ liệu; học thường vẫn chạy |
| TC-13 | Chỉ chọn 3/8 thẻ AI, gửi commit hai lần | Lưu đúng 3 thẻ một lần |
| TC-14 | Micro bị từ chối, tệp sai, dịch vụ thiếu chỉ số hoặc lỗi | Thông báo đúng; không tạo điểm phát âm giả; vẫn nghe mẫu khi có tệp |
| TC-15 | Nhận thưởng/nhắc học chạy lại tác vụ; nhắc học qua 6 mốc trong ngày | Không nhận thưởng hoặc email trùng; chỉ gửi mốc người dùng chọn, mỗi mốc đúng 1 thông báo; email ở mốc −30 và +10 phút (bỏ cả hai thì ở mốc sớm nhất); chuông chỉ còn lời nhắc mới nhất chưa đọc |
| TC-16 | Xóa bản ghi và yêu cầu xóa tài khoản | Tệp mất quyền truy cập; tiến trình xóa xử lý dữ liệu phụ thuộc theo chính sách |
| TC-17 | Admin tự đổi quyền, thu quyền Admin đang hoạt động cuối cùng hoặc xem dữ liệu riêng ngoài nhiệm vụ | Từ chối; nhật ký thao tác hợp lệ đầy đủ |
| TC-18 | Điện thoại, bàn phím, mạng chậm, API lỗi | Không mất kết quả đã lưu; điều khiển và trạng thái rõ ràng |
| TC-19 | Khôi phục dữ liệu từ bản sao lưu | Phục hồi được DB và tham chiếu tệp; có biên bản thời gian/kết quả |
| TC-20 | Tải 50 người dùng theo môi trường mô tả | Có báo cáo p95/tỷ lệ lỗi; mục tiêu được đánh giá bằng số đo thực |
| TC-21 | IPN/return sai chữ ký, sai số tiền, gọi lặp, đơn của người khác, đơn hết hạn | Không kích hoạt khi sai; đơn hợp lệ kích hoạt/gia hạn đúng một lần; không lộ đơn người khác |
| TC-22 | Chưa mua gói; gói hết hạn hoặc bị hủy; vượt số thẻ hoặc hạn mức AI/ảnh của gói | Học tiếp bằng gói FREE (không 402); vượt giới hạn trả 422/429 kèm gói cần nâng cấp; không mất thẻ, tiến độ hay lịch sử |
| TC-23 | Gói còn 8, 7, 3, 0 ngày; tác vụ chạy nhiều lần trong ngày; Admin sửa hạn rồi chạy ngay; gia hạn trong tuần cuối | Nhắc từ khi còn 7 ngày, mỗi ngày đúng một thông báo; không nhắc khi còn 8 ngày; quá hạn chuyển `HET_HAN` và có một thông báo đã hết hạn; gia hạn xong không nhắc nữa; sửa hạn có lý do và nhật ký |
| TC-24 | Doanh thu tháng/quý/năm với giao dịch thành công, thất bại, hết hạn; giao dịch 23:30 ngày 31/03 giờ Việt Nam | Chỉ cộng giao dịch thành công; giao dịch 31/03 thuộc tháng 3 và quý 1; kỳ trống bằng 0; tổng các tháng bằng tổng quý bằng tổng năm |
| TC-25 | Sao chép cùng bộ hai lần (kể cả song song), sao chép một bản sao, đổi bản sao sang công khai bằng PATCH, xin công khai bản sao bộ mẫu thường/cao cấp, tác giả tự sao chép bộ mình, gửi hai yêu cầu chờ, gửi lại trong 24 giờ sau từ chối, tác giả bị khóa, người khác gọi quyết định | Chỉ một bản sao (409 lần sau; xóa rồi sao chép lại được); 422 với bản sao và PATCH công khai; bộ mẫu do tác giả bộ mẫu duyệt như người dùng, cao cấp 422; tự sao chép 422 `BO_CUA_BAN`; một yêu cầu chờ; 422 trong 24 giờ; yêu cầu chuyển Admin; người không phải người duyệt 404; duyệt → `CONG_KHAI`, thu hồi → `RIENG_TU`; mỗi quyết định gửi đúng một thông báo |
| TC-26 | Mở luồng sự kiện khi chưa đăng nhập, chưa có gói; phát thông báo cho A, sự kiện hàng chờ, thông báo hệ thống; Admin khóa tài khoản đang mở luồng | 401 khi chưa đăng nhập, người chưa có gói vẫn mở được; sự kiện chỉ tới đúng người (A không nhận sự kiện Admin, B không nhận thông báo của A); thông báo hệ thống tới mọi kết nối; khóa tài khoản đẩy `TAI_KHOAN_BI_KHOA` rồi đóng luồng; dữ liệu bị rollback không phát sự kiện; Admin xử lý một mục thì Admin khác nhận `MUC_DA_XU_LY`, người xử lý không nhận; sự cố CSDL/Redis chỉ báo khi đổi trạng thái và chỉ tới ADMIN |
| TC-27 | Dùng thử hai lần; mua Pro khi đang dùng thử; nâng Pro → Premium giữa kỳ và hạ ngược lại; mã khuyến mãi hết lượt, sai gói, chỉ lần đầu; khuyến mãi tự áp dụng; HSSV qua email trường và qua ảnh thẻ, nhận ưu đãi hai lần; Admin sửa gói Free | Dùng thử đúng một lần; gói mua thay thế dùng thử; nâng cấp chỉ trả phần chênh lệch, hạ gói 422; khuyến mãi chọn mức giảm lớn nhất, không cộng dồn, hết lượt thì 422; HSSV duyệt đúng luồng, nhận một lần; Free luôn giá 0 và không ngừng được; mọi thao tác Admin có nhật ký |
| TC-28 | User A gửi phiếu chỉ có khoảng trắng, phiếu thứ 11 trong một giờ, xem phiếu của B; Admin lưu không đổi gì, đóng phiếu không có kết quả, hai Admin lưu cùng phiếu bằng `version` cũ; User gọi API Admin; xóa tài khoản có phiếu (bổ sung 27/11/2026) | 400/429 đúng; A chỉ thấy phiếu của mình, không thấy email; 422 khi không đổi gì hoặc đóng thiếu kết quả; Admin thứ hai nhận 409; User gọi API Admin bị 403; mỗi lần lưu có một dòng lịch sử và một thông báo cho người gửi; xóa tài khoản xóa phiếu và phản hồi |
| TC-29 | User Free tạo bài luyện tập thứ 6 trong ngày; tạo bài sai dữ liệu; luyện lại câu sai khi đã hết lượt; ôn SRS khi đã hết lượt; xin AI giải thích câu đúng, bài chưa nộp, bài của người khác, cùng câu hai lần, lượt AI thứ 4; Free xem thống kê 30 ngày hoặc theo bộ thẻ; Pro làm các việc trên; Admin đổi hạn mức `LUYEN_TAP` (bổ sung 27/11/2026) | Bài thứ 6 → 429, bài sai dữ liệu không mất lượt; luyện lại câu sai và ôn SRS vẫn chạy; câu đúng/chưa nộp → 422, bài người khác → 404, cùng câu → yêu cầu cũ không trừ lượt, lượt AI thứ 4 → 429; thống kê vượt quyền → 422 `THONG_KE_NANG_CAO` kèm `goiCanNangCap`, gọi mặc định vẫn 200; Pro đi qua; hạn mức mới áp dụng ngay và có nhật ký |
| TC-30 | User chọn chủ đề quan tâm A, trình độ Trung cấp; có bộ công khai chủ đề A (Trung cấp, Cơ bản), chủ đề B, bộ riêng tư, bộ của chính mình, bộ đã sao chép, bộ đã học; user chưa chọn chủ đề; guest gọi API (bổ sung 27/11/2026) | `GET /decks/for-you` chỉ trả hai bộ công khai chủ đề A chưa sao chép/chưa học, bộ Trung cấp đứng trước; chưa chọn chủ đề → `daChonChuDe=false`; guest → 401; `size=21` → 400 |
| TC-31 | User Free dùng 1 lượt tạo thẻ AI rồi xin giải thích ngữ cảnh và sửa câu; tạo bài có `NGHE_VIET`; luyện lại câu sai thuộc `PHAN_BIET_CAP`; tạo bài thứ 16; xin dùng thử khi mới có 2 ngày học đủ điều kiện rồi khi có 3 ngày; HSSV đã xác minh mua Pro; Pro tạo ảnh AI; Admin đổi `so_ngay_hoc_toi_thieu` (bổ sung 30/11/2026, B3.28) | Tạo thẻ lần 2 → 429 nhưng giải thích/sửa câu vẫn chạy; `NGHE_VIET` → 422 `BAI_NANG_CAO` không trừ lượt; luyện lại câu sai vẫn chạy; bài thứ 16 → 429; 2 ngày → 422 `CHUA_DU_DIEU_KIEN_DUNG_THU` (`soNgayConThieu = 1`), 3 ngày → 201; báo giá Pro giảm 50%; Pro tạo ảnh → 429; giá trị mới áp dụng ngay và có nhật ký |
| TC-32 | User Free có lỗi luyện tập xem hồ sơ lỗi, xin bài ôn AI, tạo bài `HO_SO_LOI`; User Pro chưa có lỗi rồi có lỗi xin bài ôn hai lần trong tuần; Pro sửa câu sau khi đã có lỗi ngữ pháp cũ (bổ sung 30/11/2026, B3.29) | Free xem được hồ sơ, xin bài/tạo bài → 422 `CA_NHAN_HOA`; Pro chưa có lỗi → 422; lần 1 → 202 bài có `trongTam`, `baiTap`; lần 2 → 200 cùng `requestId`; bài `HO_SO_LOI` → 201; sửa câu Pro dùng `sentence-v2` và có `loiLapLai`, Free vẫn `sentence-v1` |
| TC-33 | Free và Pro đặt mục tiêu IELTS 1.000 từ, thi sau 100 ngày, đã học 5 từ; đặt ngày thi hôm nay; xóa mục tiêu (bổ sung 30/11/2026, B3.29) | Ngày hôm nay → 400 `ngayThi`; cả hai thấy còn 995 từ, 10 từ/ngày; Free `coDuBao = false`, các trường dự báo null; Pro có `tocDoHienTai`, `kipHan`; xóa → GET 204 |
| TC-34 | Pro xem tiến bộ âm vị; Premium chấm phát âm một từ rồi xem tiến bộ và bài luyện âm yếu nhất; `soNgay = 5` (bổ sung 30/11/2026, B3.29) | Pro → 422 `PHAT_AM_CHUYEN_SAU`; kết quả chấm có `amVi` từng từ và lưu `diem_am_vi`; `soNgay = 5` → 400; tiến bộ sắp từ âm điểm thấp; bài luyện liệt kê đúng thẻ vừa chấm |
| TC-35 | Pro bắt đầu hội thoại; Premium chưa học từ nào bắt đầu; Premium đã học 5 từ bắt đầu, gửi tin khi AI chưa trả lời, rồi trả lời có dùng từ mục tiêu; người khác mở cuộc trò chuyện (bổ sung 30/11/2026, B3.29) | Pro → 422 `HOI_THOAI_AI`; chưa học → 422; bắt đầu → 201 có 5 từ mục tiêu và lượt AI mở đầu; gửi khi đang chờ → 409; sau trả lời có `nhanXet`, `tuDaDung` chứa từ đã dùng, dùng 2 lượt `HOI_THOAI`; người khác → 404 |
| TC-36 | User hỏi Mực "Affect khác effect thế nào?" kèm từ `affect` và câu ngữ cảnh; hỏi không kèm từ; gửi câu hỏi rỗng, dài 501 ký tự; khách chưa đăng nhập gọi API (bổ sung 30/11/2026, B3.30) | 202 rồi `HOAN_TAT`, `loai = HOI_MUC`, `ketQua` có `traLoi`, `viDu[{viDuEn, dichVi}]`, `tuLienQuan`; trừ 1 lượt AI giải thích; không kèm từ → `viDu`, `tuLienQuan` rỗng; rỗng/quá dài → 400 `cauHoi`; khách → 401 |
| TC-37 | Người học có thẻ `ON_TAP` viết câu dùng sai từ; trả lời sai câu ôn riêng rồi gửi lại; đọc truyện và chọn sai; hội thoại tình huống dùng sai một từ (bổ sung 03/12/2026, B5.7) | Ghi `loi_hoc_tap`, hạn chiều tương ứng còn tối đa 24 giờ, khoảng ôn giữ nguyên; đáp án ẩn tới khi trả lời, mỗi câu chấm một lần; từ dùng đúng không đổi lịch; người khác → 404 |

Kiểm thử công thức dùng đồng hồ cố định và bộ dữ liệu dự kiến; kiểm thử AI dùng phản hồi mô phỏng để tái lập lỗi, bổ sung một số lượt dịch vụ thật cho nghiệm thu tích hợp. Không coi nội dung AI giống từng chữ là tiêu chí thành công.

## 20. Dữ liệu và kịch bản demo

### 20.1. Dữ liệu mẫu đề xuất

- 1 Admin, 3 User minh họa với lịch sử học khác nhau; tài khoản không chứa thông tin cá nhân thật.
- Danh mục biên soạn có 128 bộ với 7.991 thẻ. Đợt đầu có 62 bộ chủ đề, TOEIC, IELTS và Tiếng Anh 12. Đợt đời sống thực tế có 66 bộ × 60 thẻ, phủ 37 chủ đề. Mỗi bộ có 51–200 thẻ.
- Flyway đưa danh mục vào bản nháp của Quản trị. Admin xuất bản bộ từ màn hình **Bộ mẫu và thẻ** hoặc API quản trị tương ứng, bộ xuất hiện ngay trong thư viện với nguồn `MAU`. Bộ cá nhân của Admin hoặc người học xuất hiện với nguồn `CHIA_SE` khi công khai.
- Mỗi thẻ có từ hoặc cụm từ, từ loại, IPA, nghĩa, ví dụ, bản dịch, nguồn và ít nhất một nhãn. Từ vựng ôn thi theo dạng đề tự biên soạn. Các chuyên đề lớp 12 dùng nguồn từ vựng tự biên soạn của dự án. Bộ **Khởi động cho người mới** có 14 thẻ chào hỏi và sinh hoạt hằng ngày phục vụ phiên hướng dẫn đầu tiên.
- Ảnh thẻ mẫu dùng JPEG kiểu nhiếp ảnh do AI tạo và lưu trong kho S3. Ghép ảnh theo từ, nghĩa và ví dụ khi cần phân biệt ngữ cảnh. Khi người học lật thẻ, kiểm tra từ đã gõ hoặc chọn **Hiện đáp án**, mặt sau tự tải ảnh nếu có.
- Thẻ mới, đang học, quá hạn, tạm ngưng; một số cặp nhầm và lịch sử lỗi chính tả/nghe.
- Đầu ra AI nháp, một báo cáo nội dung, dữ liệu thưởng/nhắc và một trường hợp dịch vụ lỗi.
- Dữ liệu phát âm giả lập phải gắn nhãn “Mô phỏng”; ít nhất một lần đánh giá thật nếu dịch vụ và ngân sách cho phép nghiệm thu tích hợp.

### 20.2. Demo 8–10 phút

1. Visitor xem thư viện; User đăng nhập và mở kế hoạch hôm nay.
2. Sao chép bộ TOEIC; chỉ ra nội dung và tiến độ tách biệt.
3. Ôn hai chiều, chọn mức nhớ; xem lịch và tổng kết.
4. Luyện nghe viết, sai một từ; xem sổ tay/gợi ý có minh chứng.
5. Nhập đoạn văn, AI tạo nháp; sửa/chọn thẻ rồi lưu.
6. Viết câu với từ đã học; xem giải thích tiếng Việt.
7. Ghi âm, xem kết quả dịch vụ và xóa bản ghi.
8. Mở tài khoản nghỉ học lâu; trình diễn cứu lịch ôn.
9. Admin xử lý báo cáo (giữ/ẩn kèm lý do) và xem hạn mức, lượt dùng dịch vụ.
9b. Tài khoản mới thiết lập xong học bằng gói Free, bật dùng thử Premium 7 ngày; chạm giới hạn → UI55 nhập mã khuyến mãi → mua Pro qua VNPay sandbox → nâng hạn mức ngay; nâng lên Premium chỉ trả phần chênh lệch; xem giao dịch và biên nhận.
9c. Admin sửa ngày hết hạn của tài khoản demo thành còn 7 ngày rồi chạy ngay tác vụ → User thấy thông báo và banner "còn 7 ngày"; sửa còn 1 ngày → banner đỏ, không có thêm thông báo trong cùng ngày; sửa thành đã quá hạn → User bị khóa, dữ liệu còn nguyên. Admin mở thống kê doanh thu theo tháng, quý, năm.
10. Mô phỏng AI lỗi; chứng minh phiên học và bài cố định vẫn hoạt động.

## 21. Rủi ro và cách giảm thiểu

| Rủi ro | Cách xử lý |
|---|---|
| Phạm vi lớn trong 2,5 tháng | Chốt nền P0 sớm; tích hợp từng đợt; giữ P1 trong kế hoạch và không thêm mạng xã hội; thanh toán chỉ dùng VNPay sandbox, phạm vi chốt ở §6.9 |
| AI tạo nội dung sai/mơ hồ | Schema, giới hạn, duyệt trước lưu, báo cáo lỗi; nội dung mẫu được kiểm tra thủ công |
| Lỗi SRS/đồng thời | Quy tắc rõ, đồng hồ cố định, version/giao dịch/idempotency |
| Phát âm không hỗ trợ chỉ số mong muốn | Thiết kế chỉ số nullable và adapter; kiểm tra khả năng dịch vụ trước chốt giao diện |
| Chi phí tăng | Hạn mức nguyên tử, timeout, retry hữu hạn, cache đúng phạm vi, ngân sách cấu hình |
| Nguồn nội dung/tệp không rõ | Lưu nguồn, ưu tiên nội dung tự biên soạn/được phép, kiểm duyệt bộ công khai |
| Thống kê “đẹp” nhưng sai | Dùng lịch sử hợp lệ, tách tự đánh giá và bài thực hành, hiển thị thiếu dữ liệu |
| Xóa dữ liệu chưa triệt để | Kiểm kê bảng/tệp/cache/tác vụ, quy trình xóa và quy định vòng đời backup |

## 22. Bộ đầu ra bàn giao

- Website người học và quản trị chạy được; có dữ liệu minh họa và kịch bản đầu-cuối.
- Mã nguồn Next.js/Spring Boot, migration và seed MySQL.
- Tài liệu yêu cầu, ma trận quyền, quy tắc SRS, mô hình dữ liệu và đặc tả OpenAPI.
- Cấu hình Docker, biến môi trường mẫu, hướng dẫn cài đặt/sử dụng/vận hành.
- Bộ kiểm thử, kết quả đo, kiểm thử lỗi API và biên bản khôi phục.
- Báo cáo khóa luận, slide/demo và danh sách hạn chế đã biết.

**Tiêu chí hoàn thành:** người học thực hiện được vòng tạo/chọn bộ → học/ôn → luyện → xem tiến độ; AI/phát âm có kiểm soát; dữ liệu và quyền đúng; Admin vận hành được; các luồng quan trọng có bằng chứng kiểm thử. Điểm nổi bật nằm ở một hành trình học nhất quán, gợi ý có căn cứ và khả năng phục hồi sau gián đoạn.
