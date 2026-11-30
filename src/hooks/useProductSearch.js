import { useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q, category, status, page, limit = 8, reloadKey = 0 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setLoading(true);
    setError(null);

    const params = { page, limit };
    if (q) params.q = q;
    if (category) params.category = category;
    if (status) params.status = status;

    api
      .get('/products', { params, signal: controller.signal })
      .then((res) => {
        if (!active) return;
        setData(res.data.data);
        setTotal(res.data.total);
      })
      .catch((err) => {
        if (!active || err.code === 'ERR_CANCELED') return;
        setError(err.response?.data?.message ?? 'Không tải được danh sách sản phẩm.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error };
}
