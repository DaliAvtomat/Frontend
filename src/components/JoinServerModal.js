// components/JoinServerModal.js
import React, { useState } from 'react';
import '../styles/chat/JoinServerModal.css';
import { serverInviteAPI } from '../services/api';

function JoinServerModal({ show, onClose, onJoinSuccess }) {
  const [accessCode, setAccessCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [serverInfo, setServerInfo] = useState(null);
  const [step, setStep] = useState('input'); // 'input', 'preview', 'success'

  const handleLookup = async (e) => {
    e.preventDefault();
    
    if (!accessCode.trim()) {
      setError('Введите код доступа');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await serverInviteAPI.getServerByAccessCode(accessCode.trim().toUpperCase());
      if (data.success) {
        setServerInfo(data.server);
        setStep('preview');
      }
    } catch (err) {
      setError('Сервер не найден. Проверьте код доступа.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await serverInviteAPI.joinServerByCode(accessCode.trim().toUpperCase());
      if (data.success) {
        setStep('success');
        setTimeout(() => {
          onJoinSuccess(data.server);
          onClose();
        }, 1500);
      }
    } catch (err) {
      setError(err.message || 'Ошибка при присоединении к серверу');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep('input');
    setServerInfo(null);
    setError('');
  };

  if (!show) return null;

  return (
    <div className="join-server-modal-overlay" onClick={onClose}>
      <div className="join-server-modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="join-server-close-btn" onClick={onClose}>×</button>

        <div className="join-server-header">
          <h2>Присоединиться к серверу</h2>
          <p>Введите код доступа, чтобы присоединиться к существующему серверу</p>
        </div>

        {step === 'input' && (
          <div className="join-server-input-section">
            <form onSubmit={handleLookup}>
              <div className="form-group">
                <label htmlFor="access-code">Код доступа</label>
                <div className="input-with-example">
                  <input
                    id="access-code"
                    type="text"
                    value={accessCode}
                    onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                    placeholder="Например: A1B2C3"
                    maxLength={7}
                    autoFocus
                  />
                  <div className="input-example">Пример: ABC123</div>
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={onClose}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="lookup-btn"
                  disabled={!accessCode.trim() || loading}
                >
                  {loading ? 'Поиск...' : 'Найти сервер'}
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'preview' && serverInfo && (
          <div className="join-server-preview">
            <div className="server-preview-card">
              <div className="server-icon-large">🎬</div>
              
              <div className="server-info">
                <h3>{serverInfo.name}</h3>
                <div className="server-details">
                  <div className="detail-item">
                    <span className="detail-label">Администратор:</span>
                    <span className="detail-value">{serverInfo.admin}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Участников:</span>
                    <span className="detail-value">{serverInfo.participants_count}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Статус:</span>
                    <span className={`status-badge status-${serverInfo.status}`}>
                      {serverInfo.status === 'collecting' && 'Набор участников'}
                      {serverInfo.status === 'watching' && 'Просмотр'}
                      {serverInfo.status === 'reviewing' && 'Оценка'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Создан:</span>
                    <span className="detail-value">
                      {new Date(serverInfo.created_at).toLocaleDateString('ru-RU')}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="preview-actions">
              <button
                type="button"
                className="back-btn"
                onClick={handleBack}
                disabled={loading}
              >
                ← Назад
              </button>
              <button
                type="button"
                className="join-btn"
                onClick={handleJoin}
                disabled={loading}
              >
                {loading ? 'Присоединение...' : 'Присоединиться'}
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="join-server-success">
            <div className="success-icon">✅</div>
            <h3>Успешно!</h3>
            <p>Вы успешно присоединились к серверу</p>
            <p>Перенаправление...</p>
          </div>
        )}

        <div className="join-server-help">
          <p>
            <strong>Где взять код доступа?</strong><br />
            Попросите у администратора сервера пригласительный код.
            Обычно это комбинация из 6 букв и цифр.
          </p>
        </div>
      </div>
    </div>
  );
}

export default JoinServerModal;