import React, { useState } from 'react';
import '../styles/chat/TopProfilePanel.css';

function TopProfilePanel({
  user,
  onLogout,
  onShowRatedMovies,
  showRatedMovies,
  onEditProfile,
  isAdmin
}) {
  const [showUserMenu, setShowUserMenu] = useState(false);

  const isImage = (v) => typeof v === 'string' && v.startsWith('data:image');

  return (
    <div className="top-profile-panel">
      <div className="top-panel-left"></div>

      <div className="top-panel-right">
        <button
          className="rated-movies-toggle"
          onClick={onShowRatedMovies}
        >
          📊 Все оценки
        </button>

        <div
          className="user-profile"
          onClick={(e) => {
            e.stopPropagation();
            setShowUserMenu(!showUserMenu);
          }}
        >
          <div className="user-info">
            <div className="username">
              {user.username}
              {isAdmin && <span className="role-badge">👑</span>}
            </div>
            <div className="user-status">
              <span className={`status-dot status-${user.status}`}></span>
              {user.status === 'online' && 'Online'}
              {user.status === 'idle' && 'Idle'}
              {user.status === 'dnd' && 'Do Not Disturb'}
              {user.status === 'offline' && 'Offline'}
            </div>
          </div>

          <div className="user-avatar">
            {isImage(user.avatar)
              ? <img src={user.avatar} alt="avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', display: 'block' }} />
              : user.avatar
            }
          </div>

          {showUserMenu && (
            <div className="user-context-menu">
              <div className="menu-item" onClick={() => {
                onEditProfile();
                setShowUserMenu(false);
              }}>
                ✏️ Редактировать профиль
              </div>
              <div className="menu-item divider"></div>
              <div className="menu-item logout" onClick={onLogout}>
                🚪 Выйти
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TopProfilePanel;
