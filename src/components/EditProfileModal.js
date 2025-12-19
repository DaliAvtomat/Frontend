import React from 'react';
import '../styles/chat/EditProfileModal.css';

const userAvatars = ['👤', '😊', '🎭', '🦊', '🐱', '🌟', '🚀', '🎮'];

function EditProfileModal({
  showEditProfile,
  onClose,
  editUsername,
  editAvatar,
  onUsernameChange,
  onAvatarChange,
  onSubmit
}) {
  if (!showEditProfile) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(e);
  };

  const isImage = (v) => typeof v === 'string' && v.startsWith('data:image');

  const handleAvatarFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Выберите изображение (PNG/JPG/WEBP)');
      return;
    }

    // (опционально) ограничение, чтобы localStorage не раздувался
    if (file.size > 400 * 1024) {
      alert('Файл слишком большой (макс ~400KB). Уменьшите изображение.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onAvatarChange(reader.result); // data:image/... base64
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="profile-modal-overlay" onClick={onClose}>
      <div className="profile-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="profile-close-btn" onClick={onClose}>×</button>

        <h2 className="profile-modal-title">
          Редактировать профиль
        </h2>

        <form onSubmit={handleSubmit}>
          <div className="profile-form-group">
            <label>Имя пользователя</label>
            <input
              type="text"
              placeholder="Введите имя пользователя"
              value={editUsername}
              onChange={(e) => onUsernameChange(e.target.value)}
              autoFocus
              maxLength={32}
            />
          </div>

          <div className="profile-form-group">
            <label>Выберите аватар (эмодзи)</label>
            <div className="profile-icons-grid">
              {userAvatars.map(avatar => (
                <div
                  key={avatar}
                  className={`profile-icon-option ${editAvatar === avatar ? 'selected' : ''}`}
                  onClick={() => onAvatarChange(avatar)}
                >
                  {avatar}
                </div>
              ))}
            </div>
          </div>

          <div className="profile-form-group">
            <label>Или загрузите аватар (PNG/JPG)</label>
            <input type="file" accept="image/*" onChange={handleAvatarFile} />
            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  border: '1px solid #e0e0e0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  background: '#fff'
                }}
              >
                {isImage(editAvatar)
                  ? <img src={editAvatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 24 }}>{editAvatar}</span>
                }
              </div>
              <div style={{ color: '#666', fontSize: 13 }}>
                Приложите картинку размером -   .
              </div>
            </div>
          </div>

          <div className="profile-form-actions">
            <button
              type="submit"
              className="profile-submit-btn"
              disabled={!editUsername.trim()}
            >
              Сохранить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditProfileModal;
