import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getNewsList } from '../api';
import NewsCard from '../components/NewsCard';
import useWebSocket from '../hooks/useWebSocket';
import './NewsListPage.css';
import useRipple from '../hooks/useRipple';

export default function NewsListPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const ripple = useRipple();
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const fetchNews = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const res = await getNewsList(p, 12);
      setNews(res.data.content || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(page);
  }, [fetchNews, page]);

  const handleWsMessage = useCallback((msg) => {
    if (msg.type === 'NEW_NEWS' || msg.type === 'UPDATE_NEWS' || msg.type === 'DELETE_NEWS') {
      fetchNews(page);
    }
  }, [fetchNews, page]);

  useWebSocket(handleWsMessage);

  return (
    <div className="news-list-page">
      <div className="news-list-header">
        <nav className="breadcrumb">
          <Link to="/">
            <span className="material-icons">home</span>
            Главная
          </Link>
          <span className="material-icons">chevron_right</span>
          <span>Все новости</span>
        </nav>
        <h1>Все новости</h1>
      </div>

      {loading ? (
        <div className="news-list-grid">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 280, borderRadius: 12 }} />
          ))}
        </div>
      ) : news.length === 0 ? (
        <div className="empty-state">
          <span className="material-icons">newspaper</span>
          <p>Новостей пока нет</p>
        </div>
      ) : (
        <>
          <div className="news-list-grid">
            {news.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn ripple-host"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                <span className="material-icons">chevron_left</span>
              </button>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={`page-btn ripple-host ${page === i ? 'active' : ''}`} onPointerDown={ripple}
                  onClick={() => setPage(i)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                className="page-btn ripple-host"
                disabled={page === totalPages - 1}
                onClick={() => setPage(page + 1)}
              >
                <span className="material-icons">chevron_right</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
