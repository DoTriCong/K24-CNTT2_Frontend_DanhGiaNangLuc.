import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import useCategories from '../hooks/useCategories.js';
import { useToast } from '../context/ToastContext.jsx';

// Trang dùng chung: /products/new (thêm) và /products/:id/edit (sửa).
export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addToast } = useToast();
  const cats = useCategories();

  const [state, setState] = useState({ status: isEdit ? 'loading' : 'ready', product: null, error: '' });
  const [lanTai, setLanTai] = useState(0);

  useEffect(() => {
    if (!isEdit) return undefined;
    const controller = new AbortController();
    setState({ status: 'loading', product: null, error: '' });
    api
      .get(`/products/${id}`, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) setState({ status: 'ready', product: res.data, error: '' });
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.code === 'ERR_CANCELED') return;
        if (err.response?.status === 404) setState({ status: 'notfound', product: null, error: '' });
        else setState({ status: 'error', product: null, error: err.response?.data?.message || err.message });
      });
    return () => controller.abort();
  }, [id, isEdit, lanTai]);

  const handleSubmit = async (payload) => {
    if (isEdit) await api.put(`/products/${id}`, payload);
    else await api.post('/products', payload);
    addToast(isEdit ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm', 'success');
    navigate('/products');
  };

  let body;
  if (state.status === 'notfound') {
    body = (
      <div className="state-box state-error" data-testid="error-message">
        <p>Không tìm thấy sản phẩm</p>
        <Link to="/products" className="btn btn-edit">Về danh sách</Link>
      </div>
    );
  } else if (state.status === 'error' || cats.error) {
    body = (
      <div className="state-box state-error" data-testid="error-message">
        <p>{state.error || cats.error}</p>
        <button type="button" className="btn btn-primary" data-testid="retry-button" onClick={() => (state.status === 'error' ? setLanTai((n) => n + 1) : cats.reload())}>
          Thử lại
        </button>
      </div>
    );
  } else if (state.status === 'loading' || cats.loading) {
    body = <div className="state-box" data-testid="loading" role="status">Đang tải...</div>;
  } else {
    const p = state.product;
    body = (
      <ProductForm
        key={id || 'new'}
        categories={cats.categories}
        initialValues={p ? { name: p.name, sku: p.sku, category: p.category, price: String(p.price), stock: String(p.stock), status: p.status } : undefined}
        onSubmit={handleSubmit}
      />
    );
  }

  return (
    <div className="page-form">
      <div className="page-header">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>
      {body}
    </div>
  );
}
