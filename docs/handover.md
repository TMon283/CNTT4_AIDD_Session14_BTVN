# Tài liệu bàn giao: Giặt Là Cô Ba

Người bàn giao: Hoàng Thái Minh    Ngày: 31/12/2026

## App làm gì

Web một trang để nhân viên quầy ghi phiếu giặt: nhập khách, dịch vụ, số kg, xem tạm tính, lưu phiếu, tìm và lọc phiếu, chuyển trạng thái, huỷ phiếu mới nhận, đánh dấu giặt gấp, xem số phiếu đã trả và tiền thu trong ngày.

| Tệp | Vai trò |
|---|---|
| `server.js` | Máy chủ Node: API, đọc ghi SQLite, phục vụ giao diện trong `dist/` |
| `pricing.js` | Bảng giá và công thức tính tiền, máy chủ và giao diện dùng chung |
| `src/App.jsx` | Toàn bộ giao diện React |
| `shop.db` | Dữ liệu SQLite, tự tạo ở lần chạy đầu, không nằm trong git |
| `test/orders.test.js` | Test gọi API thật trên một tệp dữ liệu tạm |

## Cách chạy và kiểm

Cần Node.js 22.13 trở lên.

    npm install
    npm run build
    npm start        # mở http://localhost:4310
    npm test

- Biến môi trường: `PORT` (mặc định 4310), `DB_PATH` (mặc định `shop.db` cạnh `server.js`).
- Sửa `server.js` xong phải tắt máy chủ cũ rồi chạy lại. Sửa `src/` xong phải `npm run build` lại. Sửa `pricing.js` (đổi giá) thì phải làm cả hai.

## Sơ đồ

Các phần của app:

```mermaid
flowchart LR
  U[Nhân viên quầy] --> UI["Giao diện React<br/>src/App.jsx"]
  UI -->|"GET /api/orders?q=&status="| S["Máy chủ Node<br/>server.js"]
  UI -->|POST /api/orders| S
  UI -->|"POST /api/orders/:id/status"| S
  UI -->|GET /api/report| S
  P["Công thức tiền<br/>pricing.js"] -.dùng chung.-> UI
  P -.dùng chung.-> S
  S -->|đọc, ghi| DB[("SQLite<br/>shop.db, bảng orders")]
  S -->|"trả tệp tĩnh từ dist/"| UI
```

Lúc lưu một phiếu:

```mermaid
sequenceDiagram
  actor NV as Nhân viên
  participant UI as App.jsx
  participant S as server.js
  participant DB as shop.db
  NV->>UI: Nhập dịch vụ, số kg, giặt gấp
  UI->>UI: calculateTotal() ra tạm tính
  NV->>UI: Bấm Lưu phiếu
  UI->>S: POST /api/orders (không gửi số tạm tính)
  S->>S: Kiểm dữ liệu, calculateTotal() tính lại
  S->>DB: INSERT orders
  S-->>UI: 201, phiếu có total
  UI-->>NV: Hiện số tiền đã lưu
```

Vòng đời của một phiếu:

```mermaid
stateDiagram-v2
  state "Mới nhận (received)" as received
  state "Đang giặt (washing)" as washing
  state "Chờ trả (ready)" as ready
  state "Đã trả (delivered)" as delivered
  state "Đã huỷ (cancelled)" as cancelled
  [*] --> received
  received --> washing
  received --> cancelled
  washing --> ready
  ready --> delivered
  delivered --> [*]
  cancelled --> [*]
```

Ba điều agent giải thích đã được đối chiếu với app đang chạy:

| Điều agent nói | Cách kiểm và kết quả | Đúng hay sai |
|---|---|---|
| Chỉ phiếu "Mới nhận" mới huỷ được | Phiếu #4 (Mới nhận) có nút Huỷ, #1, #2, #3 không có. Chuyển #4 sang "Đang giặt" thì nút mất ([ảnh](evidence/check-1-cancel-only-when-received.png)) | Đúng |
| Dữ liệu nằm trong `shop.db`, tắt mở lại máy chủ không mất phiếu | Lưu 3 phiếu, tắt máy chủ, chạy lại: vẫn đủ 7 phiếu, giá không đổi | Đúng |
| "Hôm nay đã trả" tính theo ngày trả, không phải ngày nhận | Phiếu #2 nhận 29/12. Chuyển sang "Đã trả" ngày 31/12 thì dòng thu tăng từ 45.000 lên 105.000 ([ảnh](evidence/check-3-daily-revenue.png)) | Đúng |

