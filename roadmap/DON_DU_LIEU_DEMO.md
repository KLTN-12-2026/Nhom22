# Dữ liệu demo cần dọn (chờ đồng ý, chưa xóa gì)

Đếm trên DB dev `vocab-mysql-1` ngày 03/12/2026, chỉ đọc.

## 1. Đề nghị xóa

| Nhóm | Số lượng | Cách nhận ra |
|---|---|---|
| Tài khoản thử | 109 / 186 | email `%@test.local`, `%@example.test`, `b18-%`, `b312.%`, `fe13.%`, `minhanh.%`, `x@y.z` |
| Bộ thẻ của tài khoản thử | khoảng 48 | `bo_the.chu_so_huu_id` thuộc nhóm trên |
| Phiếu hỗ trợ thử | 21 / 21 | do tài khoản `qa-%` tạo |
| Bộ thử trên `an@vocab.local` | 3 | id 98 (`B110-…`), 143 (`AI smoke 231130`), 311 (`Bộ có tên rất dài…`) |
| Phiên học và bài luyện do lượt quét giao diện tạo trên `an@vocab.local` | chưa đếm | tạo ngày 03/12/2026 |

## 2. Bạn tự quyết

| Tài khoản | Lý do hỏi |
|---|---|
| id 10, 27–32 (gmail, dtu.edu.vn) | Có vẻ là tài khoản của chính bạn; id 32 hiển thị tên đùa trên bảng xếp hạng |
| Tác giả "Người yêu cũ" trong thư viện | Tên hiển thị không hợp để demo |
| `docs/~$ProjectDatabase.docx` và 4 bản `.docx` trùng trong Git | Xóa khỏi Git |

## 3. Cách làm an toàn

1. Sao lưu: `mysqldump` toàn bộ DB trước khi xóa.
2. Xóa tài khoản qua luồng xóa tài khoản của ứng dụng (FR-14) để dữ liệu phụ thuộc đi cùng; không `DELETE` tay từng bảng.
3. Hoặc demo trên DB mới: chạy migration, seed mẫu và `backend/k28/scripts/demo/seed_demo.py`.

Khuyến nghị: cách 3, không đụng dữ liệu hiện có.

## 4. Dựng DB demo sạch (không đụng DB dev)

Chưa chạy thử trọn quy trình. Trong `backend/k28`:

1. Tạo DB rỗng `vocab_demo` trong container MySQL dev và cấp quyền cho tài khoản ứng dụng.
2. Khởi động backend profile `dev` với biến môi trường `DB_NAME=vocab_demo`, `AI_PROVIDER=fake`, `TTS_PROVIDER=fake`, `SPEECH_PROVIDER=fake`, `PAYMENT_PROVIDER=fake`. Flyway tạo bảng và nạp seed. Kiểm dòng log `External providers`.
3. Chạy `python scripts/demo/seed_demo.py http://localhost:8080`. Mỗi lượt ôn giả lập chờ 1,2 giây để được tính.
4. Redis và kho tệp dùng chung: đăng nhập lại sau khi đổi DB.
