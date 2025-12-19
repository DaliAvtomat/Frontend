// components/JoinByLinkPage.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { serverInviteAPI } from '../services/api';
import '../styles/home/JoinByLinkPage.css';

function JoinByLinkPage() {
  const { accessCode } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [serverInfo, setServerInfo] = useState(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const fetchServerInfo = async () => {
      if (!accessCode) {
        setError('Код доступа не указан');
        setLoading(false);
        return;
      }

      try {
        const data = await serverInviteAPI.getServerByAccessCode(accessCode.toUpperCase());
        if (data.success) {
          setServerInfo(data.server);
        } else {
          setError('Сервер не найден');
        }
      } catch (err) {
        setError(err.message || 'Сервер не найден или код доступа неверный');
      } finally {
        setLoading(false);
      }
    };

    fetchServerInfo();
  }, [accessCode]);

  const handleJoin = async () => {
    setJoining(true);
    try {
      const data = await serverInviteAPI.joinServerByCode(accessCode.toUpperCase());
      if (data.success) {
        // Сохраняем информацию о присоединенном сервере
        localStorage.setItem('joinedServer', JSON.stringify(data.server));
        // Перенаправляем в приложение
        navigate('/app', { 
          state: { 
            newlyJoinedServer: data.server,
            message: `Вы присоединились к серверу "${data.server.name}"`
          } 
        });
      }
    } catch (err) {
      setError(err.message || 'Ошибка при присоединении');
    } finally {
      setJoining(false);
    }
  };

  const handleGoHome = () => {
    navigate('/app');
  };

  if (loading) {
    return (
      <div className="join-page-loading">
        <div className="spinner"></div>
        <p>Загрузка информации о сервере...</p>
      </div>
    );
  }

  return (
    <div className="join-by-link-page">
      <div className="join-container">
        <div className="join-header">
          <h1>🎬 Присоединение к серверу</h1>
        </div>

        {error ? (
          <div className="join-error">
            <div className="error-icon">❌</div>
            <h2>Ошибка</h2>
            <p>{error}</p>
            <div className="error-actions">
              <button 
                className="home-btn"
                onClick={handleGoHome}
              >
                Вернуться в приложение
              </button>
              <button 
                className="try-again-btn"
                onClick={() => window.location.reload()}
              >
                Попробовать снова
              </button>
            </div>
          </div>
        ) : serverInfo ? (
          <div className="server-join-card">
            <div className="server-icon">🎬</div>
            <h2>{serverInfo.name}</h2>
            
            <div className="server-details">
              <div className="detail">
                <span className="label">Администратор:</span>
                <span className="value">{serverInfo.admin}</span>
              </div>
              <div className="detail">
                <span className="label">Участников:</span>
                <span className="value">{serverInfo.participants_count}</span>
              </div>
              <div className="detail">
                <span className="label">Статус:</span>
                <span className={`status status-${serverInfo.status}`}>
                  {serverInfo.status === 'collecting' && 'Набор участников'}
                  {serverInfo.status === 'watching' && 'Просмотр'}
                  {serverInfo.status === 'reviewing' && 'Оценка'}
                  {serverInfo.status === 'finished' && 'Завершен'}
                  {serverInfo.status === 'roulette' && 'Выбор фильма'}
                </span>
              </div>
              <div className="detail">
                <span className="label">Создан:</span>
                <span className="value">
                  {new Date(serverInfo.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
            </div>

            <button
              className="join-server-btn"
              onClick={handleJoin}
              disabled={joining || !serverInfo.is_open}
            >
              {joining ? 'Присоединение...' : 'Присоединиться к серверу'}
            </button>

            {!serverInfo.is_open && (
              <p className="closed-message">
                ⚠️ Сервер закрыт для новых участников
              </p>
            )}
          </div>
        ) : null}

        <div className="join-footer">
          <p>
            Вы были приглашены присоединиться к этому серверу.<br />
            После присоединения вы сможете смотреть фильмы вместе с участниками.
          </p>
          <button 
            className="cancel-btn"
            onClick={handleGoHome}
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
}

export default JoinByLinkPage;