## README cũ sai ở đâu

Số dòng tính theo bản gốc `e4b4927`. README nay đã sửa lại hết các chỗ này.

| README cũ | Thực tế | Bằng chứng |
|---|---|---|
| `npm run server` | Không có lệnh này, phải là `npm start` | `package.json`; chạy thử báo `Missing script: "server"` |
| Không nhắc `npm run build` | Thiếu bước này thì trang báo "Chưa có giao diện" | `server.js` dòng 124-127 |
| Mở cổng 3000 | Cổng 4310 | `server.js` dòng 9 |
| Giảm 10% từ 10 kg | Từ 5 kg | Bảng giá trong phiếu lỗi #7, `server.js` dòng 59, `src/App.jsx` dòng 28 |
| Đang nhận → đang giặt → đã trả | Thiếu "Chờ trả" và "Đã huỷ" | `server.js` dòng 98-100 |
| Xuất CSV cuối tháng | Đã bỏ, `/api/export` trả 404. Chỉ có tổng thu theo ngày | `server.js` dòng 107-117 |
| Lưu ở `data.json` | Lưu ở `shop.db` | `server.js` dòng 10 |
| Xoá tệp dữ liệu để xoá dữ liệu | Xoá `shop.db` rồi chạy lại thì app tự thêm 4 phiếu mẫu | `server.js` dòng 24-30 |

README cũng không nói cần Node 22.13 trở lên và không nhắc `PORT`, `DB_PATH`.

## Phiếu lỗi #7

- Cách tái hiện: chọn Giặt sấy, nhập 5 kg. Tạm tính 90.000 ([ảnh](evidence/bug7-before-1-preview.png)), bấm Lưu thì phiếu ghi 100.000 ([ảnh](evidence/bug7-before-2-saved.png)).
- Phạm vi: cả ba dịch vụ, chỉ khi đúng 5 kg. Phiếu 4,9 kg và 7 kg không sai.
- Nguyên nhân: luật giảm giá được viết hai lần, một ở giao diện để hiện tạm tính, một ở máy chủ để lưu. Giao diện viết "từ 5 kg trở lên" (`>= 5`), máy chủ viết "trên 5 kg" (`> 5`). Hai bên chỉ khác nhau đúng tại 5 kg, nên phiếu 4 kg hay 7 kg không ai thấy lạ. Số lưu vào phiếu là số của máy chủ, mà máy chủ mới là bên sai so với bảng giá ở quầy.
- Đã sửa gì: hàm tính tiền trong `server.js` (dòng 59 lúc đó), đổi `weight > 5` thành `weight >= 5`. Ảnh sau khi sửa: [lưu ra 90.000](evidence/bug7-after-2-saved.png).
- Test đỏ trước, xanh sau (`npm test`):

Trước khi sửa (commit `test: reproduce bug #7...`):

    ok 1 - 4.9 kg wash costs 73500
    not ok 2 - 5 kg wash costs 67500          75000 !== 67500
    not ok 3 - 5 kg wash_dry costs 90000      100000 !== 90000
    not ok 4 - 5 kg wash_iron costs 135000    150000 !== 135000
    ok 5 - 7 kg wash_dry costs 126000
    # pass 2
    # fail 3

Sau khi sửa:

    ok 1 - 4.9 kg wash costs 73500
    ok 2 - 5 kg wash costs 67500
    ok 3 - 5 kg wash_dry costs 90000
    ok 4 - 5 kg wash_iron costs 135000
    ok 5 - 7 kg wash_dry costs 126000
    # pass 5
    # fail 0

