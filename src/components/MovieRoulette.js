import React, { useState, useEffect } from 'react';
import AddMovieModal from './AddMovieModal';
import '../styles/chat/MovieRoulette.css';

function MovieRoulette({ onMovieSelected, isAdmin, userRole, serverId }) {
  const [showAddMovieModal, setShowAddMovieModal] = useState(false);
  const [movieInput, setMovieInput] = useState('');
  const [suggestedMovies, setSuggestedMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Загружаем фильмы из рулетки
  useEffect(() => {
    const loadRouletteMovies = async () => {
      if (!serverId) return;
      
      setLoading(true);
      try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(
          `http://localhost:8000/api/servers/${serverId}/roulette/movies`,
          {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          }
        );
        
        if (response.ok) {
          const movies = await response.json();
          setSuggestedMovies(movies);
        }
      } catch (error) {
        console.error('❌ Ошибка загрузки фильмов рулетки:', error);
      } finally {
        setLoading(false);
      }
    };
    
    if (serverId) {
      loadRouletteMovies();
    }
  }, [serverId]);
  
  // Обработка добавления фильма через модальное окно
  const handleAddMovie = async (movieName, movieData) => {
    console.log('🎬 Добавляем фильм в рулетку:', { movieName, movieData, serverId });
    
    if (!serverId) {
      alert('Ошибка: не выбран сервер');
      return;
    }
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(
        `http://localhost:8000/api/servers/${serverId}/roulette/suggest`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: movieName,
            movie_data: movieData
          })
        }
      );
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Фильм добавлен:', result);
        
        // Обновляем список фильмов
        setSuggestedMovies(prev => [...prev, {
          name: movieName,
          suggested_by: result.suggested_by || 'Вы',
          movie_data: movieData
        }]);
        
        // Показываем уведомление
        alert(`Фильм "${movieName}" добавлен в рулетку!`);
        
        // Сбрасываем поле ввода
        setMovieInput('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.detail || `Ошибка: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Ошибка добавления фильма:', error);
      alert(`Ошибка: ${error.message}`);
    }
  };
  
  // При фокусе на поле ввода показываем модальное окно
  const handleInputFocus = (e) => {
    e.preventDefault();
    setShowAddMovieModal(true);
  };
  
  // Ручной вызов модалки
  const openAddMovieModal = () => {
    setShowAddMovieModal(true);
  };
  
  return (
    <div className="movie-roulette">
      <div className="roulette-header">
        <h2>🎲 Рулетка фильмов</h2>
        <p>Добавьте фильмы для случайного выбора</p>
        {serverId && (
          <p className="server-id-hint">Сервер ID: {serverId}</p>
        )}
      </div>
      
      {/* Форма добавления фильма */}
      <div className="add-movie-form">
        <div className="form-header">
          <h3>Предложить фильм</h3>
          <p>Введите название фильма для добавления в рулетку</p>
        </div>
        
        <div className="input-wrapper">
          <input
            type="text"
            className="movie-input"
            placeholder="Введите название фильма..."
            value={movieInput}
            onChange={(e) => setMovieInput(e.target.value)}
            onFocus={handleInputFocus}  // Показываем модалку при фокусе
            readOnly  // Делаем поле только для чтения, чтобы открывалась модалка
          />
          <button 
            className="add-btn"
            onClick={openAddMovieModal}
          >
            {loading ? 'Загрузка...' : 'Добавить'}
          </button>
        </div>
        
        <div className="form-tip">
          <span className="tip-icon">💡</span>
          Нажмите на поле ввода или кнопку "Добавить" чтобы открыть окно поиска фильма
        </div>
      </div>
      
      {/* Список добавленных фильмов */}
      <div className="movies-list">
        <h3>Фильмы в рулетке ({suggestedMovies.length})</h3>
        
        {loading ? (
          <div className="loading-movies">
            <div className="loader"></div>
            <p>Загрузка фильмов...</p>
          </div>
        ) : suggestedMovies.length === 0 ? (
          <div className="empty-list">
            <div className="empty-icon">🎬</div>
            <p>Пока нет фильмов в рулетке</p>
            <p className="empty-subtext">Добавьте первый фильм выше</p>
          </div>
        ) : (
          <div className="movies-grid">
            {suggestedMovies.map((movie, index) => (
              <div key={index} className="movie-card">
                <div className="movie-info">
                  <div className="movie-title">{movie.name || movie.title}</div>
                  <div className="movie-author">
                    Добавил: {movie.suggested_by || movie.suggestedBy || 'Неизвестно'}
                  </div>
                  {movie.movie_data?.rating_kp && (
                    <div className="movie-rating">
                      ⭐ {movie.movie_data.rating_kp.toFixed(1)}
                    </div>
                  )}
                </div>
                {isAdmin && (
                  <button className="remove-btn">×</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Кнопка запуска рулетки */}
      {isAdmin && suggestedMovies.length > 0 && (
        <div className="roulette-actions">
          <button 
            className="spin-btn"
            onClick={async () => {
              try {
                const token = localStorage.getItem('authToken');
                const response = await fetch(
                  `http://localhost:8000/api/servers/${serverId}/roulette/spin`,
                  {
                    method: 'POST',
                    headers: {
                      'Authorization': `Bearer ${token}`
                    }
                  }
                );
                
                if (response.ok) {
                  const result = await response.json();
                  console.log('✅ Результат рулетки:', result);
                  
                  if (result.selected_movie && onMovieSelected) {
                    onMovieSelected(result.selected_movie.name);
                  }
                  
                  alert(`Выбран фильм: ${result.selected_movie?.name || 'Неизвестно'}`);
                }
              } catch (error) {
                console.error('❌ Ошибка запуска рулетки:', error);
                alert('Ошибка запуска рулетки');
              }
            }}
          >
            🎲 Запустить рулетку
          </button>
          <p className="spin-hint">
            Выбранный фильм будет показан всем участникам
          </p>
        </div>
      )}
      
      {/* Модальное окно добавления фильма */}
      <AddMovieModal
        show={showAddMovieModal}
        onClose={() => setShowAddMovieModal(false)}
        onConfirm={handleAddMovie}
        initialValue={movieInput}
        serverId={serverId}
      />
    </div>
  );
}

export default MovieRoulette;