import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';
import { loginAsAdmin, loginAsGuest } from '../api';
import useRipple from '../hooks/useRipple';
import './Header.css';

export default function Header() {
  const { user, setAuth, logout } = useAuthStore();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [tab, setTab] = useState('guest');
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isAdmin = user?.role === 'ADMIN';
  const ripple = useRipple();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAsAdmin(form.username, form.password);
      setAuth(res.data.token, { username: res.data.username, role: res.data.role });
      setShowModal(false);
      navigate('/');
    } catch {
      setError('Неверный логин или пароль');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestEnter = async () => {
    setLoading(true);
    try {
      const res = await loginAsGuest();
      setAuth(res.data.token, { username: res.data.username || 'Гость', role: 'GUEST' });
      setShowModal(false);
      navigate('/');
    } catch {
      setAuth('guest-token', { username: 'Гость', role: 'GUEST' });
      setShowModal(false);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const openModal = () => {
    setTab('login');
    setForm({ username: '', password: '' });
    setError('');
    setShowModal(true);
  };

  return (
    <>
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="header-logo">
            <div className="logo-icon">КС</div>
            <span className="logo-text">Крылья Советов</span>
          </Link>

          <nav className="header-nav">
            <Link to="/" className="nav-link ripple-host" onPointerDown={ripple}>
              Главная
            </Link>
            <Link to="/news" className="nav-link ripple-host" onPointerDown={ripple}>
              Новости
            </Link>
            {isAdmin && (
              <Link to="/admin/create" className="nav-link nav-link--admin ripple-host" onPointerDown={ripple}>
                Создать новость
              </Link>
            )}
          </nav>

          <div className="header-right">
            {user ? (
              <div className="user-info">
                <div className="user-details">
                  <span className="user-role">
                    {isAdmin ? 'Администратор' : 'Гость'}
                  </span>
                </div>
                <button className="btn-logout ripple-host" onClick={handleLogout} title="Выйти" onPointerDown={ripple}>
                  <span className="material-icons">logout</span>
                </button>
              </div>
            ) : (
              <button className="btn-enter ripple-host" onClick={openModal} onPointerDown={ripple}>
                <span className="material-icons">login</span>
                Войти
              </button>
            )}
          </div>
        </div>
      </header>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close ripple-host" onClick={() => setShowModal(false)} onPointerDown={ripple}>
              <span className="material-icons">close</span>
            </button>

            <div className="modal-header">
              <div className="modal-logo">КС</div>
              <h2>Вход на сайт</h2>
            </div>

            <div className="modal-tabs">
              <button
                className={`modal-tab ripple-host ${tab === 'login' ? 'active' : ''}`}
                onClick={() => { setTab('login'); setError(''); }}
                onPointerDown={ripple}
              >
                <span className="material-icons">person_outline</span>
                Вход
              </button>
              <button
                className={`modal-tab ripple-host ${tab === 'guest' ? 'active' : ''}`}
                onClick={() => { setTab('guest'); setError(''); }}
                onPointerDown={ripple}
              >
                <span className="material-icons">visibility</span>
                Гость
              </button>
            </div>

            {tab === 'guest' && (
              <div className="guest-section">
                <div className="guest-card">
                  <div className="guest-card-text">
                    <strong>Гостевой доступ</strong>
                    <span>Читайте новости клуба без регистрации</span>
                  </div>
                </div>

                <button
                  className="btn-primary btn-guest ripple-host"
                  onClick={handleGuestEnter}
                  disabled={loading}
                  onPointerDown={ripple}
                >
                  {loading ? 'Входим' : 'Войти как гость'}
                </button>
              </div>
            )}

            {tab === 'login' && (
              <form className="modal-form" onSubmit={handleLogin}>
                <div className="field">
                  <label>Логин</label>
                  <div className="input-wrap">
                    <span className="material-icons">person</span>
                    <input
                      type="text"
                      placeholder="Введите логин"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      required
                      autoFocus
                    />
                  </div>
                </div>
                <div className="field">
                  <label>Пароль</label>
                  <div className="input-wrap">
                    <span className="material-icons">lock</span>
                    <input
                      type="password"
                      placeholder="Введите пароль"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                </div>
                {error && <div className="modal-error">{error}</div>}
                <div className="modal-hint">
                  <span className="material-icons">info</span>
                  Тест: admin / admin123
                </div>
                <button type="submit" className="btn-primary ripple-host" disabled={loading} onPointerDown={ripple}>
                  {loading ? 'Вход...' : 'Войти'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
