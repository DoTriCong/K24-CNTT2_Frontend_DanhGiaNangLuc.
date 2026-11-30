import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import useCategories from '../hooks/useCategories.js';
import { useToast } from '../context/ToastContext.jsx';

const LIMIT = 12;
const DEBOUNCE_MS = 300;
const STATUSES = ['active', 'inactive'];

export default function Products() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();

  // ---- Trạng thái lấy từ URL (nguồn sự thật duy nhất) – Mục 4.3.3 ----
  const urlQ = (searchParams.get('q') || '').trim();
  const rawCategory = searchParams.get('category') || '';
  // danh mục không tồn tại trên URL thì coi như "Tất cả" (sau khi danh mục đã tải)
  const category = categories.length > 0 && !categories.some((c) => c.id === rawCategory) ? '' : rawCategory;
  const rawStatus = searchParams.get('status') || '';
  const status = STATUSES.includes(rawStatus) ? rawStatus : '';
  const pageNum = Number(searchParams.get('page'));
  const page = Number.isInteger(pageNum) && pageNum >= 1 ? pageNum : 1; // page=-3, abc, 2.5 -> 1

  const updateParams = (changes, { resetPage = true, replace = false } = {}) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(changes).forEach(([k, v]) => {
          if (v === '' || v == null) next.delete(k);
          else next.set(k, String(v));
        });
        if (resetPage) next.delete('page'); // đổi từ khoá/bộ lọc thì về trang 1
        return next;
      },
      { replace },
    );
  };

  // ---- Ô tìm kiếm: debounce 300 ms (Mục 4.3.1) ----
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const committedQ = useRef(urlQ); // từ khoá đã đẩy lên URL

  useEffect(() => {
    const value = searchText.trim();
    if (value === committedQ.current) return undefined;
    const timer = setTimeout(() => {
      committedQ.current = value;
      updateParams({ q: value });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // URL đổi từ bên ngoài (Back/Forward, mở link) thì cập nhật ô tìm kiếm
  useEffect(() => {
    if (urlQ !== committedQ.current) {
      committedQ.current = urlQ;
      setSearchText(urlQ);
    }
  }, [urlQ]);

  // ---- Tải danh sách (hook đã sửa, Mục 4.3.4c) ----
  const { data, total, loading, error, reload } = useProductSearch({ q: urlQ, category, status, page, limit: LIMIT });

  const totalPages = total === null ? 1 : Math.max(1, Math.ceil(total / LIMIT));
  const displayPage = Math.min(page, totalPages);
  // page=999 (vượt trang cuối): đưa URL về trang cuối
  const outOfRange = !loading && !error && total !== null && page > totalPages;
  useEffect(() => {
    if (outOfRange) updateParams({ page: totalPages > 1 ? totalPages : '' }, { resetPage: false, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outOfRange, totalPages]);

  const goPage = (p) => updateParams({ page: p > 1 ? p : '' }, { resetPage: false });

  // ---- Xoá (Mục 4.2.5) ----
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);

  const confirmDelete = async () => {
    if (!toDelete || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      await api.delete(`/products/${toDelete.id}`);
      addToast('Đã xoá sản phẩm', 'success');
      reload();
    } catch (err) {
      addToast(err.response?.data?.message || err.message || 'Không xoá được sản phẩm', 'error');
      if (err.response?.status === 404) reload();
    } finally {
      deletingRef.current = false;
      setDeleting(false);
      setToDelete(null);
    }
  };

  const showLoading = loading || outOfRange;
  const coLoc = Boolean(urlQ || category || status);

  return (
    <div className="page-products">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button type="button" className="btn btn-primary add-button" data-testid="add-button" onClick={() => navigate('/products/new')}>
          Thêm sản phẩm
        </button>
      </div>

      <div className="filters">
        <input
          type="search"
          className="filter-input"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU"
          aria-label="Tìm theo tên hoặc SKU"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select className="filter-select" data-testid="category-filter" aria-label="Lọc theo danh mục" value={category} onChange={(e) => updateParams({ category: e.target.value })}>
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select className="filter-select" data-testid="status-filter" aria-label="Lọc theo trạng thái" value={status} onChange={(e) => updateParams({ status: e.target.value })}>
          <option value="">Tất cả</option>
          <option value="active">Đang kinh doanh</option>
          <option value="inactive">Ngừng kinh doanh</option>
        </select>
      </div>

      {showLoading && <div className="state-box" data-testid="loading" role="status">Đang tải...</div>}

      {!showLoading && error && (
        <div className="state-box state-error" data-testid="error-message" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" data-testid="retry-button" onClick={reload}>Thử lại</button>
        </div>
      )}

      {!showLoading && !error && data.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          {coLoc ? 'Không có sản phẩm nào khớp với từ khoá hoặc bộ lọc.' : 'Chưa có sản phẩm nào.'}
        </div>
      )}

      {!showLoading && !error && data.length > 0 && (
        <ProductTable products={data} categories={categories} onEdit={(p) => navigate(`/products/${p.id}/edit`)} onDelete={setToDelete} />
      )}

      {total !== null && !error && (
        <div className="pagination">
          <button type="button" className="btn btn-edit" data-testid="page-prev" disabled={displayPage <= 1} onClick={() => goPage(displayPage - 1)}>
            Trước
          </button>
          <span className="page-current" data-testid="page-current">{displayPage} / {totalPages}</span>
          <button type="button" className="btn btn-edit" data-testid="page-next" disabled={displayPage >= totalPages} onClick={() => goPage(displayPage + 1)}>
            Sau
          </button>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog
          message={`Bạn có chắc muốn xoá "${toDelete.name}"?`}
          busy={deleting}
          onYes={confirmDelete}
          onNo={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
