import { formatPrice, getCategoryName, getStatusText } from '../utils/format.js';

export default function ProductRow({ product, categories = [], onEdit, onDelete }) {
  return (
    <tr key={product.id} data-testid="product-row">
      <td data-label="Tên" className="cell-name">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{getCategoryName(product.category, categories)}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho" className={product.stock === 0 ? 'stock-out' : ''}>
        {product.stock === 0 ? 'Tạm hết' : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
          data-testid="product-status"
        >
          {getStatusText(product.status)}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-edit"
            data-testid="edit-button"
            onClick={() => onEdit?.(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn btn-delete"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
