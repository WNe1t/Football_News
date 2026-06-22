import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createNews, updateNews, getNewsById } from '../api';
import useAuthStore from '../store/authStore';
import './AdminNewsForm.css';
import useRipple from '../hooks/useRipple';

export default function AdminNewsForm({ mode = 'create' }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuthStore();

  const [form, setForm] = useState({ title: '', content: '' });
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(mode === 'edit');
  const [error, setError] = useState('');
  const ripple = useRipple();

  useEffect(() => {
    if (!user || user.role !== 'ADMIN') {
      navigate('/');
    }
  }, [user, navigate]);


  useEffect(() => {
    if (mode === 'edit' && id) {
      const fetch = async () => {
        try {
          const res = await getNewsById(id);
          setForm({ title: res.data.title, content: res.data.content });
          if (res.data.coverImageUrl) setCoverPreview(res.data.coverImageUrl);
          if (res.data.imageUrls) setImagePreviews(res.data.imageUrls);
        } catch {
          navigate('/');
        } finally {
          setFetchLoading(false);
        }
      };
      fetch();
    }
  }, [mode, id, navigate]);

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setCoverImage(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleImagesChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    setImagePreviews(files.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Введите заголовок');
      return;
    }
    setLoading(true);
    setError('');

    const fd = new FormData();
    fd.append('title', form.title);
    fd.append('content', form.content);
    if (coverImage) fd.append('coverImage', coverImage);
    images.forEach((img) => fd.append('images', img));

    try {
      if (mode === 'create') {
        const res = await createNews(fd);
        navigate(`/news/${res.data.id}`);
      } else {
        await updateNews(id, fd);
        navigate(`/news/${id}`);
      }
    } catch (e) {
      setError('Ошибка при сохранении. Проверьте данные.');
      setLoading(false);
    }
  };

  if (fetchLoading) return (
    <div className="admin-form-wrap">
      <div className="skeleton" style={{ height: 60, marginBottom: 20 }} />
      <div className="skeleton" style={{ height: 200 }} />
    </div>
  );

  return (
    <div className="admin-form-page">
      <div className="admin-form-wrap">
        <div className="admin-form-header">
          <h1>{mode === 'create' ? 'Создать новость' : 'Редактировать новость'}</h1>
        </div>

        <form className="admin-form" onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Заголовок *</label>
            <input
              type="text"
              placeholder="Введите заголовок новости"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>


          <div className="form-group">
            <label>Текст новости</label>
            <textarea
              placeholder="Введите текст новости..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              rows={10}
            />
          </div>


          <div className="form-group">
            <label>Обложка</label>
            <div className="upload-area" onClick={() => document.getElementById('cover-input').click()}>
              {coverPreview ? (
                <div className="cover-preview">
                  <img src={coverPreview} alt="cover" />
                  <div className="cover-overlay">
                    <span className="material-icons">edit</span>
                    Изменить
                  </div>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <span className="material-icons">cloud_upload</span>
                  <p>Нажмите для загрузки обложки</p>
                  <span>JPG, PNG до 20MB</span>
                </div>
              )}
            </div>
            <input
              id="cover-input"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleCoverChange}
            />
          </div>


          <div className="form-group">
            <label>Дополнительные фотографии</label>
            <div className="images-upload-area" onClick={() => document.getElementById('images-input').click()}>
              {imagePreviews.length > 0 ? (
                <div className="images-grid-preview">
                  {imagePreviews.map((src, i) => (
                    <div key={i} className="img-preview-item">
                      <img src={src} alt={`img ${i}`} />
                    </div>
                  ))}
                  <div className="add-more-btn">
                    <span className="material-icons">add_photo_alternate</span>
                    Добавить ещё
                  </div>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <span className="material-icons">add_photo_alternate</span>
                  <p>Нажмите для добавления фотографий</p>
                  <span>Можно выбрать несколько файлов</span>
                </div>
              )}
            </div>
            <input
              id="images-input"
              type="file"
              accept="image/*"
              multiple
              style={{ display: 'none' }}
              onChange={handleImagesChange}
            />
          </div>

          {error && (
            <div className="form-error">
              <span className="material-icons">error</span>
              {error}
            </div>
          )}

          <div className="form-actions">
            <button type="button" className="btn-cancel ripple-host" onPointerDown={ripple} onClick={() => navigate(-1)}>
              Отмена
            </button>
            <button type="submit" className="btn-save ripple-host" onPointerDown={ripple} disabled={loading}>
              {loading ? 'Сохранение...' : mode === 'create' ? 'Опубликовать' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
