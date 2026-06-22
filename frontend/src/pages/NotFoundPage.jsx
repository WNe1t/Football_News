import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: '16px',
      color: '#666',
      textAlign: 'center',
      padding: '40px 20px',
    }}>
      <span className="material-icons" style={{ fontSize: '4rem', color: '#003580' }}>
        search_off
      </span>
      <h1 style={{ fontSize: '2rem', color: '#0a1628', margin: 0 }}>404 - Страница не найдена</h1>
      <p style={{ fontSize: '1rem', maxWidth: 400 }}>
        Запрошенная страница не существует или была удалена.
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          background: '#003580',
          color: 'white',
          padding: '10px 24px',
          borderRadius: '8px',
          textDecoration: 'none',
          fontWeight: '600',
          marginTop: '8px',
        }}
      >
        <span className="material-icons">home</span>
        На главную
      </Link>
    </div>
  );
}
