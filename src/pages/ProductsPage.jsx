import { Link } from 'react-router-dom';
import ProductTable from '../components/ProductTable';
import sampleProducts from '../data/sample.js';

export default function ProductsPage() {
  return (
    <section className="card">
      <div className="card-head">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" data-testid="add-button" className="btn">
          Thêm sản phẩm
        </Link>
      </div>

      <ProductTable products={sampleProducts} />
    </section>
  );
}
