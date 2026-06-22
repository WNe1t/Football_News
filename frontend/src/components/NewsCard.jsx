import React from 'react';
import { Link } from 'react-router-dom';
import './NewsCard.css';

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
};

export default function NewsCard({ news, featured = false }) {
  const placeholder = `https://via.placeholder.com/800x450/003580/ffffff?text=${encodeURIComponent(news.title?.substring(0, 20) || 'Новость')}`;

  return (
    <Link to={`/news/${news.id}`} className={`news-card ${featured ? 'news-card--featured' : ''}`}>
      <img
        src={news.coverImageUrl || placeholder}
        alt={news.title}
        className="news-card-img"
        onError={(e) => { e.target.src = placeholder; }}
      />
      <div className="news-card-overlay" />
      <div className="news-card-body">
        <span className="news-card-date">
          <span className="material-icons">calendar_today</span>
          {formatDate(news.createdAt)}
        </span>
        <h3 className="news-card-title">{news.title}</h3>
        {featured && news.content && (
          <p className="news-card-excerpt">
            {news.content.substring(0, 120)}...
          </p>
        )}
      </div>
    </Link>
  );
}
