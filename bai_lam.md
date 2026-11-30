# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:**
- **Lớp:**
- **Link repository:** https://github.com/latp1102/K24-Lop01_Frontend_DGNL
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 6bfbb78
- **Phiên bản Node.js (gõ `node -v`):** v24.20.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy npm run api:cham và npm run dev, mở http://localhost:5173/products.
2. Tạm cho trang danh sách dùng hook src/ai/useProductSearch_ai.js.
3. Gõ nhanh "tieu" vào ô tìm kiếm rồi dừng lại để request bắt đầu (request này trễ 2,5 giây).
4. Trước khi request "tieu" trả về, xoá nhanh nội dung ô tìm kiếm.
5. Quan sát danh sách trong khoảng 3 giây.
```

Kết quả hiển thị:

```text
Sau khi xoá ô tìm kiếm, danh sách hiện tất cả sản phẩm (đúng), nhưng khoảng 2,5 giây sau tự đổi thành danh sách chỉ gồm các sản phẩm chứa "tieu" trong khi ô tìm kiếm đang trống; số trang/tổng cũng theo kết quả cũ.
```

Kết quả đúng:

```text
Ô tìm kiếm trống thì danh sách phải hiển thị tất cả sản phẩm; danh sách luôn khớp với từ khoá mới nhất, request "tieu" cũ không được ghi đè.
```

#### b) Vì sao hook hiển thị sai

Hook không huỷ request cũ và không bỏ qua response đến muộn: mỗi lần tham số đổi, hook gọi API rồi `setData` ngay khi response về. Với `api:cham`, request "tieu" chậm 2,5 giây về sau request mới nên ghi đè kết quả mới (race condition). Cần dùng AbortController và cờ đánh dấu request còn hiệu lực.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

Đã viết `src/hooks/useProductSearch.js`: mỗi khi `q/category/status/page/limit` đổi, hook huỷ request cũ bằng `AbortController`, bỏ qua response/lỗi của request đã bị huỷ và chỉ cập nhật dữ liệu của request còn hiệu lực. Trang `/products` dùng hook này.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook useProductSearch nhận q, category, status, page, limit; gọi GET /products và huỷ request cũ bằng AbortController. | Hook dùng AbortController, signal và cờ `active` (src/hooks/useProductSearch.js). | Sửa | AI chỉ dùng `err.message` và không bỏ qua lỗi khi request bị huỷ; tôi đổi sang `err.response?.data?.message` và bỏ qua `ERR_CANCELED` để không hiện lỗi sai. | Chạy `npm run api:cham`, gõ "tieu" rồi xoá nhanh: danh sách vẫn đúng (tất cả sản phẩm), tab Network thấy request "tieu" bị cancelled, không hiện lỗi. |
| 2 | Viết hook debounce 500 ms cho ô tìm kiếm. | Hook dùng setTimeout + clearTimeout (src/hooks/useDebounce.js). | Giữ | Đúng yêu cầu chỉ gọi API sau khi ngừng gõ 500 ms; cleanup xoá timer khi giá trị thay đổi. | Gõ liền "tieu" trên `/products`: chỉ có một request `GET /api/products?q=tieu` sau 500 ms, các phím trước đó không phát sinh request. |
| 3 | Gợi ý cách đưa từ khoá/bộ lọc/trang lên URL và đồng bộ khi Back/Forward. | AI gợi ý đưa cả object `params` vào mảng phụ thuộc của useEffect. | Loại bỏ | Đưa object vào deps làm effect chạy lại mỗi render, gây gọi API liên tục. Tôi thay bằng các giá trị nguyên thuỷ `q, category, status, page, limit`. | Chạy dev và gõ từ khoá: không còn vòng lặp request; Network chỉ gọi khi từ khoá/bộ lọc/trang thực sự đổi. |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: cắt khoảng trắng; nếu rỗng thì xoá tham số `q`, coi như không lọc.
- `page=-3`, `page=0` hoặc page không phải số nguyên: coi là trang 1.
- `page=999` vượt tổng số trang: sau khi tải xong tự chuyển về trang cuối bằng `setSearchParams(..., { replace: true })`; nếu danh sách rỗng thì về trang 1.
- Đổi từ khoá hoặc bộ lọc luôn đặt `page=1`.
