import { Link } from 'react-router-dom';
import { formatPrice, STATUS_LABEL } from '../utils/format';
import { categoryNames } from '../data/sample';

export default function ProductRow({ product, onDelete }) {
  return (
    <tr data-testid="product-row" className="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryNames[product.category] ?? product.category}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="out-of-stock">Hết sách</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span data-testid="product-status" className={`badge badge-${product.status}`}>
          {STATUS_LABEL[product.status] ?? product.status}
        </span>
      </td>
      <td data-label="Thao tác" className="actions">
        <Link to={`/products/${product.id}/edit`} data-testid="edit-button" className="btn btn-sm">
          Sửa
        </Link>
        <button
          type="button"
          data-testid="delete-button"
          className="btn btn-sm btn-danger"
          onClick={() => onDelete?.(product)}
        >
          Xóa
        </button>
      </td>
    </tr>
  );
}
