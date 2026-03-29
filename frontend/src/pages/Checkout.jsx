import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function Checkout() {
  const { cartItems, itemsPrice, shippingPrice, taxPrice, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
    country: 'India'
  });

  const handleChange = (e) => setAddress(p => ({ ...p, [e.target.name]: e.target.value }));

  const loadRazorpay = () => {
    return new Promise(resolve => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!cartItems.length) return toast.error('Cart is empty');

    setLoading(true);
    try {
      // 1. Create order in DB
      const orderItems = cartItems.map(i => ({
        product: i._id, name: i.name,
        image: i.images?.[0] || '',
        price: i.discountPrice || i.price,
        quantity: i.qty
      }));

      const { data: order } = await API.post('/orders', {
        orderItems, shippingAddress: address,
        itemsPrice, shippingPrice, taxPrice, totalPrice
      });

      // 2. Create Razorpay order
      const loaded = await loadRazorpay();
      if (!loaded) { toast.error('Razorpay failed to load'); setLoading(false); return; }

      const { data: rzpOrder } = await API.post('/payment/create-order', { amount: totalPrice });
      const { data: keyData } = await API.get('/payment/key');

      const options = {
        key: keyData.key,
        amount: rzpOrder.order.amount,
        currency: 'INR',
        name: 'ShopKart',
        description: `Order #${order._id.slice(-8)}`,
        order_id: rzpOrder.order.id,
        prefill: { name: user.name, email: user.email },
        theme: { color: '#ff6b35' },
        handler: async (response) => {
          try {
            // 3. Verify payment
            const { data: verify } = await API.post('/payment/verify', response);
            if (verify.success) {
              // 4. Update order payment status
              await API.put(`/orders/${order._id}/pay`, {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                status: 'PAID',
                paidAt: new Date()
              });
              clearCart();
              toast.success('Payment successful! 🎉');
              navigate(`/orders/${order._id}`);
            } else {
              toast.error('Payment verification failed');
            }
          } catch (err) {
            toast.error('Payment processing error');
          }
        },
        modal: { ondismiss: () => { toast.error('Payment cancelled'); setLoading(false); } }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  if (!cartItems.length) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <h1 style={styles.title}>Checkout</h1>
      <div style={styles.layout}>
        {/* Shipping Form */}
        <div>
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Shipping Address</h2>
            <form onSubmit={handlePayment} id="checkout-form">
              <div style={styles.formGrid}>
                <div style={{ gridColumn: '1/-1' }}>
                  <label style={styles.label}>Street Address</label>
                  <input name="street" value={address.street} onChange={handleChange} placeholder="123 Main Street" required />
                </div>
                <div>
                  <label style={styles.label}>City</label>
                  <input name="city" value={address.city} onChange={handleChange} placeholder="Mumbai" required />
                </div>
                <div>
                  <label style={styles.label}>State</label>
                  <input name="state" value={address.state} onChange={handleChange} placeholder="Maharashtra" required />
                </div>
                <div>
                  <label style={styles.label}>Pincode</label>
                  <input name="pincode" value={address.pincode} onChange={handleChange} placeholder="400001" required />
                </div>
                <div>
                  <label style={styles.label}>Country</label>
                  <input name="country" value={address.country} readOnly style={{ opacity: 0.7 }} />
                </div>
              </div>
            </form>
          </div>

          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Payment Method</h2>
            <div style={styles.paymentOption}>
              <span>💳</span>
              <div>
                <div style={{ fontWeight: 600, color: '#f0eeff' }}>Razorpay</div>
                <div style={{ color: '#9090b0', fontSize: '0.85rem' }}>UPI, Cards, Net Banking & Wallets</div>
              </div>
              <span style={{ marginLeft: 'auto', color: '#22c55e' }}>✓ Selected</span>
            </div>
          </div>
        </div>

        {/* Order Summary */}
        <div style={styles.summary}>
          <h2 style={styles.sectionTitle}>Order Summary</h2>
          <div style={styles.orderItems}>
            {cartItems.map(item => (
              <div key={item._id} style={styles.orderItem}>
                <span style={{ color: '#9090b0', flex: 1, fontSize: '0.9rem' }}>{item.name} × {item.qty}</span>
                <span style={{ fontWeight: 600, color: '#f0eeff' }}>₹{((item.discountPrice || item.price) * item.qty).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div style={styles.divider} />
          <div style={styles.row}><span style={{ color: '#9090b0' }}>Subtotal</span><span>₹{itemsPrice.toLocaleString()}</span></div>
          <div style={styles.row}><span style={{ color: '#9090b0' }}>Shipping</span><span>{shippingPrice === 0 ? <span style={{ color: '#22c55e' }}>FREE</span> : `₹${shippingPrice}`}</span></div>
          <div style={styles.row}><span style={{ color: '#9090b0' }}>Tax (GST 18%)</span><span>₹{taxPrice.toLocaleString()}</span></div>
          <div style={styles.divider} />
          <div style={{ ...styles.row, fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.3rem', color: '#f0eeff' }}>
            <span>Total</span><span style={{ color: '#ff6b35' }}>₹{totalPrice.toLocaleString()}</span>
          </div>
          <button
            type="submit" form="checkout-form"
            className="btn btn-primary"
            style={{ width: '100%', padding: '16px', fontSize: '1.05rem', marginTop: '20px' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : `Pay ₹${totalPrice.toLocaleString()} with Razorpay`}
          </button>
          <p style={{ color: '#9090b0', fontSize: '0.8rem', textAlign: 'center', marginTop: '12px' }}>
            🔒 Secured by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  title: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: '#f0eeff', marginBottom: '32px' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' },
  section: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '24px', marginBottom: '20px' },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#f0eeff', marginBottom: '20px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
  label: { display: 'block', color: '#9090b0', fontSize: '0.85rem', marginBottom: '6px' },
  paymentOption: { display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,107,53,0.05)', border: '1px solid rgba(255,107,53,0.3)', borderRadius: '8px', padding: '16px', fontSize: '1.2rem' },
  summary: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '24px', position: 'sticky', top: '80px' },
  orderItems: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' },
  orderItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  divider: { borderTop: '1px solid #2a2a3d', margin: '16px 0' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#f0eeff', marginBottom: '10px', fontSize: '0.95rem' },
};
