import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getNewsList } from '../api';
import NewsCard from '../components/NewsCard';
import useWebSocket from '../hooks/useWebSocket';
import useRipple from '../hooks/useRipple';
import './HomePage.css';

const HERO_IMAGES = [
  '/images/1.jpg',
  '/images/2.jpg',
  '/images/3.jpg',
  '/images/4.jpg',
  '/images/5.jpg',
];

export default function HomePage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [heroIndex, setHeroIndex] = useState(0);
  const [toast, setToast] = useState(null);
  const ripple = useRipple();

  const fetchNews = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const res = await getNewsList(p, 9);
      setNews(res.data.content || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNews(page); }, [fetchNews, page]);

  useEffect(() => {
    const t = setInterval(() => {
      setHeroIndex((i) => (i + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(t);
  }, []);

  const handleWsMessage = useCallback((msg) => {
    if (msg.type === 'NEW_NEWS') {
      setToast('Опубликована новая новость!');
      setTimeout(() => setToast(null), 4000);
      fetchNews(0);
      setPage(0);
    } else if (msg.type === 'UPDATE_NEWS' || msg.type === 'DELETE_NEWS') {
      fetchNews(page);
    }
  }, [fetchNews, page]);

  useWebSocket(handleWsMessage);

  const featured = news[0];
  const rest = news.slice(1);

  return (
    <div className="home-page">
      <section className="hero">
        {HERO_IMAGES.map((src, i) => (
          <div key={i} className={`hero-slide ${i === heroIndex ? 'active' : ''}`}>
            <img src={src} alt="" onError={(e) => { e.target.style.display = 'none'; }} />
          </div>
        ))}
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="hero-content-inner">
            <h1>Крылья Советов</h1>
            <p>Новости, матчи, команда - всё о любимом клубе</p>
            <Link to="/news" className="hero-btn ripple-host" onPointerDown={ripple}>
              Читать новости
            </Link>
          </div>
        </div>
        <div className="hero-dots">
          {HERO_IMAGES.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ripple-host ${i === heroIndex ? 'active' : ''}`}
              onClick={() => setHeroIndex(i)}
              onPointerDown={ripple}
            />
          ))}
        </div>
      </section>

      {toast && (
        <div className="toast">
          <span className="material-icons">notifications</span>
          {toast}
        </div>
      )}

      <section className="news-section">
        <div className="section-header">
          <div className="section-title">
            <div className="section-title-bar" />
            <h2>Новости и медиа</h2>
          </div>
          <Link to="/news" className="see-all ripple-host" onPointerDown={ripple}>
            Все новости
          </Link>
        </div>

        {loading ? (
          <div className="news-grid-loading">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 280, borderRadius: 14 }} />
            ))}
          </div>
        ) : news.length === 0 ? (
          <div className="empty-state">
            <span className="material-icons">newspaper</span>
            <p>Новостей пока нет</p>
          </div>
        ) : (
          <>
            {featured && (
              <div className="news-featured-row">
                <div className="news-featured-main">
                  <NewsCard news={featured} featured />
                </div>
                <div className="news-featured-side">
                  {rest.slice(0, 2).map((n) => (
                    <NewsCard key={n.id} news={n} />
                  ))}
                </div>
              </div>
            )}

            {rest.length > 2 && (
              <div className="news-grid">
                {rest.slice(2).map((n) => (
                  <NewsCard key={n.id} news={n} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn ripple-host" disabled={page === 0} onClick={() => setPage(page - 1)} onPointerDown={ripple}>
                  <span className="material-icons">chevron_left</span>
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`page-btn ripple-host ${page === i ? 'active' : ''}`}
                    onClick={() => setPage(i)}
                    onPointerDown={ripple}
                  >
                    {i + 1}
                  </button>
                ))}
                <button className="page-btn ripple-host" disabled={page === totalPages - 1} onClick={() => setPage(page + 1)} onPointerDown={ripple}>
                  <span className="material-icons">chevron_right</span>
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
