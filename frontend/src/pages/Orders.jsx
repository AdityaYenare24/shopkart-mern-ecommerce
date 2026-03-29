import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import API from '../utils/api';

const STATUS_COLORS = {
  Pending: '#fbbf24', Processing: '#60a5fa', Shipped: '#a78bfa',
  Delivered: '#22c55e', Cancelled: '#ef4444'
};

export function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/orders/myorders').then(r => setOrders(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 style={styles.title}>My Orders</h1>
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px', color: '#9090b0' }}>
          <span style={{ fontSize: '3rem' }}>📦</span>
          <p style={{ marginTop: '16px' }}>No orders yet. <Link to="/products" style={{ color: '#ff6b35' }}>Start shopping!</Link></p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {orders.map(order => (
            <div key={order._id} style={styles.orderCard}>
              <div style={styles.orderHeader}>
                <div>
                  <span style={{ color: '#9090b0', fontSize: '0.85rem' }}>Order ID</span>
                  <div style={styles.orderId}>#{order._id.slice(-8).toUpperCase()}</div>
                </div>
                <div>
                  <span style={{ color: '#9090b0', fontSize: '0.85rem' }}>Date</span>
                  <div style={{ color: '#f0eeff', fontWeight: 500 }}>{new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                </div>
                <div>
                  <span style={{ color: '#9090b0', fontSize: '0.85rem' }}>Total</span>
                  <div style={styles.orderTotal}>₹{order.totalPrice.toLocaleString()}</div>
                </div>
                <div>
                  <span style={{ color: '#9090b0', fontSize: '0.85rem' }}>Status</span>
                  <div style={{ ...styles.statusBadge, color: STATUS_COLORS[order.orderStatus] || '#9090b0', background: `${STATUS_COLORS[order.orderStatus] || '#9090b0'}15` }}>
                    {order.orderStatus}
                  </div>
                </div>
                <div>
                  <span style={{ color: '#9090b0', fontSize: '0.85rem' }}>Payment</span>
                  <div className={`badge ${order.isPaid ? 'badge-success' : 'badge-error'}`}>
                    {order.isPaid ? '✓ Paid' : '✗ Unpaid'}
                  </div>
                </div>
                <Link to={`/orders/${order._id}`} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/orders/${id}`).then(r => setOrder(r.data)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="spinner" />;
  if (!order) return <div style={{ textAlign: 'center', padding: '60px', color: '#9090b0' }}>Order not found</div>;

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={styles.detailHeader}>
        <div>
          <h1 style={styles.title}>Order Details</h1>
          <p style={{ color: '#9090b0' }}>#{order._id.slice(-8).toUpperCase()} · {new Date(order.createdAt).toLocaleString('en-IN')}</p>
        </div>
        <div style={{ ...styles.statusBadge, color: STATUS_COLORS[order.orderStatus], background: `${STATUS_COLORS[order.orderStatus]}15`, fontSize: '1rem', padding: '8px 16px' }}>
          {order.orderStatus}
        </div>
      </div>

      <div style={styles.detailGrid}>
        <div>
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Items Ordered</h2>
            {order.orderItems.map((item, i) => (
              <div key={i} style={styles.item}>
                <img src={item.image || 'https://placehold.co/60x60/1a1a26/9090b0?text=?'} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ color: '#f0eeff', fontWeight: 600 }}>{item.name}</div>
                  <div style={{ color: '#9090b0', fontSize: '0.85rem' }}>{item.quantity} × ₹{item.price.toLocaleString()}</div>
                </div>
                <div style={{ color: '#ff6b35', fontWeight: 700 }}>₹{(item.quantity * item.price).toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Shipping Address</h2>
            <p style={{ color: '#9090b0', lineHeight: 1.8 }}>
              {order.shippingAddress.street}<br />
              {order.shippingAddress.city}, {order.shippingAddress.state}<br />
              {order.shippingAddress.pincode}, {order.shippingAddress.country}
            </p>
            {order.isDelivered && <div className="badge badge-success" style={{ marginTop: '12px' }}>Delivered on {new Date(order.deliveredAt).toLocaleDateString()}</div>}
          </div>
        </div>

        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Payment Summary</h2>
          <div style={styles.row}><span>Items</span><span>₹{order.itemsPrice.toLocaleString()}</span></div>
          <div style={styles.row}><span>Shipping</span><span>{order.shippingPrice === 0 ? <span style={{ color: '#22c55e' }}>FREE</span> : `₹${order.shippingPrice}`}</span></div>
          <div style={styles.row}><span>Tax</span><span>₹{order.taxPrice.toLocaleString()}</span></div>
          <div style={{ borderTop: '1px solid #2a2a3d', margin: '12px 0' }} />
          <div style={{ ...styles.row, fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#f0eeff' }}>
            <span>Total</span><span style={{ color: '#ff6b35' }}>₹{order.totalPrice.toLocaleString()}</span>
          </div>
          <div style={{ marginTop: '16px' }}>
            <div className={`badge ${order.isPaid ? 'badge-success' : 'badge-error'}`} style={{ fontSize: '0.9rem', padding: '6px 14px' }}>
              {order.isPaid ? `✓ Paid on ${new Date(order.paidAt).toLocaleDateString()}` : '✗ Not Paid'}
            </div>
          </div>
          {order.paymentResult?.razorpay_payment_id && (
            <p style={{ color: '#9090b0', fontSize: '0.8rem', marginTop: '8px' }}>
              Payment ID: {order.paymentResult.razorpay_payment_id}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  title: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: '#f0eeff', marginBottom: '8px' },
  orderCard: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '20px' },
  orderHeader: { display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' },
  orderId: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0eeff' },
  orderTotal: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#ff6b35' },
  statusBadge: { display: 'inline-block', padding: '4px 10px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600 },
  detailHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' },
  detailGrid: { display: 'grid', gridTemplateColumns: '1fr 320px', gap: '24px' },
  section: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '24px', marginBottom: '16px' },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#f0eeff', marginBottom: '16px' },
  item: { display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' },
  row: { display: 'flex', justifyContent: 'space-between', color: '#9090b0', marginBottom: '10px', fontSize: '0.95rem' },
};
