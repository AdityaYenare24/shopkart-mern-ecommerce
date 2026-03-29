import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PLACEHOLDER = 'https://placehold.co/600x500/1a1a26/9090b0?text=No+Image';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    API.get(`/products/${id}`).then(r => setProduct(r.data)).catch(() => navigate('/products')).finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, qty);
  };

  const handleBuyNow = () => {
    addToCart(product, qty);
    navigate('/cart');
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    setSubmitting(true);
    try {
      await API.post(`/products/${id}/reviews`, review);
      toast.success('Review submitted!');
      const r = await API.get(`/products/${id}`);
      setProduct(r.data);
      setReview({ rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="spinner" />;
  if (!product) return null;

  const images = product.images?.length ? product.images : [PLACEHOLDER];
  const discount = product.discountPrice && product.discountPrice < product.price
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : null;

  return (
    <div className="container" style={{ padding: '40px 24px' }}>
      <div style={styles.grid}>
        {/* Images */}
        <div>
          <img src={images[activeImg]} alt={product.name} style={styles.mainImg} onError={e => e.target.src = PLACEHOLDER} />
          {images.length > 1 && (
            <div style={styles.thumbs}>
              {images.map((img, i) => (
                <img key={i} src={img} onClick={() => setActiveImg(i)} style={{ ...styles.thumb, ...(activeImg === i ? styles.thumbActive : {}) }} onError={e => e.target.src = PLACEHOLDER} />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div style={styles.info}>
          <span className="badge badge-neutral">{product.category}</span>
          <h1 style={styles.name}>{product.name}</h1>
          {product.brand && <p style={styles.brand}>by {product.brand}</p>}

          <div style={styles.ratingRow}>
            <span className="stars" style={{ fontSize: '1.1rem' }}>{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
            <span style={{ color: '#9090b0' }}>{product.rating} ({product.numReviews} reviews)</span>
          </div>

          <div style={styles.priceRow}>
            {product.discountPrice ? (
              <>
                <span style={styles.price}>₹{product.discountPrice.toLocaleString()}</span>
                <span style={styles.origPrice}>₹{product.price.toLocaleString()}</span>
                <span className="badge badge-accent">Save {discount}%</span>
              </>
            ) : (
              <span style={styles.price}>₹{product.price.toLocaleString()}</span>
            )}
          </div>

          <p style={styles.desc}>{product.description}</p>

          <div style={styles.stockRow}>
            {product.stock > 0 ? (
              <span className="badge badge-success">✓ In Stock ({product.stock} left)</span>
            ) : (
              <span className="badge badge-error">✗ Out of Stock</span>
            )}
          </div>

          {product.stock > 0 && (
            <div style={styles.qtyRow}>
              <label style={{ color: '#9090b0', fontSize: '0.9rem' }}>Quantity:</label>
              <div style={styles.qtyControl}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={styles.qtyBtn}>-</button>
                <span style={styles.qtyNum}>{qty}</span>
                <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={styles.qtyBtn}>+</button>
              </div>
            </div>
          )}

          <div style={styles.actions}>
            <button className="btn btn-primary" style={{ flex: 1, padding: '14px' }} onClick={handleAddToCart} disabled={product.stock === 0}>
              🛒 Add to Cart
            </button>
            <button className="btn btn-outline" style={{ flex: 1, padding: '14px' }} onClick={handleBuyNow} disabled={product.stock === 0}>
              ⚡ Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div style={styles.reviewSection}>
        <h2 style={styles.reviewTitle}>Customer Reviews</h2>
        {product.reviews?.length === 0 ? (
          <p style={{ color: '#9090b0' }}>No reviews yet. Be the first to review!</p>
        ) : (
          <div style={styles.reviewList}>
            {product.reviews.map((r, i) => (
              <div key={i} style={styles.reviewCard}>
                <div style={styles.reviewHeader}>
                  <div style={styles.reviewAvatar}>{r.name.charAt(0)}</div>
                  <div>
                    <div style={styles.reviewName}>{r.name}</div>
                    <span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  </div>
                </div>
                <p style={{ color: '#9090b0', marginTop: '8px' }}>{r.comment}</p>
              </div>
            ))}
          </div>
        )}

        {user && (
          <form onSubmit={handleReview} style={styles.reviewForm}>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0eeff', marginBottom: '16px' }}>Write a Review</h3>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ color: '#9090b0', display: 'block', marginBottom: '6px', fontSize: '0.9rem' }}>Rating</label>
              <select value={review.rating} onChange={e => setReview(p => ({ ...p, rating: Number(e.target.value) }))} style={{ width: 'auto' }}>
                {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
              </select>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ color: '#9090b0', display: 'block', marginBottom: '6px', fontSize: '0.9rem' }}>Comment</label>
              <textarea rows={3} value={review.comment} onChange={e => setReview(p => ({ ...p, comment: e.target.value }))} placeholder="Share your experience..." required />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

const styles = {
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px', marginBottom: '60px' },
  mainImg: { width: '100%', height: '450px', objectFit: 'cover', borderRadius: '12px', background: '#1a1a26' },
  thumbs: { display: 'flex', gap: '8px', marginTop: '12px' },
  thumb: { width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px', cursor: 'pointer', border: '2px solid transparent', opacity: 0.7 },
  thumbActive: { borderColor: '#ff6b35', opacity: 1 },
  info: { display: 'flex', flexDirection: 'column', gap: '16px' },
  name: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: '#f0eeff', lineHeight: 1.2 },
  brand: { color: '#9090b0', fontSize: '0.9rem' },
  ratingRow: { display: 'flex', alignItems: 'center', gap: '10px' },
  priceRow: { display: 'flex', alignItems: 'center', gap: '12px' },
  price: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '2rem', color: '#ff6b35' },
  origPrice: { color: '#9090b0', fontSize: '1.1rem', textDecoration: 'line-through' },
  desc: { color: '#9090b0', lineHeight: 1.7 },
  stockRow: {},
  qtyRow: { display: 'flex', alignItems: 'center', gap: '16px' },
  qtyControl: { display: 'flex', alignItems: 'center', background: '#1a1a26', border: '1px solid #2a2a3d', borderRadius: '8px', overflow: 'hidden' },
  qtyBtn: { width: '36px', height: '36px', background: 'transparent', color: '#f0eeff', fontSize: '1.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  qtyNum: { width: '40px', textAlign: 'center', fontWeight: 600, color: '#f0eeff' },
  actions: { display: 'flex', gap: '12px' },
  reviewSection: { borderTop: '1px solid #2a2a3d', paddingTop: '40px' },
  reviewTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.5rem', color: '#f0eeff', marginBottom: '24px' },
  reviewList: { display: 'grid', gap: '16px', marginBottom: '40px' },
  reviewCard: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '20px' },
  reviewHeader: { display: 'flex', gap: '12px', alignItems: 'center' },
  reviewAvatar: { width: '40px', height: '40px', borderRadius: '50%', background: '#ff6b35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontWeight: 700, color: 'white', flexShrink: 0 },
  reviewName: { fontWeight: 600, color: '#f0eeff', marginBottom: '2px' },
  reviewForm: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '24px', maxWidth: '600px' },
};
