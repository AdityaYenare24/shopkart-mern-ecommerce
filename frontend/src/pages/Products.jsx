import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Food', 'Other'];

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const keyword = searchParams.get('keyword') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || '';
  const page = Number(searchParams.get('page') || 1);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (category) params.set('category', category);
    if (sort) params.set('sort', sort);
    if (minPrice) params.set('minPrice', minPrice);
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('page', page);
    params.set('limit', 12);

    API.get(`/products?${params}`).then(r => {
      setProducts(r.data.products);
      setTotalPages(r.data.pages);
      setTotal(r.data.total);
    }).finally(() => setLoading(false));
  }, [keyword, category, sort, page, minPrice, maxPrice]);

  const update = (key, val) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set(key, val); else p.delete(key);
    p.delete('page');
    setSearchParams(p);
  };

  return (
    <div className="container" style={{ padding: '32px 24px' }}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Products</h1>
          <p style={{ color: '#9090b0', fontSize: '0.9rem' }}>{total} results found</p>
        </div>
        <select value={sort} onChange={e => update('sort', e.target.value)} style={{ width: 'auto', padding: '10px 16px' }}>
          <option value="">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>

      <div style={styles.layout}>
        {/* Filters sidebar */}
        <aside style={styles.sidebar}>
          <div style={styles.filterGroup}>
            <h3 style={styles.filterTitle}>Category</h3>
            {CATEGORIES.map(cat => (
              <button key={cat}
                onClick={() => update('category', cat === 'All' ? '' : cat)}
                style={{ ...styles.filterBtn, ...(category === (cat === 'All' ? '' : cat) ? styles.filterBtnActive : {}) }}>
                {cat}
              </button>
            ))}
          </div>
          <div style={styles.filterGroup}>
            <h3 style={styles.filterTitle}>Price Range</h3>
            <input placeholder="Min ₹" value={minPrice} onChange={e => update('minPrice', e.target.value)} style={{ marginBottom: '8px' }} />
            <input placeholder="Max ₹" value={maxPrice} onChange={e => update('maxPrice', e.target.value)} />
          </div>
          {(keyword || category || minPrice || maxPrice || sort) && (
            <button className="btn btn-outline" style={{ width: '100%', marginTop: '8px' }} onClick={() => setSearchParams({})}>
              Clear Filters
            </button>
          )}
        </aside>

        {/* Products */}
        <div style={{ flex: 1 }}>
          {loading ? <div className="spinner" /> : products.length === 0 ? (
            <div style={styles.empty}>
              <span style={{ fontSize: '3rem' }}>🔍</span>
              <p>No products found. Try different filters.</p>
            </div>
          ) : (
            <>
              <div style={styles.grid}>
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
              {totalPages > 1 && (
                <div style={styles.pagination}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                    <button key={p}
                      onClick={() => { const sp = new URLSearchParams(searchParams); sp.set('page', p); setSearchParams(sp); }}
                      style={{ ...styles.pageBtn, ...(page === p ? styles.pageBtnActive : {}) }}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px', gap: '16px', flexWrap: 'wrap' },
  title: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2rem', color: '#f0eeff', marginBottom: '4px' },
  layout: { display: 'grid', gridTemplateColumns: '220px 1fr', gap: '32px', alignItems: 'start' },
  sidebar: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '20px', position: 'sticky', top: '80px' },
  filterGroup: { marginBottom: '24px' },
  filterTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.9rem', color: '#f0eeff', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' },
  filterBtn: { display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', color: '#9090b0', background: 'transparent', borderRadius: '6px', fontSize: '0.9rem', marginBottom: '2px', transition: 'all 0.15s' },
  filterBtnActive: { background: 'rgba(255,107,53,0.15)', color: '#ff6b35', fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' },
  empty: { textAlign: 'center', padding: '80px 0', color: '#9090b0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' },
  pagination: { display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '40px' },
  pageBtn: { width: '40px', height: '40px', borderRadius: '8px', background: '#12121a', border: '1px solid #2a2a3d', color: '#9090b0', fontWeight: 600 },
  pageBtnActive: { background: '#ff6b35', borderColor: '#ff6b35', color: 'white' },
};
