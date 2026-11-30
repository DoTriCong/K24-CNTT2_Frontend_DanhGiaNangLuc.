import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { validateProduct } from '../utils/validateProduct.js';

const FIELDS = ['name', 'sku', 'category', 'price', 'stock', 'status'];
const EMPTY = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' };

function Field({ name, label, error, children }) {
  return (
    <div className="form-group">
      <label htmlFor={`field-${name}`}>{label}</label>
      {children}
      {error && (
        <p className="field-error" id={`error-${name}`} data-testid={`field-error-${name}`} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

// Form dùng chung cho thêm (4.2.2) và sửa (4.2.4).
// onSubmit(payload) là hàm async; nếu API lỗi thì ném lại lỗi của axios để form hiển thị.
export default function ProductForm({ initialValues, categories, onSubmit, submitLabel = 'Lưu' }) {
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false); // chặn bấm nhiều lần trong cùng một tick, chỉ gửi 1 request

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((er) => (er[name] ? { ...er, [name]: undefined } : er));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const found = validateProduct(values);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setFormError('');
      const first = FIELDS.find((f) => found[f]);
      document.getElementById(`field-${first}`)?.focus();
      return; // không gọi API
    }

    submittingRef.current = true;
    setSubmitting(true);
    setFormError('');
    try {
      await onSubmit({
        name: values.name.trim(),
        sku: values.sku,
        category: values.category,
        price: Number(values.price),
        stock: Number(values.stock),
        status: values.status,
      });
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      const message = data?.message || err.message || 'Có lỗi xảy ra, vui lòng thử lại';
      if (status === 409) {
        setErrors({ [FIELDS.includes(data?.field) ? data.field : 'sku']: message });
      } else if (status === 400 && FIELDS.includes(data?.field)) {
        setErrors({ [data.field]: message });
      } else if (status === 404) {
        setFormError('Không tìm thấy sản phẩm');
      } else {
        setFormError(message);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const describe = (name) => (errors[name] ? { 'aria-invalid': true, 'aria-describedby': `error-${name}` } : {});

  return (
    <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
      <Field name="name" label="Tên sản phẩm" error={errors.name}>
        <input id="field-name" name="name" type="text" value={values.name} onChange={change} data-testid="input-name" {...describe('name')} />
      </Field>
      <Field name="sku" label="SKU" error={errors.sku}>
        <input id="field-sku" name="sku" type="text" placeholder="ABCD-123" value={values.sku} onChange={change} data-testid="input-sku" {...describe('sku')} />
      </Field>
      <Field name="category" label="Danh mục" error={errors.category}>
        <select id="field-category" name="category" value={values.category} onChange={change} data-testid="input-category" {...describe('category')}>
          <option value="">-- Chọn danh mục --</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>
      <div className="form-row">
        <Field name="price" label="Giá (VND)" error={errors.price}>
          <input id="field-price" name="price" type="text" inputMode="decimal" value={values.price} onChange={change} data-testid="input-price" {...describe('price')} />
        </Field>
        <Field name="stock" label="Tồn kho" error={errors.stock}>
          <input id="field-stock" name="stock" type="text" inputMode="numeric" value={values.stock} onChange={change} data-testid="input-stock" {...describe('stock')} />
        </Field>
      </div>
      <Field name="status" label="Trạng thái" error={errors.status}>
        <select id="field-status" name="status" value={values.status} onChange={change} data-testid="input-status">
          <option value="active">Đang kinh doanh</option>
          <option value="inactive">Ngừng kinh doanh</option>
        </select>
      </Field>

      {formError && <p className="form-error" data-testid="form-error" role="alert">{formError}</p>}

      <div className="form-actions">
        <Link to="/products" className="btn btn-edit" data-testid="cancel-button">Huỷ</Link>
        <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={submitting}>
          {submitting ? 'Đang lưu...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
