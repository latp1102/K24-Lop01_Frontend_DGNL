import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient';
import { useToast } from '../context/ToastContext';

const EMPTY_FORM = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' };
const SKU_RE = /^[A-Z]{2}-\d{5}$/;

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 3 || name.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }
  if (!SKU_RE.test(values.sku)) {
    errors.sku = 'SKU có dạng AB-12345';
  }
  if (!values.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }
  const price = Number(values.price);
  if (values.price === '' || !(price > 0)) {
    errors.price = 'Giá phải lớn hơn 0';
  }
  const stock = Number(values.stock);
  if (values.stock === '' || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Tồn kho là số nguyên không âm';
  }
  return errors;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const showToast = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pageError, setPageError] = useState('');
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.get('/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setPageError(err.response?.data?.message ?? 'Không tải được danh mục.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEdit) return undefined;
    let cancelled = false;
    setLoading(true);
    api.get(`/products/${id}`)
      .then((res) => {
        if (cancelled) return;
        const p = res.data;
        setForm({
          name: p.name,
          sku: p.sku,
          category: p.category,
          price: String(p.price),
          stock: String(p.stock),
          status: p.status,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) setNotFound(true);
        else setPageError(err.response?.data?.message ?? 'Có lỗi xảy ra.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    setPageError('');
    const payload = {
      name: form.name.trim(),
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock),
      status: form.status,
    };

    try {
      if (isEdit) await api.put(`/products/${id}`, payload);
      else await api.post('/products', payload);
      showToast(isEdit ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm');
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;
      if (status === 404) setNotFound(true);
      else if (data?.field) setErrors({ [data.field]: data.message });
      else setPageError(data?.message ?? 'Có lỗi xảy ra, vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  }

  if (notFound) {
    return (
      <section className="card">
        <p className="state error">Không tìm thấy sản phẩm</p>
        <Link to="/products" className="btn">Về danh sách</Link>
      </section>
    );
  }

  return (
    <section className="card">
      <div className="card-head">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link to="/products" className="btn btn-ghost">Quay lại</Link>
      </div>

      {loading ? (
        <p data-testid="loading" className="state">Đang tải</p>
      ) : (
        <form data-testid="product-form" className="product-form" onSubmit={handleSubmit} noValidate>
          {pageError && <p className="field-error">{pageError}</p>}

          <div className="field">
            <label htmlFor="name">Tên sản phẩm</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} />
            {errors.name && <p className="field-error" data-testid="field-error-name">{errors.name}</p>}
          </div>

          <div className="field">
            <label htmlFor="sku">SKU</label>
            <input id="sku" name="sku" value={form.sku} onChange={handleChange} placeholder="AB-12345" />
            {errors.sku && <p className="field-error" data-testid="field-error-sku">{errors.sku}</p>}
          </div>

          <div className="field">
            <label htmlFor="category">Danh mục</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              <option value="">-- Chọn danh mục --</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {errors.category && <p className="field-error" data-testid="field-error-category">{errors.category}</p>}
          </div>

          <div className="field">
            <label htmlFor="price">Giá</label>
            <input id="price" name="price" type="number" min="0" value={form.price} onChange={handleChange} />
            {errors.price && <p className="field-error" data-testid="field-error-price">{errors.price}</p>}
          </div>

          <div className="field">
            <label htmlFor="stock">Tồn kho</label>
            <input id="stock" name="stock" type="number" min="0" step="1" value={form.stock} onChange={handleChange} />
            {errors.stock && <p className="field-error" data-testid="field-error-stock">{errors.stock}</p>}
          </div>

          <div className="field">
            <label htmlFor="status">Trạng thái</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="active">Đang bán</option>
              <option value="inactive">Ngừng bán</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="submit" data-testid="submit-button" className="btn" disabled={saving}>
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
            <Link to="/products" className="btn btn-ghost">Huỷ</Link>
          </div>
        </form>
      )}
    </section>
  );
}
