import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import ProductCard from '../components/ProductCard';

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Food'];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/products/featured').then(r => setFeatured(r.data)).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section style={styles.hero}>
        <div className="container" style={styles.heroContent}>
          <div style={styles.heroBadge} className="badge badge-accent">New Collection 2025</div>
          <h1 style={styles.heroTitle}>
            Discover Products<br />
            <span style={styles.heroAccent}>You'll Love</span>
          </h1>
          <p style={styles.heroSub}>Shop the finest selection of products with seamless payments and lightning-fast delivery.</p>
          <div style={styles.heroBtns}>
            <Link to="/products" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>Shop Now →</Link>
            <Link to="/products?featured=true" className="btn btn-outline" style={{ padding: '14px 32px', fontSize: '1rem' }}>View Featured</Link>
          </div>
        </div>
        <div style={styles.heroDecor} />
      </section>

      {/* Categories */}
      <section style={styles.section}>
        <div className="container">
          <h2 style={styles.sectionTitle}>Shop by Category</h2>
          <div style={styles.catGrid}>
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => navigate(`/products?category=${cat}`)} style={styles.catCard}>
                <span style={styles.catName}>{cat}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section style={styles.section}>
        <div className="container">
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Featured Products</h2>
            <Link to="/products" style={styles.viewAll}>View All →</Link>
          </div>
          {loading ? <div className="spinner" /> : (
            featured.length === 0 ? (
              <p style={{ color: '#9090b0', textAlign: 'center', padding: '40px' }}>No featured products yet.</p>
            ) : (
              <div style={styles.productGrid}>
                {featured.map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )
          )}
        </div>
      </section>

      {/* Features Banner */}
      <section style={styles.featureSection}>
        <div className="container">
          <div style={styles.featureGrid}>
            {[
              { icon: '🚀', title: 'Fast Delivery', desc: 'Orders delivered within 2-5 days' },
              { icon: '🔒', title: 'Secure Payments', desc: 'Razorpay encrypted transactions' },
              { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free returns' },
              { icon: '💬', title: '24/7 Support', desc: 'Always here to help you' },
            ].map(f => (
              <div key={f.title} style={styles.featureCard}>
                <span style={styles.featureIcon}>{f.icon}</span>
                <div>
                  <div style={styles.featureTitle}>{f.title}</div>
                  <div style={styles.featureDesc}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const styles = {
  hero: { position: 'relative', padding: '80px 0', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a1a 50%, #0a1020 100%)', overflow: 'hidden', borderBottom: '1px solid #2a2a3d' },
  heroContent: { position: 'relative', zIndex: 2 },
  heroBadge: { marginBottom: '20px', display: 'inline-block' },
  heroTitle: { fontFamily: 'Syne, sans-serif', fontSize: 'clamp(2.5rem,5vw,4rem)', fontWeight: 800, lineHeight: 1.1, marginBottom: '20px', color: '#f0eeff' },
  heroAccent: { color: '#ff6b35', display: 'block' },
  heroSub: { fontSize: '1.1rem', color: '#9090b0', maxWidth: '500px', marginBottom: '32px', lineHeight: 1.7 },
  heroBtns: { display: 'flex', gap: '16px', flexWrap: 'wrap' },
  heroDecor: { position: 'absolute', right: '-100px', top: '-100px', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,107,53,0.1) 0%, transparent 70%)', pointerEvents: 'none' },
  section: { padding: '60px 0' },
  sectionTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.8rem', color: '#f0eeff', marginBottom: '32px' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' },
  viewAll: { color: '#ff6b35', fontWeight: 600, fontSize: '0.95rem' },
  catGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px' },
  catCard: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '20px 16px', cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center' },
  catName: { fontFamily: 'Syne, sans-serif', fontWeight: 600, color: '#f0eeff', fontSize: '0.95rem' },
  productGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' },
  featureSection: { background: '#12121a', borderTop: '1px solid #2a2a3d', borderBottom: '1px solid #2a2a3d', padding: '40px 0' },
  featureGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '32px' },
  featureCard: { display: 'flex', gap: '16px', alignItems: 'flex-start' },
  featureIcon: { fontSize: '2rem', flexShrink: 0 },
  featureTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#f0eeff', marginBottom: '4px' },
  featureDesc: { color: '#9090b0', fontSize: '0.9rem' },
};
