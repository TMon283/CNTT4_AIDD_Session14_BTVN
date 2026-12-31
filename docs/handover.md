# Tài liệu bàn giao: Giặt Là Cô Ba

Người bàn giao: Hoàng Thái Minh    Ngày: 31/12/2026

> Chỗ ghi **[Minh điền]** là phần phải do người nhận tự kiểm hoặc tự viết, agent không điền thay.

## App làm gì

Web một trang để nhân viên quầy ghi phiếu giặt: nhập khách, dịch vụ, số kg, xem tạm tính, lưu phiếu, tìm và lọc phiếu, chuyển trạng thái, huỷ phiếu mới nhận, xem số phiếu đã trả và tiền thu trong ngày.

| Tệp | Vai trò |
|---|---|
| `server.js` | Máy chủ Node: API, tính tiền, đọc ghi SQLite, phục vụ giao diện trong `dist/` |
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
- Sửa `server.js` xong phải tắt máy chủ cũ rồi chạy lại. Sửa `src/` xong phải `npm run build` lại.

## Sơ đồ

Các phần của app:

```mermaid
flowchart LR
  U[Nhân viên quầy] --> UI["Giao diện React<br/>src/App.jsx"]
  UI -->|"GET /api/orders?q=&status="| S["Máy chủ Node<br/>server.js"]
  UI -->|POST /api/orders| S
  UI -->|"POST /api/orders/:id/status"| S
  UI -->|GET /api/report| S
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
  NV->>UI: Nhập dịch vụ, số kg
  UI->>UI: Tự tính tạm tính
  NV->>UI: Bấm Lưu phiếu
  UI->>S: POST /api/orders (không gửi số tạm tính)
  S->>S: Kiểm dữ liệu, calc() tính lại tiền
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

Ba điều agent giải thích mà tôi đã tự đối chiếu:

| Điều agent nói | Tôi kiểm bằng cách | Đúng hay sai |
|---|---|---|
| Chỉ phiếu "Mới nhận" mới huỷ được | Mở app, xem phiếu nào có nút Huỷ; chuyển một phiếu sang "Đang giặt" rồi xem nút còn không | [Minh điền] |
| Dữ liệu nằm trong `shop.db`, tắt mở lại máy chủ không mất phiếu | Lưu một phiếu, Ctrl+C, `npm start` lại, tải lại trang | [Minh điền] |
| "Hôm nay đã trả" tính theo ngày trả, không phải ngày nhận | Chuyển phiếu #2 (nhận 2 ngày trước) sang "Đã trả", xem dòng thu trên cùng có tăng 60.000 không | [Minh điền] |

## README cũ sai ở đâu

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
- Nguyên nhân (lời của tôi): **[Minh điền]**
- Đã sửa gì: `server.js` dòng 59, đổi `weight > 5` thành `weight >= 5`. Ảnh sau khi sửa: [lưu ra 90.000](evidence/bug7-after-2-saved.png).
- Test đỏ trước, xanh sau (`npm test`):

Trước khi sửa:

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

Chưa làm, đang chờ duyệt kế hoạch.

- Đã đổi gì:
- Dữ liệu cũ được giữ bằng cách nào, tôi đã thử ra sao:
- Cách quay lại bản trước:

## Rủi ro và nợ kỹ thuật (chưa làm)

- **Mở `/assets` làm sập máy chủ.** `server.js` dòng 125-131 đọc một thư mục như đọc tệp, Node báo `EISDIR` và tắt hẳn. Đã thử và sập thật, phải `npm start` lại.
- **Không có đăng nhập.** Ai vào được cổng 4310 đều xem được tên, số điện thoại khách và đổi trạng thái phiếu.
- **Công thức tiền viết ở hai nơi** (`server.js` và `src/App.jsx`). Đây là gốc của phiếu lỗi #7, sửa một nơi quên nơi kia thì lại lệch.
- **Phiếu mẫu ghi cứng trong `server.js`**, gồm cả phiếu 100.000 của chị Hạnh. Cơ sở dữ liệu trống là app tự thêm lại.
- **Không có sao lưu tự động** cho `shop.db`.
- Ô trạng thái không cho quay lại bước trước, bấm nhầm là phải sửa thẳng trong cơ sở dữ liệu.