- Phiếu đã lưu sai trước đó: phiếu #4 của chị Hạnh vẫn ghi 100.000, bản sửa không đụng vào phiếu cũ. Giá đúng là 90.000, chênh 10.000. Sửa phiếu hay hoàn tiền là việc cô Ba quyết. Các phiếu đúng 5 kg khác cũng có thể bị, tìm bằng: `SELECT id, customer, service, total FROM orders WHERE weight = 5`.

## Yêu cầu đổi: giặt gấp

- Đã đổi gì:
  - Ô **Giặt gấp** lúc nhập phiếu, chữ **GẤP** trong danh sách ([ảnh nhập](evidence/express-1-preview.png), [ảnh danh sách](evidence/express-2-list.png)).
  - Phiếu gấp cộng 30% sau khi giảm giá, hẹn trả trong ngày. 3 kg giặt sấy gấp = 78.000, 5 kg = 117.000. Phiếu thường vẫn hẹn sau 2 ngày.
  - `POST /api/orders` nhận `express`, bỏ trống là `false`, giá trị không phải `true`/`false` trả lỗi 400. Phiếu trả về có `express`.
  - Công thức tiền gom về `pricing.js`, máy chủ và giao diện cùng gọi, nên tạm tính luôn bằng số lưu và không lặp lại kiểu lỗi #7.
- Test đỏ trước, xanh sau: trước khi làm, 6 test mới trượt và 5 test cũ qua. Làm xong cả 11 qua. Sau review thêm 1 test làm tròn, nay là 12 test qua.
- Dữ liệu cũ được giữ bằng cách nào, đã thử ra sao:
  - Lúc khởi động, nếu bảng `orders` chưa có cột `express` thì máy chủ thêm cột với giá trị 0. Không sửa, không xoá dòng nào.
  - Đã thử: tạo `shop.db` bằng bản gốc, chép ra bản dự phòng, chạy bản mới rồi so từng dòng. Đủ 4 phiếu, mọi cột cũ giống hệt, không phiếu nào thành gấp ([ảnh](evidence/express-0-old-orders-kept.png)).
  - **Khi cài ở tiệm:** tắt máy chủ, chép `shop.db` thành `shop.backup.db`, rồi mới chạy bản mới. Máy này không có `shop.db` thật của tiệm nên việc thử là trên dữ liệu mẫu.
- Cách quay lại bản trước: tắt máy chủ, `git checkout c298695`, `npm run build`, `npm start`. Giữ nguyên `shop.db` đã có cột mới, bản cũ vẫn đọc và ghi được (đã thử). Phiếu gấp giữ giá đã lưu nhưng bản cũ không hiện chữ GẤP. Chỉ chép lại `shop.backup.db` khi dữ liệu hỏng, vì sẽ mất các phiếu ghi sau lúc sao lưu.

## Rủi ro và nợ kỹ thuật (chưa làm)

- **Mở `/assets` làm sập máy chủ.** `server.js` đọc một thư mục như đọc tệp, Node báo `EISDIR` và tắt hẳn. Có từ bản gốc.
- **Gọi API với `phone` là mảng cũng làm sập máy chủ.** Chỉ xảy ra khi gọi API trực tiếp, giao diện không gửi kiểu này.
- **Không có đăng nhập.** Ai vào được cổng 4310 đều xem được tên, số điện thoại khách và đổi trạng thái phiếu.
- **Không có sao lưu tự động** cho `shop.db`.
- **Phiếu gấp nhận sát giờ đóng cửa** vẫn hẹn trả trong ngày, app không cảnh báo. Danh sách cũng không tự đưa phiếu gấp lên đầu. Cần hỏi cô Ba.
- **Phiếu mẫu ghi cứng trong `server.js`**, gồm cả phiếu 100.000 của chị Hạnh. Cơ sở dữ liệu trống là app tự thêm lại.
- Nhập quá 100 kg thì tạm tính vẫn hiện, bấm lưu mới báo lỗi.
- Số kg có 3 chữ số thập phân có thể lệch 1 đồng khi làm tròn (ví dụ 8,001 kg). Tạm tính và số lưu vẫn bằng nhau.
- Không quay lại được trạng thái trước, bấm nhầm phải sửa thẳng trong cơ sở dữ liệu.
