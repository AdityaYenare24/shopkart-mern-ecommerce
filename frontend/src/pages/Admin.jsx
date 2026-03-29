import { useState, useEffect } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function Admin() {
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', discountPrice: '', category: 'Electronics', brand: '', images: '', stock: '', featured: false });

  useEffect(() => {
    setLoading(true);
    if (tab === 'products') {
      API.get('/products?limit=100').then(r => setProducts(r.data.products)).finally(() => setLoading(false));
    } else {
      API.get('/orders').then(r => setOrders(r.data)).finally(() => setLoading(false));
    }
  }, [tab]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form, price: Number(form.price), stock: Number(form.stock),
      discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
      images: form.images ? form.images.split(',').map(s => s.trim()).filter(Boolean) : []
    };
    try {
      if (editProduct) {
        const { data } = await API.put(`/products/${editProduct._id}`, payload);
        setProducts(p => p.map(x => x._id === data._id ? data : x));
        toast.success('Product updated');
      } else {
        const { data } = await API.post('/products', payload);
        setProducts(p => [data, ...p]);
        toast.success('Product created');
      }
      setShowForm(false); setEditProduct(null);
      setForm({ name: '', description: '', price: '', discountPrice: '', category: 'Electronics', brand: '', images: '', stock: '', featured: false });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try { await API.delete(`/products/${id}`); setProducts(p => p.filter(x => x._id !== id)); toast.success('Deleted'); }
    catch (err) { toast.error('Failed to delete'); }
  };

  const handleEdit = (p) => {
    setEditProduct(p);
    setForm({ name: p.name, description: p.description, price: p.price, discountPrice: p.discountPrice || '', category: p.category, brand: p.brand || '', images: p.images?.join(', ') || '', stock: p.stock, featured: p.featured });
    setShowForm(true);
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await API.put(`/orders/${orderId}/status`, { status });
      setOrders(o => o.map(x => x._id === orderId ? { ...x, orderStatus: status } : x));
      toast.success('Status updated');
    } catch (err) { toast.error('Failed'); }
  };

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 style={styles.title}>Admin Panel</h1>

      <div style={styles.tabs}>
        <button onClick={() => setTab('products')} style={{ ...styles.tab, ...(tab === 'products' ? styles.tabActive : {}) }}>Products</button>
        <button onClick={() => setTab('orders')} style={{ ...styles.tab, ...(tab === 'orders' ? styles.tabActive : {}) }}>Orders</button>
      </div>

      {tab === 'products' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <button className="btn btn-primary" onClick={() => { setShowForm(true); setEditProduct(null); }}>+ Add Product</button>
          </div>

          {showForm && (
            <div style={styles.formCard}>
              <h2 style={styles.formTitle}>{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <form onSubmit={handleFormSubmit} style={styles.formGrid}>
                <div style={{ gridColumn: '1/-1' }}><label style={styles.label}>Name *</label><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required /></div>
                <div style={{ gridColumn: '1/-1' }}><label style={styles.label}>Description *</label><textarea rows={3} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} required /></div>
                <div><label style={styles.label}>Price (₹) *</label><input type="number" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} required min={0} /></div>
                <div><label style={styles.label}>Discount Price (₹)</label><input type="number" value={form.discountPrice} onChange={e => setForm(p => ({ ...p, discountPrice: e.target.value }))} min={0} /></div>
                <div><label style={styles.label}>Category *</label>
                  <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                    {['Electronics','Clothing','Books','Home & Garden','Sports','Beauty','Toys','Food','Other'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div><label style={styles.label}>Brand</label><input value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} /></div>
                <div><label style={styles.label}>Stock *</label><input type="number" value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))} required min={0} /></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '24px' }}>
                  <input type="checkbox" id="featured" checked={form.featured} onChange={e => setForm(p => ({ ...p, featured: e.target.checked }))} style={{ width: 'auto' }} />
                  <label htmlFor="featured" style={{ color: '#9090b0', fontSize: '0.9rem' }}>Featured Product</label>
                </div>
                <div style={{ gridColumn: '1/-1' }}><label style={styles.label}>Image URLs (comma-separated)</label><input value={form.images} onChange={e => setForm(p => ({ ...p, images: e.target.value }))} placeholder="https://example.com/img1.jpg, https://..." /></div>
                <div style={{ gridColumn: '1/-1', display: 'flex', gap: '12px' }}>
                  <button type="submit" className="btn btn-primary">Save Product</button>
                  <button type="button" className="btn btn-outline" onClick={() => { setShowForm(false); setEditProduct(null); }}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          {loading ? <div className="spinner" /> : (
            <div style={styles.table}>
              <div style={styles.tableHeader}>
                <span>Product</span><span>Category</span><span>Price</span><span>Stock</span><span>Rating</span><span>Actions</span>
              </div>
              {products.map(p => (
                <div key={p._id} style={styles.tableRow}>
                  <span style={{ color: '#f0eeff', fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</span>
                  <span><span className="badge badge-neutral">{p.category}</span></span>
                  <span style={{ color: '#ff6b35' }}>₹{(p.discountPrice || p.price).toLocaleString()}</span>
                  <span style={{ color: p.stock === 0 ? '#ef4444' : p.stock < 10 ? '#fbbf24' : '#22c55e' }}>{p.stock}</span>
                  <span style={{ color: '#fbbf24' }}>★ {p.rating}</span>
                  <span style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={() => handleEdit(p)}>Edit</button>
                    <button className="btn" style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(239,68,68,0.1)', color: '#ef4444' }} onClick={() => handleDelete(p._id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'orders' && (
        loading ? <div className="spinner" /> : (
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <span>Order ID</span><span>Customer</span><span>Total</span><span>Payment</span><span>Status</span><span>Date</span>
            </div>
            {orders.map(order => (
              <div key={order._id} style={styles.tableRow}>
                <span style={{ fontFamily: 'monospace', color: '#9090b0', fontSize: '0.85rem' }}>#{order._id.slice(-8).toUpperCase()}</span>
                <span style={{ color: '#f0eeff' }}>{order.user?.name || 'N/A'}</span>
                <span style={{ color: '#ff6b35', fontWeight: 600 }}>₹{order.totalPrice.toLocaleString()}</span>
                <span><span className={`badge ${order.isPaid ? 'badge-success' : 'badge-error'}`}>{order.isPaid ? 'Paid' : 'Unpaid'}</span></span>
                <span>
                  <select value={order.orderStatus} onChange={e => handleStatusChange(order._id, e.target.value)} style={{ padding: '4px 8px', fontSize: '0.8rem', width: 'auto' }}>
                    {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </span>
                <span style={{ color: '#9090b0', fontSize: '0.85rem' }}>{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

const styles = {
  title: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: '#f0eeff', marginBottom: '24px' },
  tabs: { display: 'flex', gap: '4px', background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '10px', padding: '4px', marginBottom: '24px', width: 'fit-content' },
  tab: { padding: '8px 24px', borderRadius: '7px', color: '#9090b0', fontWeight: 600, background: 'transparent', fontSize: '0.9rem' },
  tabActive: { background: '#ff6b35', color: 'white' },
  formCard: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '28px', marginBottom: '24px' },
  formTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0eeff', marginBottom: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  label: { display: 'block', color: '#9090b0', fontSize: '0.85rem', marginBottom: '6px' },
  table: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', overflow: 'hidden' },
  tableHeader: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.5fr', gap: '16px', padding: '12px 20px', background: '#0a0a0f', borderBottom: '1px solid #2a2a3d', fontSize: '0.8rem', fontWeight: 600, color: '#9090b0', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tableRow: { display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1.5fr', gap: '16px', padding: '14px 20px', borderBottom: '1px solid #1a1a26', alignItems: 'center', fontSize: '0.9rem' },
};
