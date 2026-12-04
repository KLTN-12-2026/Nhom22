# Chấm điểm giao diện (03/12/2026)

## Cách chấm và giới hạn

- Điểm do người làm tự chấm trên thang 10 theo: thứ bậc, khoảng cách, chữ, màu, căn lề, trạng thái, chữ viết, thống nhất. Không phải đánh giá độc lập.
- 78 route được chụp ở 360, 390, 768, 1024, 1280, 1920, sáng và tối. Đã xem bằng mắt: gần hết ảnh 390 sáng, một phần 360, 768, 1024, 1280 và 390 tối. Ảnh 1920 chỉ kiểm tự động.
- Kiểm tự động: tràn ngang, chữ bị bóp cột, vùng bấm dưới 44 px, nút chính dưới màn đầu ở 360, lỗi trang, axe serious/critical.
- Kết quả tự động: 0 tràn ngang, 0 lỗi axe serious/critical; còn 14 trang có nút chính dưới màn đầu ở 360 (không thuộc nhóm bắt buộc: trang chủ, luyện tập, học, gói, hồ sơ tổng quan).
- Trạng thái ẩn (rỗng, đang tải, lỗi, hết hạn mức, mất mạng, hộp thoại thoát, menu di động, bảng linh vật) được dựng bằng chặn request: 0 tràn ngang, 0 axe serious/critical. Trạng thái khóa gói xem bằng tài khoản Free thật.
- Phím Tab trên 18 trang: mọi phần tử nhận focus đều thấy viền.
- Ảnh "trước" chụp khi hướng dẫn người mới còn bật, ảnh "sau" đã tạm tắt, nên lớp hướng dẫn không phải là khác biệt do sửa.

## Bảng điểm

