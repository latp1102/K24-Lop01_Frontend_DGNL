import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';
import useDebounce from '../hooks/useDebounce';
import useProductSearch from '../hooks/useProductSearch';

const LIMIT = 8;

export default function ProductsPage() {
  const showToast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const q = (searchParams.get('q') ?? '').trim();
  const category = searchParams.get('category') ?? '';
  const status = searchParams.get('status') ?? '';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const [keyword, setKeyword] = useState(q);
  const debouncedKeyword = useDebounce(keyword, 500);
  const [categories, setCategories] = useState([]);
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setKeyword(q);
  }, [q]);

  useEffect(() => {
    if (debouncedKeyword !== keyword) return;
    const trimmed = debouncedKeyword.trim();
    if (trimmed === q) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      next.set('page', '1');
      return next;
    });
  }, [debouncedKeyword, keyword, q, setSearchParams]);

  const { data: products, total, loading, error } = useProductSearch({
    q,
    category,
    status,
    page,
    limit: LIMIT,
    reloadKey,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const currentPage = Math.min(page, totalPages);

  useEffect(() => {
    if (!loading && !error && page > totalPages) {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('page', String(totalPages));
          return next;
        },
        { replace: true },
      );
    }
  }, [loading, error, page, totalPages, setSearchParams]);

  function setParam(name, value) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(name, value);
      else next.delete(name);
      next.set('page', '1');
      return next;
    });
  }

  function goToPage(nextPage) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', String(nextPage));
      return next;
    });
  }

  async function handleConfirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${target.id}`);
      showToast('Đã xóa sản phẩm');
      setTarget(null);
      setReloadKey((key) => key + 1);
    } catch (err) {
      showToast(err.response?.data?.message ?? 'Xóa sản phẩm thất bại.');
      setTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" data-testid="add-button" className="btn">
          Thêm sản phẩm
        </Link>
      </div>

      <div className="toolbar">
        <input
          type="search"
          data-testid="search-input"
          className="input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
        <select
          data-testid="category-filter"
          className="input"
          value={category}
          onChange={(event) => setParam('category', event.target.value)}
        >
          <option value="">Tất cả</option>
          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          className="input"
          value={status}
          onChange={(event) => setParam('status', event.target.value)}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {loading ? (
        <p data-testid="loading" className="state">
          Đang tải...
        </p>
      ) : error ? (
        <div data-testid="error-message" className="state error">
          <p>{error}</p>
          <button
            data-testid="retry-button"
            className="btn"
            onClick={() => setReloadKey((key) => key + 1)}
          >
            Thử lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <p data-testid="empty-state" className="state">
          Không có sản phẩm nào.
        </p>
      ) : (
        <ProductTable products={products} onDelete={setTarget} />
      )}

      <div data-testid="pagination" className="pagination">
        <button
          data-testid="page-prev"
          className="btn btn-ghost"
          disabled={currentPage <= 1}
          onClick={() => goToPage(currentPage - 1)}
        >
          Trước
        </button>
        <span data-testid="page-current">
          {currentPage} / {totalPages}
        </span>
        <button
          data-testid="page-next"
          className="btn btn-ghost"
          disabled={currentPage >= totalPages}
          onClick={() => goToPage(currentPage + 1)}
        >
          Sau
        </button>
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        message={target ? `Bạn chắc chắn muốn xóa "${target.name}"?` : ''}
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setTarget(null)}
      />
    </section>
  );
}
