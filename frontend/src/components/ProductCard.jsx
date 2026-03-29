import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const PLACEHOLDER = 'https://placehold.co/400x300/1a1a26/9090b0?text=No+Image';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const discount = product.discountPrice && product.discountPrice < product.price
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : null;

  return (
    <div className="card" style={styles.card}>
      <Link to={`/products/${product._id}`} style={{ display: 'block', position: 'relative' }}>
        <img
          src={product.images?.[0] || PLACEHOLDER}
          alt={product.name}
          style={styles.img}
          onError={e => { e.target.src = PLACEHOLDER; }}
        />
        {discount && <span style={styles.discount}>-{discount}%</span>}
        {product.stock === 0 && <div style={styles.outOfStock}>Out of Stock</div>}
      </Link>

      <div style={styles.body}>
        <span className="badge badge-neutral" style={{ fontSize: '0.7rem' }}>{product.category}</span>
        <Link to={`/products/${product._id}`}>
          <h3 style={styles.name}>{product.name}</h3>
        </Link>

        <div style={styles.rating}>
          <span className="stars">{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
          <span style={styles.ratingNum}>({product.numReviews})</span>
        </div>

        <div style={styles.footer}>
          <div>
            {product.discountPrice ? (
              <>
                <span style={styles.price}>₹{product.discountPrice.toLocaleString()}</span>
                <span style={styles.originalPrice}>₹{product.price.toLocaleString()}</span>
              </>
            ) : (
              <span style={styles.price}>₹{product.price.toLocaleString()}</span>
            )}
          </div>
          <button
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            onClick={() => addToCart(product)}
            disabled={product.stock === 0}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: { display: 'flex', flexDirection: 'column' },
  img: { width: '100%', height: '220px', objectFit: 'cover', background: '#1a1a26' },
  discount: { position: 'absolute', top: '12px', right: '12px', background: '#ff6b35', color: 'white', padding: '4px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 700 },
  outOfStock: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444', fontWeight: 700, fontSize: '1rem' },
  body: { padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 },
  name: { fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: '1rem', color: '#f0eeff', lineHeight: 1.3, marginTop: '4px' },
  rating: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' },
  ratingNum: { color: '#9090b0', fontSize: '0.8rem' },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '8px' },
  price: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.1rem', color: '#ff6b35' },
  originalPrice: { color: '#9090b0', fontSize: '0.85rem', textDecoration: 'line-through', marginLeft: '6px' },
};
