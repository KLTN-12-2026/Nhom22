# Kịch bản đo hiệu quả học trong 7 ngày

**Trạng thái:** kịch bản và công cụ đã chuẩn bị; **chưa chạy với người thật**, chưa có kết quả nào.

## Thiết kế

| Mục | Nội dung |
|---|---|
| Người tham gia | 20–30 người tự nguyện, chia ngẫu nhiên hai nhóm bằng nhau |
| Nhóm A | Học bằng VocabLearning, phiên 10 phút mỗi ngày |
| Nhóm B (đối chứng) | Cùng danh sách từ trên giấy hoặc bảng tính, tự đọc lại 10 phút mỗi ngày |
| Vật liệu | 60 từ chưa quen từ một bộ mẫu, tách thành đề A và đề B, mỗi đề 30 từ |
| Ngày 0 | Đồng ý tham gia, bài trước (một nửa làm đề A, nửa kia đề B) |
| Ngày 1–7 | Học mỗi ngày; không nhắc ngoài thông báo của hệ thống |
| Ngày 8 | Bài sau bằng đề còn lại |
| Ngày 21 (nếu giữ được người) | Bài nhớ lâu |
| Chấm | Cho nghĩa tiếng Việt, gõ từ tiếng Anh; đúng chính tả 1 điểm; người chấm không biết nhóm |

## Chỉ số

- Chính: điểm sau trừ điểm trước của mỗi người, so hai nhóm.
- Phụ: số ngày có học, tổng phút, số lượt ôn, tỷ lệ khác Quên, tỷ lệ bỏ cuộc.
- Báo cáo cả người bỏ cuộc; không loại sau khi đã xem điểm.

## Giới hạn phải nói trước hội đồng

- 20–30 người chỉ phát hiện được khác biệt lớn; kết quả là thăm dò.
- 7 ngày chưa đo được lịch ôn dài.
- Nhóm A biết mình dùng sản phẩm của người làm đề tài.

## Đạo đức và dữ liệu

- Xin đồng ý bằng văn bản, nói rõ thu gì, giữ bao lâu, được rút bất cứ lúc nào.
- Tệp email và khóa băm để ngoài kho mã; tệp xuất chỉ có mã người tham gia.

## Công cụ

Chạy từ `backend/k28/scripts/research/`. Tệp từ là Excel (.xlsx) có cột `tu`, `nghiaVi` (dùng được tệp trong `data/xlsx/`).

```powershell
python study_export.py forms --words ..\..\..\..\data\xlsx\van-phong.xlsx --size 15 --seed 2026 --out forms.xlsx
```

```powershell
python study_export.py export --emails C:\rieng\emails.txt --secret-file C:\rieng\secret.txt --from 2026-12-07 --to 2026-12-14 --out ket-qua-an-danh.xlsx
```

Tệp điểm nhập tay có cột `ma,nhom,truoc,sau`; chạy riêng từng nhóm:

```powershell
python study_export.py compare --scores diem-nhom-a.xlsx
```

`compare` chỉ tính mức tăng ghép cặp trong một nhóm. So hai nhóm cần kiểm định cho hai mẫu độc lập (ví dụ Welch) trên cột mức tăng.
