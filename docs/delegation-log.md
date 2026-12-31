# Nhật ký giao việc

| STT | Lời giao (chép hoặc tóm tắt) | Agent làm gì | Cách kiểm | Nhận, sửa lại hay bỏ, vì sao | Commit |
|---|---|---|---|---|---|
| 1 | Giao cả đề Session 14 kèm repo, phần "Hiểu trước, chưa sửa" | Đọc code và lịch sử git, giải thích app, vẽ 3 sơ đồ Mermaid | Chạy app, đối chiếu 3 điều trên màn hình (bảng trong handover) | Nhận, cả 3 điều đúng | `docs: explain the app...` |
| 2 | Phần "Soát README" | Tìm 8 chỗ README sai | Chạy `npm run server` (báo thiếu lệnh), thử cổng 3000 và `/api/export`, còn lại so với code | Nhận | `docs: explain the app...` |
| 3 | Phần "Xử lý phiếu lỗi": tái hiện, viết test trước, chưa sửa | Tái hiện trên web, viết 5 test | Ảnh 90.000 thành 100.000. Test 5 kg trượt ở cả 3 dịch vụ, 4,9 và 7 kg qua | Nhận, test trượt đúng chỗ phiếu lỗi nói | `test: reproduce bug #7...` |
| 4 | Phần "rồi mới cho sửa" | Đổi `>` thành `>=` ở máy chủ | 5 test qua, chụp lại màn hình | **Không nhận ảnh đầu tiên**: vẫn ra 100.000 vì máy chủ cũ chưa tắt. Tắt hẳn, chạy lại, chụp lại ra 90.000 thì nhận | `fix: apply the 10% discount...` |
| 5 | Phần "Làm yêu cầu đổi": lập kế hoạch, nêu cách giữ dữ liệu cũ, chờ duyệt | Kế hoạch 5 điểm: sao lưu và thêm cột `express`, gom công thức vào `pricing.js`, API, giao diện, test | Đọc kế hoạch, thử thêm cột trên bản sao dữ liệu | Duyệt, không đổi điểm nào | (không có) |
| 6 | Cho làm theo kế hoạch | Viết 6 test (trượt), rồi làm tính năng | 11 test qua. So từng dòng `shop.db` trước và sau. Chạy lại bản gốc trên dữ liệu đã nâng cấp | Nhận, 78.000 và 117.000 đúng ví dụ của cô Ba, phiếu cũ giữ nguyên | `feat: add express orders...` |
| 7 | Hội thoại mới: review so với commit "giao dien, sua gia, bo csv", chỉ báo cáo, chưa sửa | Báo 7 điểm, không có điểm nào làm sai yêu cầu | Phá thử code để xem test có bắt được không | **Sửa 2:** thiếu test khởi động lại sau khi nâng cấp dữ liệu, thiếu test làm tròn. **Cập nhật 1:** tài liệu lệch với code. **Không sửa 4, ghi vào nợ kỹ thuật:** sập khi mở `/assets`, sập khi `phone` là mảng, lệch 1 đồng ở 3 số lẻ, ô số kg không chặn sớm. Cả 4 có từ bản gốc, ngoài việc được giao | `test: cover restart...` |
| 8 | Phần "Bàn giao": hoàn thành tài liệu, sửa README | Viết handover, nhật ký, README mới | Chạy lại các lệnh trong README từ một bản clone mới | Nhận | `docs: complete handover...` |
