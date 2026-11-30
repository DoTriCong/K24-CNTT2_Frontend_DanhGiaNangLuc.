import { categoryNames } from '../data/sample.js';

export function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(price);
}

export function getCategoryName(categoryId, categories = []) {

  if (categories.length > 0) {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : categoryId;
  }

  return categoryNames[categoryId] || categoryId;
}

export function getStatusText(status) {
  return status === 'active' ? 'Đang kinh doanh' : 'Ngừng kinh doanh';
}
