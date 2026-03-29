import { useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '', email: user?.email || '', password: '', confirm: '',
    street: user?.address?.street || '', city: user?.address?.city || '',
    state: user?.address?.state || '', pincode: user?.address?.pincode || ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      const payload = { name: form.name, email: form.email, address: { street: form.street, city: form.city, state: form.state, pincode: form.pincode } };
      if (form.password) payload.password = form.password;
      const { data } = await API.put('/auth/profile', payload);
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="container" style={{ padding: '40px 24px', maxWidth: '640px' }}>
      <h1 style={styles.title}>My Profile</h1>

      <div style={styles.card}>
        <div style={styles.avatar}>{user?.name?.charAt(0).toUpperCase()}</div>
        <div>
          <div style={styles.name}>{user?.name}</div>
          <div style={styles.email}>{user?.email}</div>
          {user?.role === 'admin' && <span className="badge badge-accent" style={{ marginTop: '4px' }}>Admin</span>}
        </div>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.section}>Personal Info</h2>
        <div style={styles.grid2}>
          <div>
            <label style={styles.label}>Full Name</label>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div>
            <label style={styles.label}>Email</label>
            <input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
        </div>

        <h2 style={styles.section}>Address</h2>
        <div>
          <label style={styles.label}>Street</label>
          <input value={form.street} onChange={e => setForm(p => ({ ...p, street: e.target.value }))} placeholder="123 Main St" />
        </div>
        <div style={styles.grid2}>
          <div>
            <label style={styles.label}>City</label>
            <input value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} placeholder="Mumbai" />
          </div>
          <div>
            <label style={styles.label}>State</label>
            <input value={form.state} onChange={e => setForm(p => ({ ...p, state: e.target.value }))} placeholder="Maharashtra" />
          </div>
        </div>
        <div>
          <label style={styles.label}>Pincode</label>
          <input value={form.pincode} onChange={e => setForm(p => ({ ...p, pincode: e.target.value }))} placeholder="400001" style={{ maxWidth: '200px' }} />
        </div>

        <h2 style={styles.section}>Change Password</h2>
        <div style={styles.grid2}>
          <div>
            <label style={styles.label}>New Password</label>
            <input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Leave blank to keep current" />
          </div>
          <div>
            <label style={styles.label}>Confirm Password</label>
            <input type="password" value={form.confirm} onChange={e => setForm(p => ({ ...p, confirm: e.target.value }))} placeholder="Repeat new password" />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ padding: '12px 32px', marginTop: '8px' }} disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}

const styles = {
  title: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem', color: '#f0eeff', marginBottom: '24px' },
  card: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '24px', display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' },
  avatar: { width: '60px', height: '60px', borderRadius: '50%', background: '#ff6b35', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.5rem', color: 'white', flexShrink: 0 },
  name: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1.2rem', color: '#f0eeff' },
  email: { color: '#9090b0', fontSize: '0.9rem' },
  form: { background: '#12121a', border: '1px solid #2a2a3d', borderRadius: '12px', padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' },
  section: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem', color: '#f0eeff', paddingBottom: '8px', borderBottom: '1px solid #2a2a3d', marginTop: '8px' },
  label: { display: 'block', color: '#9090b0', fontSize: '0.85rem', marginBottom: '6px' },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
};
