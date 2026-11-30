import sampleProducts from '../data/sample.js';
import ProductTable from '../components/ProductTable.jsx';

export default function Products() {
  return (
    <div className="page-products">
      <div className="page-header">
        <h1>Sản phẩm</h1>
        <button className="btn btn-primary add-button">Thêm sản phẩm</button>
      </div>
      <ProductTable products={sampleProducts} />
    </div>
  );
}
