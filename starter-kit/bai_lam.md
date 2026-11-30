# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 03
- **Họ tên:** Đỗ Trí Công
- **Lớp:** CNTT2
- **Link repository:** https://github.com/DoTriCong/K24-CNTT2_Frontend_DanhGiaNangLuc.
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):**

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – đề quy định mức AI-0. **Lưu ý trung thực:** phần mã Mục 4.2 trong bài này do trợ lý AI (Claude) viết theo yêu cầu của em, nên KHÔNG phải mức AI-0; việc dùng AI được ghi ở bảng 4.3.5 (dòng 2).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin.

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
1. Chạy API chậm: npm run api:cham. Chạy giao diện: npm run dev, mở /products
   (trang danh sách đang dùng hook trong src/ai/useProductSearch_ai.js).
   (Cách làm: đổi tạm dòng import trong src/pages/Products.jsx sang ../ai/useProductSearch_ai.js, xong đổi lại.)
2. Gõ "dien" vào ô search-input, đợi khoảng 0,4 giây (đủ để request q=dien được gửi đi;
   server mock trả request này sau 2,5 giây).
3. Ngay sau đó xoá ô, gõ "laptop", đợi 0,5 giây: danh sách hiện các sản phẩm Laptop (server trả sau 0,1 giây).
4. Đứng yên chờ thêm khoảng 2 giây.
```

Kết quả hiển thị:

```text
Sau bước 4 danh sách tự đổi thành các sản phẩm "Điện thoại ..." (Điện thoại Orbit Max Pro,
Điện thoại Orbit S Pro, ...), trong khi ô tìm kiếm và URL vẫn là q=laptop và không còn chữ "Đang tải".
```

Kết quả đúng:

```text
Chỉ hiển thị các sản phẩm khớp "laptop" (Laptop Study 11 Pro, Laptop Work 13 Pro, ...).
Kết quả của từ khoá cũ "dien" phải bị bỏ đi.
```

#### b) Vì sao hook hiển thị sai

Hook gửi request cho mỗi lần tham số đổi nhưng không huỷ request cũ và không kiểm tra request nào
còn "hợp lệ" trước khi gọi setData. Request "dien" gửi trước nhưng server trả chậm (2,5 s), request "laptop" gửi
sau nhưng về trước (0,1 s); khi request "dien" về muộn nó vẫn gọi setData và ghi đè kết quả của "laptop"
(race condition, thứ tự về không theo thứ tự gửi). Ngoài ra `finally { setLoading(false) }` của request nào về
trước cũng tắt loading dù vẫn còn request khác đang chạy.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

Hook sửa trong `src/hooks/useProductSearch.js`:

- Mỗi lần tham số đổi, hàm cleanup của `useEffect` gọi `controller.abort()` nên request cũ bị huỷ
  (truyền `signal` cho axios).
- Request đã bị huỷ không bao giờ được ghi vào state (`controller.signal.aborted` và bỏ qua lỗi `ERR_CANCELED`).
- Kết quả lưu kèm `key` của tham số sinh ra nó; `data` và `loading` được suy ra bằng cách so `key` với tham số hiện tại,
  nên không có lúc nào hiển thị dữ liệu của từ khoá cũ.
- Trả thêm `reload()` để nút "Thử lại" gọi lại API.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI                                                                                                               | Đoạn mã hoặc ý AI đưa ra (file)                                                                                                                                                                                                           | Quyết định (giữ/sửa/loại bỏ)                                                | Lý do                                                                                                          | Bằng chứng kiểm chứng (chạy thử gì, kết quả)                                                                                                                                                                                                                                                                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | "Đọc src/ai/useProductSearch_ai.js, tìm lỗi khi mạng chậm và viết hook đã sửa có AbortController, danh sách luôn khớp từ khoá mới nhất" | `src/hooks/useProductSearch.js`: abort trong cleanup của useEffect, bỏ qua request đã huỷ, lưu kết quả kèm key tham số, thêm `reload()`                                                                                                   | Giữ ý tưởng, sửa tên biến/chú thích cho hiểu (em điền lại cho đúng thực tế) | Sửa đúng nguyên nhân (không huỷ request cũ + ghi đè state), không đổi chữ ký hook để thay thế trực tiếp bản AI | Chạy `api:cham` + vitest: gõ q=dien rồi q=laptop. Hook AI sau 3,6 s hiện "Điện thoại..." (sai), hook sửa chỉ hiện "Laptop...", log server ghi request dien là "đã huỷ". Lỗi 500 hiện error, gọi `reload()` thì tải lại được                                                                                                                             |
| 2   | "Làm Mục 4.2: danh sách từ API (loading/lỗi/rỗng), form thêm/sửa có kiểm tra dữ liệu, chặn gửi trùng, hộp xác nhận xoá, toast"          | `src/pages/Products.jsx`, `src/pages/ProductFormPage.jsx`, `src/components/ProductForm.jsx`, `ConfirmDialog.jsx`, `src/utils/validateProduct.js`, `src/context/ToastContext.jsx` (thêm phần hiển thị toast), `src/hooks/useCategories.js` | Giữ (em ghi lại nếu có sửa)                                                 | Đáp ứng đúng đề; ghi rõ đây là mã AI viết, không phải AI-0                                                     | Chạy `api` thật + vitest tích hợp: tải 12 sản phẩm; lỗi 500 hiện message + "Thử lại"; dữ liệu rỗng; form sai thì có field-error-\* và 0 request POST; bấm lưu 3 lần chỉ 1 POST; 409 hiện ở field-error-sku và giữ dữ liệu; sửa điền sẵn rồi PUT; sửa id 9999 hiện "Không tìm thấy sản phẩm"; huỷ xoá không gọi DELETE, đồng ý thì dòng biến mất + toast |
| 3   | "Làm Mục 4.3.1–4.3.3: tìm kiếm debounce 300 ms, lọc danh mục/trạng thái, phân trang 12/trang, đồng bộ URL"                              | `src/pages/Products.jsx` (useSearchParams là nguồn sự thật, debounce, reset page=1, kẹp page vượt phạm vi)                                                                                                                                | Giữ (em ghi lại nếu có sửa)                                                 | URL làm nguồn sự thật nên Back/Forward và mở thẳng link luôn đúng                                              | Vitest tích hợp: gõ d-di-die-dien chỉ 1 request q=dien; đổi lọc về trang 1; mở `/products?q=laptop&category=laptop&status=active&page=2` đúng ô tìm kiếm + lọc; Back/Forward khôi phục đúng ô và danh sách; page=999 → trang cuối, page=-3 → 1; "1 / 10", prev khoá ở trang 1, next khoá ở trang cuối                                                   |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: được cắt (trim), coi như rỗng, không gọi lại API.
- `page=-3`, `page=abc`, `page=2.5`: coi là trang 1.
- `page=999` (quá trang cuối): URL tự chuyển về trang cuối (`replace`, không làm hỏng Back).
- `status` lạ trên URL: coi là "Tất cả". `category` không có trong API: coi là "Tất cả" (sau khi danh mục tải xong).
- Xoá sản phẩm cuối cùng của trang cuối: tự lùi về trang trước; xoá hết thì hiện empty-state.
- SKU không tự bỏ khoảng trắng (đề yêu cầu đúng dạng ABCD-123); tên thì trim trước khi kiểm tra.
- Sửa/xoá một sản phẩm đã bị xoá nơi khác: hiện "Không tìm thấy sản phẩm" / toast lỗi.
