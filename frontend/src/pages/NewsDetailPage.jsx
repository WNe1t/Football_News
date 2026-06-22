import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getNewsById, deleteNews } from '../api';
import useAuthStore from '../store/authStore';
import './NewsDetailPage.css';
import useRipple from '../hooks/useRipple';

const formatDate = (d) => {
  if (!d) return '';
  const str = d.includes('Z') || d.includes('+') ? d : d + 'Z';
  const date = new Date(str);
  return date.toLocaleString('ru-RU', {
    timeZone: 'Europe/Samara',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function NewsDetailPage() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const { user }   = useAuthStore();
  const isAdmin    = user?.role === 'ADMIN';
  const ripple = useRipple();

  const [news,        setNews]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [deleting,    setDeleting]    = useState(false);
  const [selectedImg, setSelectedImg] = useState(null);


  const fetchNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getNewsById(id);
      setNews(res.data);
    } catch (e) {
      console.error('Failed to load news:', e);
      setError('Не удалось загрузить новость. Попробуйте обновить страницу.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);


  const handleRetry = () => {
    fetchNews();
  };

  const handleDelete = async () => {
    if (!window.confirm('Удалить эту новость?')) return;
    setDeleting(true);
    try {
      await deleteNews(id);
      navigate('/');
    } catch {
      alert('Ошибка при удалении');
      setDeleting(false);
    }
  };

  if (loading) return (
    <div className="detail-loading">
      <div className="skeleton" style={{ height: 420, borderRadius: 16, marginBottom: 32 }} />
      <div className="skeleton" style={{ height: 32, width: '60%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 18, marginBottom: 10 }} />
      <div className="skeleton" style={{ height: 18, width: '80%', marginBottom: 10 }} />
    </div>
  );

  if (error) return (
    <div className="detail-loading">
      <div className="skeleton" style={{ height: 420, borderRadius: 16, marginBottom: 32 }} />
      <div className="skeleton" style={{ height: 32, width: '60%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 18, marginBottom: 10 }} />
      <div className="skeleton" style={{ height: 18, width: '80%', marginBottom: 10 }} />
    </div>
  );

  if (!news) return null;

  return (
    <div className="detail-page">
      <div className="detail-container">
        <nav className="breadcrumb">
          <Link to="/">
            <span className="material-icons">home</span>
            Главная
          </Link>
          <span className="material-icons">chevron_right</span>
          <span>Новость</span>
        </nav>


        {news.coverImageUrl && (
          <div className="detail-cover">
            <img src={news.coverImageUrl} alt={news.title} />
          </div>
        )}

        <article className="detail-article">
          <div className="detail-meta">
            <span className="detail-date">
              {formatDate(news.createdAt)}
            </span>
          </div>

          <h1 className="detail-title">{news.title}</h1>

          {news.content && (
            <div className="detail-content">
              {news.content.split('\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}

          {news.imageUrls && news.imageUrls.length > 0 && (
            <div className="detail-gallery">
              <h3>Фотогалерея</h3>
              <div className="gallery-grid">
                {news.imageUrls.map((url, i) => (
                  <div key={i} className="gallery-item" onClick={() => setSelectedImg(url)}>
                    <img src={url} alt={`фото ${i + 1}`} />
                    <div className="gallery-zoom">
                      <span className="material-icons">zoom_in</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isAdmin && (
            <div className="detail-actions">
              <Link to={`/admin/edit/${news.id}`} className="btn-edit ripple-host" onPointerDown={ripple}>
                <span className="material-icons">edit</span>
                Редактировать
              </Link>
              <button className="btn-delete ripple-host" onClick={handleDelete} onPointerDown={ripple} disabled={deleting}>
                <span className="material-icons">delete</span>
                {deleting ? 'Удаление...' : 'Удалить'}
              </button>
            </div>
          )}
        </article>
      </div>

      {selectedImg && (
        <div className="lightbox" onClick={() => setSelectedImg(null)}>
          <button className="lightbox-close ripple-host" onPointerDown={ripple}>
            <span className="material-icons">close</span>
          </button>
          <img src={selectedImg} alt="full" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
