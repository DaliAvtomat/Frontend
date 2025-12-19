import React, { useEffect, useState } from 'react';
import '../styles/chat/ServerModals.css';
import { serverInviteAPI } from '../services/api';

const serverIcons = ['🎬', '📽️', '🎭', '🌟', '🎪', '🏆', '🎨', '🚀'];

function ServerModals({
  showCreateServer,
  onClose,
  editingServer,
  onUpdateServer,
  onCreateServer,
  onJoinServer
}) {
  const [activeModalTab, setActiveModalTab] = useState(editingServer ? 'edit' : 'create');
  const [newServerName, setNewServerName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('🎬');
  const [joinServerLink, setJoinServerLink] = useState('');
  const [serverAccessInfo, setServerAccessInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  const isImage = (v) => typeof v === 'string' && v.startsWith('data:image');

  // Инициализация данных
  useEffect(() => {
    if (!showCreateServer) return;

    if (editingServer) {
      setActiveModalTab('edit');
      setNewServerName(editingServer.name || '');
      setSelectedIcon(editingServer.icon || '🎬');
      // Загружаем информацию о access code
      if (editingServer.id) {
        fetchServerAccessInfo(editingServer.id);
      }
    } else {
      setActiveModalTab('create');
      setNewServerName('');
      setSelectedIcon('🎬');
      setServerAccessInfo(null);
    }
  }, [showCreateServer, editingServer]);

  const fetchServerAccessInfo = async (serverId) => {
    try {
      setLoading(true);
      const data = await serverInviteAPI.getServerAccessCode(serverId);
      if (data.success) {
        setServerAccessInfo(data);
      }
    } catch (error) {
      console.error('Error fetching access info:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleServerIconFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Выберите изображение (PNG/JPG/WEBP)');
      return;
    }

    if (file.size > 500 * 1024) {
      alert('Файл слишком большой (макс ~500KB). Уменьшите изображение.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setSelectedIcon(reader.result);
    reader.readAsDataURL(file);
  };

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    if (!newServerName.trim()) return;

    if (editingServer) {
      onUpdateServer(editingServer.id, { name: newServerName, icon: selectedIcon });
    } else {
      onCreateServer(newServerName, selectedIcon);
    }

    setNewServerName('');
    setSelectedIcon('🎬');
    onClose();
  };

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    if (!joinServerLink.trim()) return;

    onJoinServer(joinServerLink);
    setJoinServerLink('');
    onClose();
  };

  const handleRegenerateCode = async () => {
    if (!editingServer?.id) return;

    try {
      setLoading(true);
      const data = await serverInviteAPI.regenerateAccessCode(editingServer.id);
      if (data.success) {
        setServerAccessInfo(data);
        alert('✅ Новый код доступа сгенерирован!');
      }
    } catch (error) {
      console.error('Error regenerating code:', error);
      alert('Ошибка при генерации нового кода');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAccess = async () => {
    if (!editingServer?.id) return;

    try {
      setLoading(true);
      const data = await serverInviteAPI.toggleServerAccess(editingServer.id);
      if (data.success) {
        setServerAccessInfo(prev => ({
          ...prev,
          is_open: data.is_open
        }));
        alert(`✅ Сервер ${data.is_open ? 'открыт' : 'закрыт'} для новых участников`);
      }
    } catch (error) {
      console.error('Error toggling access:', error);
      alert('Ошибка при изменении доступа');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    if (!text) return;
    navigator.clipboard.writeText(text)
      .then(() => alert('✅ Скопировано в буфер обмена!'))
      .catch(err => console.error('Ошибка копирования:', err));
  };

  if (!showCreateServer) return null;

  return (
    <div className="server-modal-overlay" onClick={onClose}>
      <div className="server-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="server-close-btn" onClick={onClose}>×</button>

        <h2 className="server-modal-title">
          {editingServer ? 'Редактировать сервер' : 'Добавить сервер'}
        </h2>

        <div className="server-modal-tabs">
          <button
            className={`server-modal-tab ${activeModalTab === 'create' ? 'active' : ''} ${activeModalTab === 'edit' ? 'active' : ''}`}
            onClick={() => setActiveModalTab(editingServer ? 'edit' : 'create')}
          >
            {editingServer ? 'Основное' : 'Создать'}
          </button>
          <button
            className={`server-modal-tab ${activeModalTab === 'join' ? 'active' : ''}`}
            onClick={() => setActiveModalTab('join')}
            disabled={!!editingServer}
            title={editingServer ? 'Подключение недоступно при редактировании' : ''}
          >
            Подключиться
          </button>
          {editingServer && (
            <button
              className={`server-modal-tab ${activeModalTab === 'invite' ? 'active' : ''}`}
              onClick={() => setActiveModalTab('invite')}
            >
              Пригласить
            </button>
          )}
        </div>

        {/* Вкладка создания/редактирования */}
        {(activeModalTab === 'create' || activeModalTab === 'edit') && (
          <>
            <p className="server-modal-subtitle">
              {editingServer
                ? 'Внесите изменения в ваш сервер'
                : 'Создайте сервер для совместного просмотра фильмов. Вы будете администратором.'
              }
            </p>

            <form onSubmit={handleCreateSubmit}>
              <div className="server-form-group">
                <label>Название сервера</label>
                <input
                  type="text"
                  placeholder="Введите название сервера"
                  value={newServerName}
                  onChange={(e) => setNewServerName(e.target.value)}
                  autoFocus
                  maxLength={50}
                />
              </div>

              <div className="server-form-group">
                <label>Выберите иконку сервера (эмодзи)</label>
                <div className="server-icons-grid">
                  {serverIcons.map(icon => (
                    <div
                      key={icon}
                      className={`server-icon-option ${selectedIcon === icon ? 'selected' : ''}`}
                      onClick={() => setSelectedIcon(icon)}
                    >
                      {icon}
                    </div>
                  ))}
                </div>
              </div>

              <div className="server-form-group">
                <label>Или загрузите иконку (PNG/JPG)</label>
                <input type="file" accept="image/*" onChange={handleServerIconFile} />
                <div className="icon-preview">
                  <div className="icon-preview-container">
                    {isImage(selectedIcon)
                      ? <img src={selectedIcon} alt="server icon" />
                      : <span>{selectedIcon}</span>
                    }
                  </div>
                  <div className="icon-preview-text">
                    Приложите картинку размером до 500KB
                  </div>
                </div>
              </div>

              <div className="server-form-actions">
                <button
                  type="submit"
                  className="server-submit-btn"
                  disabled={!newServerName.trim() || loading}
                >
                  {loading ? 'Сохранение...' : (editingServer ? 'Сохранить' : 'Создать сервер')}
                </button>
              </div>
            </form>
          </>
        )}

        {/* Вкладка подключения */}
        {activeModalTab === 'join' && !editingServer && (
          <div className="join-server-form">
            <p className="server-modal-subtitle">
              Подключитесь к существующему серверу
            </p>

            <form onSubmit={handleJoinSubmit}>
              <div className="server-form-group">
                <label>Код доступа или ссылка</label>
                <div className="server-link-input">
                  <input
                    type="text"
                    placeholder="Введите код доступа (например: ABC123)"
                    value={joinServerLink}
                    onChange={(e) => setJoinServerLink(e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              <div className="server-join-info">
                <strong>Как получить код доступа?</strong><br />
                Попросите у администратора сервера код доступа.<br />
                Обычно это комбинация из 6 букв и цифр в верхнем регистре.
              </div>

              <div className="server-form-actions">
                <button
                  type="submit"
                  className="server-submit-btn"
                  disabled={!joinServerLink.trim() || loading}
                >
                  {loading ? 'Подключение...' : 'Подключиться'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Вкладка приглашения */}
        {activeModalTab === 'invite' && editingServer && (
          <div className="server-invite-section">
            <div className="invite-header">
              <h3>Пригласить участников</h3>
              <p>Поделитесь кодом доступа, чтобы пригласить друзей в ваш сервер</p>
            </div>

            {loading ? (
              <div className="loading-indicator">
                <div className="spinner"></div>
                <p>Загрузка информации...</p>
              </div>
            ) : (
              <>
                <div className="invite-code-display">
                  <div className="invite-code-label">Код доступа:</div>
                  <div className="invite-code-value">
                    {serverAccessInfo?.access_code || 'Не установлен'}
                  </div>
                  <div className="invite-code-actions">
                    <button 
                      className="copy-btn"
                      onClick={() => copyToClipboard(serverAccessInfo?.access_code)}
                      disabled={!serverAccessInfo?.access_code}
                    >
                      📋 Копировать код
                    </button>
                    <button 
                      className="copy-link-btn"
                      onClick={() => copyToClipboard(serverAccessInfo?.invite_link)}
                      disabled={!serverAccessInfo?.invite_link}
                    >
                      🔗 Копировать ссылку
                    </button>
                  </div>
                </div>

                <div className="invite-status">
                  <div className="status-item">
                    <span className="status-label">Статус:</span>
                    <span className={`status-value ${serverAccessInfo?.is_open ? 'open' : 'closed'}`}>
                      {serverAccessInfo?.is_open ? '🔓 Открыт' : '🔒 Закрыт'}
                    </span>
                  </div>
                  <div className="status-item">
                    <span className="status-label">Ссылка:</span>
                    <span className="status-link">
                      {serverAccessInfo?.invite_link || 'Не доступна'}
                    </span>
                  </div>
                </div>

                <div className="invite-actions">
                  <button 
                    className="regenerate-btn"
                    onClick={handleRegenerateCode}
                    disabled={loading}
                  >
                    🔄 Сгенерировать новый код
                  </button>
                  <button 
                    className="toggle-access-btn"
                    onClick={handleToggleAccess}
                    disabled={loading}
                  >
                    {serverAccessInfo?.is_open ? '🔒 Закрыть доступ' : '🔓 Открыть доступ'}
                  </button>
                </div>

                <div className="invite-info">
                  <p><strong>Как это работает:</strong></p>
                  <ul>
                    <li>Поделитесь кодом доступа с друзьями</li>
                    <li>Они смогут присоединиться через окно "Подключиться"</li>
                    <li>Или перейти по прямой ссылке</li>
                    <li>Вы можете в любой момент сменить код или закрыть доступ</li>
                  </ul>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ServerModals;