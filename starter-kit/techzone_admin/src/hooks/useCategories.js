// Tải danh mục từ GET /api/categories (dùng cho ô lọc và ô chọn trong form).
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useCategories() {
  const [state, setState] = useState({ categories: [], loading: true, error: null });
  const [lanTai, setLanTai] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    api
      .get('/categories', { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setState({ categories: res.data, loading: false, error: null });
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED') return;
        setState({
          categories: [],
          loading: false,
          error: err.response?.data?.message || err.message || 'Không tải được danh mục',
        });
      });
    return () => controller.abort();
  }, [lanTai]);

  const reload = useCallback(() => setLanTai((n) => n + 1), []);
  return { ...state, reload };
}
