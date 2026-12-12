# Hướng dẫn trình chiếu bộ slide bảo vệ

## Bản nào dùng khi nào

| Tệp | Dùng khi |
|---|---|
| `SLIDE_BAO_VE_VocabLearning.html` | **Bản chính, có animation.** Mở bằng Chrome hoặc Edge (nháy đúp). Chạy offline, không cần mạng: font, ảnh, kịch bản đều đã nhúng trong file. |
| `SLIDE_BAO_VE_VocabLearning.pdf` | Dự phòng khi máy hội đồng không mở được HTML, hoặc để in/gửi. Không có animation. |
| `SLIDE_BAO_VE_VocabLearning.pptx` | Dự phòng bằng PowerPoint. Mỗi slide là một ảnh chụp chất lượng cao, kịch bản nằm trong phần Notes. |

Nên chép cả ba tệp vào USB và một bản lên Google Drive.

## Phím điều khiển (bản HTML)

| Phím | Tác dụng |
|---|---|
| `→`, `Space`, `Enter`, click chuột | Bước tiếp theo trên slide, hết bước thì sang slide sau |
| `←` | Lùi một bước |
| `F` | Toàn màn hình |
| `P` | Mở **cửa sổ người trình bày**: kịch bản của slide hiện tại, đồng hồ tổng và đồng hồ từng slide (chuyển đỏ khi quá 30% thời lượng dự kiến), tên slide tiếp theo. Kéo cửa sổ này sang màn hình laptop, cửa sổ slide để ở máy chiếu. Nếu trình duyệt chặn pop-up, bấm "Cho phép" rồi bấm `P` lại. |
| `O` | Xem tất cả slide dạng lưới, click để nhảy tới |
| Gõ số rồi chờ nửa giây | Nhảy thẳng tới slide đó (ví dụ `1` `3` → slide 13) |
| `B` | Màn hình đen (khi muốn hội đồng nhìn vào mình) |
| `Home` / `End` | Slide đầu / cuối |
| `?` | Hiện bảng phím |

Trên slide, chỗ nào trong kịch bản ghi **[BẤM]** là lúc bấm `→` để hiện ý tiếp theo.

## Trước giờ bảo vệ

1. Mở file HTML trên chính laptop sẽ dùng, bấm `F`, đi thử từ đầu đến cuối một lần.
2. Kiểm tra máy chiếu: slide tự co theo tỉ lệ 16:9, nếu máy chiếu 4:3 thì hai bên có viền, không bị méo.
3. Cắm sạc laptop, tắt thông báo hệ điều hành, tắt chế độ ngủ.
4. Mở sẵn trình duyệt demo ở tab khác (xem slide 20 trong kịch bản).

## Sửa nội dung slide

Mã nguồn ở thư mục `nguon_slide`. Sửa `src/slides.html` (nội dung) hoặc `src/kich_ban.md` (lời đọc), rồi chạy:

```
cd nguon_slide
npm install @fontsource-variable/archivo @fontsource/gentium-book-plus pptxgenjs playwright
node build.js              # tạo lại file HTML trong dist/
node render.js 2 pdf       # chụp ảnh từng slide + PDF trong out/
node pptx.js               # tạo PPTX trong out/
```

Lệnh `build.js` tự kiểm tra số lần **[BẤM]** trong kịch bản có khớp số bước trên từng slide không.