| Nhóm | Route | Điểm | Ghi chú |
|---|---|---|---|
| Quản trị | `/quan-tri` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/bao-cao` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/bo-mau` | 8 | Hộp thoại dùng chung hệ thiết kế; cuộn ngang trên điện thoại ([ảnh](anh-giao-dien/quan-tri-bo-mau.jpg)) |
| Quản trị | `/quan-tri/chu-de` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/dich-vu` | 8 | Ngày kiểu Việt Nam; bảng cuộn ngang trên điện thoại ([ảnh](anh-giao-dien/quan-tri-dich-vu.jpg)) |
| Quản trị | `/quan-tri/doanh-thu` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/dong-luc` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/duyet-cong-khai` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/khuyen-mai` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/nhat-ky` | 8 | Hàng còn cao trên điện thoại |
| Quản trị | `/quan-tri/tac-vu` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/tai-khoan` | 8 | Cột không còn bị bóp; cuộn ngang trên điện thoại ([ảnh](anh-giao-dien/quan-tri-tai-khoan.jpg)) |
| Quản trị | `/quan-tri/thanh-toan` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/thong-bao` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/tiep-nhan-ho-tro` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Quản trị | `/quan-tri/uu-dai` | 8 | Form dài trên điện thoại |
| Quản trị | `/quan-tri/xac-minh-hssv` | 8 | Bảng cuộn ngang trong khung trên điện thoại |
| Khách | `/` | 9 | Nút chính lên màn đầu ([ảnh](anh-giao-dien/trang-chu.jpg)) |
| Khách | `/chinh-sach` | 9 | — |
| Khách | `/chon-khu-vuc` | 9 | — |
| Khách | `/dang-ky` | 9 | Sửa "mở thẻ mới", bỏ câu đồng ý lặp |
| Khách | `/dang-nhap` | 9 | — |
| Khách | `/dat-lai-mat-khau` | 9 | — |
| Khách | `/gioi-thieu` | 8 | Nút "Gửi góp ý" dưới màn đầu ở 360; trang giới thiệu, không phải việc chính |
| Khách | `/hoc-thu` | 9 | — |
| Khách | `/huong-dan` | 9 | — |
| Khách | `/quen-mat-khau` | 9 | — |
| Khách | `/tac-gia/id` | 9 | Không còn hiện "Free" khi đang tải |
| Khách | `/thu-vien` | 9 | — |
| Khách | `/thu-vien/id` | 9 | — |
| Khách | `/tim-kiem` | 9 | — |
| Khách | `/tu-dien` | 9 | — |
| Khách | `/xac-thuc-email` | 8 | Thêm dấu câu trước mã lỗi; vẫn hiện mã lỗi dài (theo GT12) |
| Người học | `/ai-giai-thich` | 8 | Nút gửi dưới màn đầu ở 360 |
| Người học | `/ai-lich-su` | 9 | Bảng thành thẻ trên điện thoại; hạn mức ngoài gói ghi rõ ([ảnh](anh-giao-dien/lich-su-ai.jpg)) |
| Người học | `/ai-viet-cau` | 8 | Nút gửi dưới màn đầu ở 360 |
| Người học | `/ai-xuong-the` | 8 | Nút gửi dưới màn đầu ở 360 vì ô văn bản ([ảnh](anh-giao-dien/xuong-the-may-tinh.jpg)) |
| Người học | `/ban-do-lam-chu` | 9 | — |
| Người học | `/bang-xep-hang` | 9 | — |
| Người học | `/bat-dau` | 9 | — |
| Người học | `/bo-the` | 9 | — |
| Người học | `/bo-the/id` | 9 | — |
| Người học | `/bo-the/id/nhap-excel` | 9 | — |
| Người học | `/bo-the/id/the-tao` | 8 | Form dài, bảng phím IPA đẩy nút lưu xuống |
| Người học | `/bo-the/id/tien-do` | 8 | Nút học dưới màn đầu ở 360 |
| Người học | `/bo-the/tao` | 9 | — |
| Người học | `/ca-nhan` | 9 | — |
| Người học | `/ca-nhan/bao-mat` | 8 | Nút đổi mật khẩu sau ba ô nhập |
| Người học | `/ca-nhan/du-lieu` | 8 | Nút tải sau phần mô tả |
| Người học | `/ca-nhan/giao-dien` | 8 | Trang dài, nút thử dưới màn đầu ở 360 |
| Người học | `/ca-nhan/hoc-tap` | 9 | — |
| Người học | `/ca-nhan/rieng-tu` | 9 | — |
| Người học | `/ca-nhan/thong-bao` | 9 | — |
| Người học | `/goi-y` | 9 | — |
| Người học | `/hoc` | 9 | Nút bắt đầu ghim trên điện thoại ([ảnh](anh-giao-dien/hoc.jpg)) |
| Người học | `/hoc-phien` | 9 | Nút đổi giao diện gọn |
| Người học | `/hoc-tong-ket` | 9 | Bỏ style inline, đổi thứ tự nút, con dấu không đè chữ ([ảnh](anh-giao-dien/tong-ket-phien.jpg)) |
| Người học | `/hoi-thoai-ai` | 9 | — |
| Người học | `/hom-nay` | 9 | Lộ trình lên trên bảng tin; linh vật không che ([ảnh](anh-giao-dien/hom-nay.jpg)) |
| Người học | `/luyen-tap` | 9 | Nút làm bài ghim trên điện thoại ([ảnh](anh-giao-dien/luyen-tap.jpg)) |
| Người học | `/luyen-tap-ket-qua` | 9 | Bỏ style inline, sửa dấu câu "?." ([ảnh](anh-giao-dien/ket-qua-luyen.jpg)) |
| Người học | `/luyen-tap-lam-bai` | 8 | Tiêu đề bị cắt ở 390 khi tên bài dài |
| Người học | `/luyen-tap-lich-su` | 9 | Bỏ style inline |
| Người học | `/muc-tieu-thi` | 9 | — |
| Người học | `/on-tap-ca-nhan` | 8 | Nút soạn bài nằm sau hồ sơ lỗi |
| Người học | `/phat-am` | 9 | — |
| Người học | `/phat-am-am-vi` | 9 | — |
| Người học | `/phat-am-lich-su` | 9 | Bỏ ô lọc theo mã thẻ ([ảnh](anh-giao-dien/lich-su-phat-am.jpg)) |
| Người học | `/phieu-ho-tro` | 9 | — |
| Người học | `/so-tay` | 9 | — |
| Người học | `/thanh-tich` | 8 | Nút học dưới màn đầu ở 360 |
| Người học | `/thanh-toan-goi` | 8 | Nút chính ghim; bảng so sánh có hai dòng hội thoại AI gần nghĩa ([ảnh](anh-giao-dien/goi-dich-vu.jpg)) |
| Người học | `/thanh-toan-ket-qua` | 9 | — |
| Người học | `/thanh-toan-lich-su` | 9 | — |
| Người học | `/thong-ke` | 9 | Nhãn PRO không bị cắt; lỗi có nút thử lại ([ảnh](anh-giao-dien/thong-ke.jpg)) |
| Người học | `/tiep-nhan-ho-tro` | 9 | — |
| Người học | `/tong-ket-tuan` | 8 | Hộp mời nâng cấp mỗi ngày một lần (quy tắc đã chốt) |
| Người học | `/yeu-cau-cong-khai` | 9 | — |

Tổng 78 route, thấp nhất 8, trung bình 8.6.
