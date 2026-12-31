# Quản lý tiệm giặt

Phần mềm ghi phiếu cho tiệm Giặt Là Cô Ba.

## Chạy

Cần Node.js 22.13 trở lên.

    npm install
    npm run build
    npm start

Mở http://localhost:4310

Biến môi trường (không bắt buộc): `PORT` đổi cổng, `DB_PATH` đổi nơi lưu tệp dữ liệu.

Chạy test: `npm test`

## Chức năng

- Nhập phiếu: tên khách, số điện thoại, loại dịch vụ, số kg, giặt gấp
- Giá mỗi kg: giặt 15.000, giặt sấy 20.000, giặt ủi 30.000. Đổi giá trong `pricing.js`, rồi `npm run build` và chạy lại
- Giảm 10% cho phiếu từ 5 kg
- Giặt gấp: cộng 30% sau khi giảm giá, hẹn trả trong ngày. Phiếu thường hẹn trả sau 2 ngày
- Trạng thái: mới nhận -> đang giặt -> chờ trả -> đã trả. Phiếu mới nhận có thể huỷ
- Tìm theo tên hoặc số điện thoại, lọc theo trạng thái
- Xem số phiếu đã trả và tiền thu trong ngày

## Dữ liệu

Lưu trong tệp `shop.db` (SQLite), tự tạo ở lần chạy đầu cùng 4 phiếu mẫu. Tắt máy chủ rồi chép tệp này ra chỗ khác để sao lưu, nhất là trước khi cập nhật bản mới. Xoá tệp là mất hết phiếu.

## Tài liệu

- [Bàn giao](docs/handover.md): sơ đồ, lỗi đã sửa, rủi ro còn lại
- [Nhật ký giao việc](docs/delegation-log.md)

## Việc còn lại

- [ ] In phiếu
