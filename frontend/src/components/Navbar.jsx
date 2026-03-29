import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) { navigate(`/products?keyword=${search}`); setSearch(''); }
  };

  return (
    <nav style={styles.nav}>
      <div className="container" style={styles.inner}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoAccent}>Shop</span>Kart
        </Link>

        <form onSubmit={handleSearch} style={styles.searchForm}>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products..."
            style={styles.searchInput}
          />
          <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>🔍</button>
        </form>

        <div style={styles.actions}>
          <Link to="/products" style={styles.navLink}>Products</Link>

          <Link to="/cart" style={styles.cartBtn}>
            🛒
            {cartCount > 0 && <span style={styles.cartBadge}>{cartCount}</span>}
          </Link>

          {user ? (
            <div style={{ position: 'relative' }}>
              <button onClick={() => setMenuOpen(!menuOpen)} style={styles.userBtn}>
                {user.name.charAt(0).toUpperCase()}
              </button>
              {menuOpen && (
                <div style={styles.dropdown}>
                  <div style={styles.dropdownName}>{user.name}</div>
                  <Link to="/profile" style={styles.dropdownItem} onClick={() => setMenuOpen(false)}>Profile</Link>
                  <Link to="/orders" style={styles.dropdownItem} onClick={() => setMenuOpen(false)}>My Orders</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" style={styles.dropdownItem} onClick={() => setMenuOpen(false)}>Admin Panel</Link>
                  )}
                  <button onClick={() => { logout(); setMenuOpen(false); }} style={styles.dropdownLogout}>Logout</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ padding: '10px 20px', fontSize: '0.9rem' }}>Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: { background: 'rgba(10,10,15,0.95)', backdropFilter: 'blur(20px)', borderBottom: '1px solid #2a2a3d', position: 'sticky', top: 0, zIndex: 100, padding: '0' },
  inner: { display: 'flex', alignItems: 'center', gap: '20px', height: '64px' },
  logo: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: '#f0eeff', flexShrink: 0 },
  logoAccent: { color: '#ff6b35' },
  searchForm: { display: 'flex', flex: 1, gap: '8px', maxWidth: '400px' },
  searchInput: { padding: '10px 16px', borderRadius: '8px', background: '#1a1a26', border: '1px solid #2a2a3d', color: '#f0eeff' },
  actions: { display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 },
  navLink: { color: '#9090b0', fontWeight: 500, transition: 'color 0.2s' },
  cartBtn: { position: 'relative', fontSize: '1.3rem', display: 'flex', alignItems: 'center' },
  cartBadge: { position: 'absolute', top: '-8px', right: '-8px', background: '#ff6b35', color: 'white', borderRadius: '50%', width: '18px', height: '18px', fontSize: '0.65rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 },
  userBtn: { width: '36px', height: '36px', borderRadius: '50%', background: '#ff6b35', color: 'white', fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem' },
  dropdown: { position: 'absolute', right: 0, top: '44px', background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '8px', minWidth: '180px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)', zIndex: 200 },
  dropdownName: { padding: '8px 12px 12px', fontWeight: 600, color: '#f0eeff', borderBottom: '1px solid #2a2a3d', marginBottom: '4px', fontFamily: 'Syne, sans-serif' },
  dropdownItem: { display: 'block', padding: '10px 12px', color: '#9090b0', borderRadius: '8px', fontSize: '0.9rem', transition: 'all 0.15s' },
  dropdownLogout: { display: 'block', width: '100%', textAlign: 'left', padding: '10px 12px', color: '#ef4444', borderRadius: '8px', background: 'transparent', fontSize: '0.9rem', marginTop: '4px', borderTop: '1px solid #2a2a3d' },
};
