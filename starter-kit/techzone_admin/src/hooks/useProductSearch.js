// Mục 4.3.4c – hook đã sửa của src/ai/useProductSearch_ai.js.
//
// Lỗi của bản AI: nhiều request chạy chồng nhau nhưng không request nào bị huỷ,
// request nào về SAU cùng thì ghi đè state. Request cũ (chậm) về sau request mới (nhanh)
// sẽ ghi đè kết quả mới -> danh sách không khớp với từ khoá đang hiển thị.
//
// Cách sửa:
//  1. Mỗi lần tham số đổi, cleanup của effect gọi controller.abort() -> request cũ bị huỷ.
//  2. Request đã bị huỷ (hoặc đã quá hạn) không bao giờ được ghi vào state.
//  3. Kết quả lưu kèm "key" của tham số đã sinh ra nó; `loading` và `data` được suy ra
//     bằng cách so key với tham số hiện tại, nên không có khoảnh khắc nào hiển thị
//     dữ liệu của tham số cũ như thể nó là của tham số mới.
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

const laLoiHuy = (err) => err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError' || err?.name === 'AbortError';

export default function useProductSearch(params = {}) {
  const { q = '', category = '', status = '', page = 1, limit = 12 } = params;
  const [lanTai, setLanTai] = useState(0);
  const key = JSON.stringify([q, category, status, page, limit, lanTai]);

  const [ketQua, setKetQua] = useState({ key: null, data: [], total: null, error: null });

  useEffect(() => {
    const controller = new AbortController();
    const query = { page, limit };
    if (q) query.q = q;
    if (category) query.category = category;
    if (status) query.status = status;

    api
      .get('/products', { params: query, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setKetQua({ key, data: res.data.data, total: res.data.total, error: null });
      })
      .catch((err) => {
        if (controller.signal.aborted || laLoiHuy(err)) return;
        const message = err.response?.data?.message || err.message || 'Không tải được danh sách';
        setKetQua((truoc) => ({ key, data: [], total: truoc.total, error: message }));
      });

    return () => controller.abort();
  }, [key, q, category, status, page, limit]);

  const reload = useCallback(() => setLanTai((n) => n + 1), []);

  const san = ketQua.key === key; // kết quả đang giữ có đúng là của tham số hiện tại không
  return {
    data: san ? ketQua.data : [],
    total: ketQua.total, // giữ tổng của lần tải thành công gần nhất để thanh phân trang không nhảy
    loading: !san,
    error: san ? ketQua.error : null,
    reload,
  };
}
