import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const PLACEHOLDER = 'https://placehold.co/80x80/1a1a26/9090b0?text=?';

export default function Cart() {
  const { cartItems, removeFromCart, updateQty, itemsPrice, shippingPrice, taxPrice, totalPrice } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) { navigate('/login?redirect=checkout'); return; }
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <div style={styles.empty}>
        <span style={{ fontSize: '4rem' }}>🛒</span>
        <h2 style={styles.emptyTitle}>Your cart is empty</h2>
        <p style={{ color: '#9090b0', marginBottom: '24px' }}>Add some products to get started!</p>
        <Link to="/products" className="btn btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 style={styles.title}>Shopping Cart ({cartItems.length} items)</h1>
      <div style={styles.layout}>
        {/* Items */}
        <div style={styles.items}>
          {cartItems.map(item => (
            <div key={item._id} style={styles.item}>
              <img src={item.images?.[0] || PLACEHOLDER} alt={item.name} style={styles.img} onError={e => e.target.src = PLACEHOLDER} />
              <div style={styles.itemInfo}>
                <Link to={`/products/${item._id}`} style={styles.itemName}>{item.name}</Link>
                <p style={{ color: '#9090b0', fontSize: '0.85rem' }}>{item.category}</p>
                <div style={styles.itemPrice}>₹{(item.discountPrice || item.price).toLocaleString()}</div>
              </div>
              <div style={styles.qtyControl}>
                <button onClick={() => updateQty(item._id, item.qty - 1)} style={styles.qtyBtn}>-</button>
                <span style={styles.qtyNum}>{item.qty}</span>
                <button onClick={() => updateQty(item._id, item.qty + 1)} style={styles.qtyBtn} disabled={item.qty >= item.stock}>+</button>
              </div>
              <div style={styles.subtotal}>₹{((item.discountPrice || item.price) * item.qty).toLocaleString()}</div>
              <button onClick={() => removeFromCart(item._id)} style={styles.removeBtn}>✕</button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={styles.summary}>
          <h2 style={styles.summaryTitle}>Order Summary</h2>
          <div style={styles.summaryRow}><span>Subtotal</span><span>₹{itemsPrice.toLocaleString()}</span></div>
          <div style={styles.summaryRow}><span>Shipping</span><span>{shippingPrice === 0 ? <span style={{ color: '#22c55e' }}>FREE</span> : `₹${shippingPrice}`}</span></div>
          <div style={styles.summaryRow}><span>GST (18%)</span><span>₹{taxPrice.toLocaleString()}</span></div>
          {shippingPrice > 0 && (
            <p style={{ fontSize: '0.8rem', color: '#9090b0', marginTop: '8px' }}>Add ₹{(499 - itemsPrice).toFixed(0)} more for free shipping</p>
          )}
          <div style={styles.divider} />
          <div style={styles.totalRow}><span>Total</span><span>₹{totalPrice.toLocaleString()}</span></div>
          <button className="btn btn-primary" style={{ width: '100%', padding: '14px', marginTop: '20px', fontSize: '1rem' }} onClick={handleCheckout}>
            Proceed to Checkout →
          </button>
          <Link to="/products" style={styles.continueShopping}>← Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  empty: { textAlign: 'center', padding: '80px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' },
  emptyTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.5rem', color: '#f0eeff' },
  title: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: '#f0eeff', marginBottom: '32px' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 340px', gap: '32px', alignItems: 'start' },
  items: { display: 'flex', flexDirection: 'column', gap: '12px' },
  item: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '16px', display: 'flex', gap: '16px', alignItems: 'center' },
  img: { width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 },
  itemInfo: { flex: 1 },
  itemName: { fontWeight: 600, color: '#f0eeff', fontSize: '0.95rem' },
  itemPrice: { color: '#ff6b35', fontWeight: 600, marginTop: '4px' },
  qtyControl: { display: 'flex', alignItems: 'center', background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: '8px', overflow: 'hidden' },
  qtyBtn: { width: '32px', height: '32px', background: 'transparent', color: '#f0eeff', fontSize: '1rem' },
  qtyNum: { width: '36px', textAlign: 'center', fontWeight: 600, color: '#f0eeff', fontSize: '0.9rem' },
  subtotal: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0eeff', minWidth: '80px', textAlign: 'right' },
  removeBtn: { background: 'transparent', color: '#9090b0', fontSize: '1rem', padding: '4px 8px', borderRadius: '6px' },
  summary: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '24px', position: 'sticky', top: '80px' },
  summaryTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.2rem', color: '#f0eeff', marginBottom: '20px' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', color: '#9090b0', marginBottom: '12px', fontSize: '0.95rem' },
  divider: { borderTop: '1px solid #2a2a3d', margin: '16px 0' },
  totalRow: { display: 'flex', justifyContent: 'space-between', fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.2rem', color: '#f0eeff' },
  continueShopping: { display: 'block', textAlign: 'center', marginTop: '12px', color: '#9090b0', fontSize: '0.9rem' },
};
