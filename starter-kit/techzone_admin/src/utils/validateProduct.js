// Kiểm tra dữ liệu form sản phẩm (Mục 4.2.2). Trả về object { tenTruong: 'thông báo lỗi' }; rỗng nghĩa là hợp lệ.
export const SKU_RE = /^[A-Z]{4}-\d{3}$/;

export function validateProduct(values) {
  const errors = {};

  const name = (values.name ?? '').trim();
  if (!name) errors.name = 'Vui lòng nhập tên sản phẩm';
  else if (name.length < 3) errors.name = 'Tên sản phẩm phải có ít nhất 3 ký tự';
  else if (name.length > 100) errors.name = 'Tên sản phẩm không được quá 100 ký tự';

  const sku = values.sku ?? '';
  if (!sku) errors.sku = 'Vui lòng nhập SKU';
  else if (!SKU_RE.test(sku)) errors.sku = 'SKU phải đúng dạng ABCD-123 (4 chữ in hoa, dấu gạch ngang, 3 chữ số)';

  if (!values.category) errors.category = 'Vui lòng chọn danh mục';

  const price = (values.price ?? '').toString().trim();
  if (!price) errors.price = 'Vui lòng nhập giá';
  else if (!Number.isFinite(Number(price)) || Number(price) <= 0) errors.price = 'Giá phải là số lớn hơn 0';

  const stock = (values.stock ?? '').toString().trim();
  if (!stock) errors.stock = 'Vui lòng nhập tồn kho';
  else if (!/^\d+$/.test(stock)) errors.stock = 'Tồn kho phải là số nguyên không âm';

  return errors;
}
