import React, { useState } from 'react';
import '../styles/chat/RatedMoviesPanel.css';

function RatedMoviesPanel({ showRatedMovies, onClose, serverData, selectedServer, servers }) {
  const [activeServerTab, setActiveServerTab] = useState('all'); // 'all' или serverId
  const [sortBy, setSortBy] = useState('date');

  // Защита от undefined
  const safeServerData = serverData || {};
  
  // Собираем все фильмы и группируем по серверам
  const serverMovies = {};
  let allMovies = [];
  
  Object.keys(safeServerData).forEach(serverId => {
    const server = safeServerData[serverId];
    if (server && server.ratedMovies && Array.isArray(server.ratedMovies) && server.ratedMovies.length > 0) {
      // Находим имя сервера в массиве servers
      const serverInfo = servers?.find(s => s.id === serverId);
      const serverName = serverInfo?.name || `Сервер ${serverId.slice(-3)}`;
      
      serverMovies[serverId] = {
        name: serverName,
        icon: serverInfo?.icon || '🎬',
        movies: server.ratedMovies.map(movie => ({
          ...movie,
          serverId,
          serverName
        }))
      };
      
      allMovies = [...allMovies, ...serverMovies[serverId].movies];
    }
  });

  // Получаем список серверов с оценками для вкладок
  const serversWithRatings = Object.keys(serverMovies).map(serverId => ({
    id: serverId,
    name: serverMovies[serverId].name,
    icon: serverMovies[serverId].icon,
    count: serverMovies[serverId].movies.length
  }));

  // Получаем фильмы для активной вкладки
  const moviesToShow = activeServerTab === 'all' 
    ? allMovies 
    : (serverMovies[activeServerTab]?.movies || []);

  // Сортируем
  const sortedMovies = [...moviesToShow].sort((a, b) => {
    if (sortBy === 'rating') return b.rating - a.rating;
    if (sortBy === 'date') {
      // Безопасное сравнение дат
      const dateA = a.date ? new Date(a.date) : new Date(0);
      const dateB = b.date ? new Date(b.date) : new Date(0);
      return dateB - dateA;
    }
    if (sortBy === 'name') return a.name?.localeCompare(b.name || '') || 0;
    return 0;
  });

  // Статистика
  const totalRatings = allMovies.length;
  const avgRating = totalRatings > 0 
    ? (allMovies.reduce((sum, m) => sum + (m.rating || 0), 0) / totalRatings).toFixed(1)
    : '0.0';

  if (!showRatedMovies) return null;

  return (
    <div className="rated-movies-fullscreen">
      <div className="rmp-header">
        <div className="rmp-title">
          <h1>🎬 Все оцененные фильмы</h1>
          <p>Всего оценок: {totalRatings} • Средний рейтинг: {avgRating}/5</p>
        </div>
        <button className="rmp-close-btn" onClick={onClose}>
          ✕ Закрыть
        </button>
      </div>

      <div className="rmp-controls">
        {/* Вкладки серверов */}
        <div className="rmp-tabs">
          <button 
            className={`rmp-tab ${activeServerTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveServerTab('all')}
          >
            Все серверы ({allMovies.length})
          </button>
          
          {serversWithRatings.map(server => (
            <button
              key={server.id}
              className={`rmp-tab ${activeServerTab === server.id ? 'active' : ''}`}
              onClick={() => setActiveServerTab(server.id)}
            >
               {server.name} ({server.count})
            </button>
          ))}
        </div>

        <div className="rmp-sort">
          <span>Сортировка:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">По дате (новые)</option>
            <option value="rating">По рейтингу (высокий)</option>
            <option value="name">По названию (А-Я)</option>
          </select>
        </div>
      </div>

      <div className="rmp-movies-grid">
        {sortedMovies.length > 0 ? (
          sortedMovies.map((movie, index) => (
            <div key={movie.id || index} className="rmp-movie-card">
              <div className="rmp-card-top">
                <h3>{movie.name || 'Без названия'}</h3>
                <div className="rmp-rating-badge">⭐ {movie.rating || 0}/5</div>
              </div>
              
              <div className="rmp-card-info">
                <div className="rmp-meta">
                  <span className="rmp-user">👤 {movie.ratedBy || 'Неизвестно'}</span>
                  <span className="rmp-date">📅 {movie.date || 'Дата неизвестна'}</span>
                  {activeServerTab === 'all' && (
                    <span className="rmp-server">
                      {serverMovies[movie.serverId]?.icon || '🏠'} {movie.serverName}
                    </span>
                  )}
                </div>
                
                {movie.comment && (
                  <div className="rmp-comment">
                    <div className="rmp-comment-label">💬 Комментарий:</div>
                    <div className="rmp-comment-text">{movie.comment}</div>
                  </div>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rmp-empty-state">
            <div className="rmp-empty-icon">🎬</div>
            <h3>Нет оцененных фильмов</h3>
            <p>
              {activeServerTab === 'all' 
                ? 'Начните просмотр фильмов в любом сервере и ставьте оценки!' 
                : `В сервере "${serverMovies[activeServerTab]?.name}" еще нет оцененных фильмов`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default RatedMoviesPanel;