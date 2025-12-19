import React, { useState, useEffect, useRef } from 'react';
import { movieRouletteAPI } from '../services/api'; // Импортируем API для работы с рулеткой
import '../styles/chat/AddMovieModal.css';

function AddMovieModal({ show, onClose, onConfirm, initialValue = '', serverId }) {
  const [movieName, setMovieName] = useState(initialValue);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTimer, setSearchTimer] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const inputRef = useRef(null);
  
  // Сброс состояния при закрытии
  useEffect(() => {
    if (!show) {
      setMovieName('');
      setSelectedMovie(null);
      setSuggestions([]);
      setError(null);
      setIsSubmitting(false);
    } else {
      // Фокус на поле ввода при открытии
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  }, [show]);
  
  // Поиск фильмов в Kinopoisk при вводе
  const searchMovies = async (searchTerm) => {
    if (!searchTerm.trim() || searchTerm.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('authToken');
      const response = await fetch(
        `http://localhost:8000/api/movies/search?query=${encodeURIComponent(searchTerm.trim())}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.ok) {
        const movies = await response.json();
        console.log('🎬 Найдены фильмы:', movies);
        setSuggestions(movies);
        
        if (movies.length === 0) {
          setError('Фильмы не найдены. Попробуйте другой запрос.');
        }
      } else {
        throw new Error(`Ошибка сервера: ${response.status}`);
      }
    } catch (error) {
      console.error('❌ Ошибка поиска фильмов:', error);
      setError(`Ошибка соединения: ${error.message}`);
      
      // Fallback: тестовые данные
      setSuggestions([
        {
          id: 1,
          title: `${searchTerm} (тестовый)`,
          description: 'Пример фильма для тестирования',
          release_year: 2024,
          rating_kp: 7.5,
          duration: 120,
          poster_url: 'https://via.placeholder.com/300x450?text=Test',
          genres: ['Тестовый']
        }
      ]);
    } finally {
      setLoading(false);
    }
  };
  
  // Обработчик изменения ввода с debounce
  const handleInputChange = (e) => {
    const value = e.target.value;
    setMovieName(value);
    setSelectedMovie(null);
    
    // Очищаем предыдущий таймер
    if (searchTimer) {
      clearTimeout(searchTimer);
    }
    
    // Устанавливаем новый таймер для поиска через 500ms
    if (value.trim().length >= 2) {
      const timer = setTimeout(() => {
        searchMovies(value);
      }, 500);
      setSearchTimer(timer);
    } else {
      setSuggestions([]);
    }
  };
  
  // Очистка таймера при размонтировании
  useEffect(() => {
    return () => {
      if (searchTimer) {
        clearTimeout(searchTimer);
      }
    };
  }, [searchTimer]);
  
  // Обработка отправки формы - ДОБАВЛЯЕМ В РУЛЕТКУ
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedMovie) {
      setError('Пожалуйста, выберите фильм из списка');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      console.log('🎬 Добавляем фильм в рулетку:', selectedMovie);
      
      if (serverId && onConfirm) {
        // Если передан serverId и функция onConfirm, используем их
        await onConfirm(selectedMovie.title, selectedMovie);
      } else {
        // Иначе пробуем добавить через API
        const token = localStorage.getItem('authToken');
        const currentServer = localStorage.getItem('currentServer');
        
        if (currentServer) {
          const response = await fetch(
            `http://localhost:8000/api/servers/${currentServer}/roulette/suggest`,
            {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                name: selectedMovie.title,
                movie_data: selectedMovie
              })
            }
          );
          
          if (response.ok) {
            const result = await response.json();
            console.log('✅ Фильм добавлен в рулетку:', result);
            alert(`Фильм "${selectedMovie.title}" добавлен в рулетку!`);
          } else {
            throw new Error(`Ошибка сервера: ${response.status}`);
          }
        } else {
          throw new Error('Не выбран сервер');
        }
      }
      
      // Сброс формы после успешного добавления
      setMovieName('');
      setSelectedMovie(null);
      setSuggestions([]);
      onClose();
      
    } catch (error) {
      console.error('❌ Ошибка добавления фильма:', error);
      setError(`Ошибка добавления: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Выбор фильма из списка
  const handleSelectMovie = (movie) => {
    console.log('🎬 Выбран фильм:', movie);
    setSelectedMovie(movie);
    setMovieName(movie.title);
    setSuggestions([]);
    setError(null);
  };
  
  // Форматирование рейтинга
  const formatRating = (rating) => {
    return rating ? rating.toFixed(1) : '—';
  };
  
  // Форматирование продолжительности
  const formatDuration = (duration) => {
    if (!duration) return '—';
    const hours = Math.floor(duration / 60);
    const minutes = duration % 60;
    return hours > 0 ? `${hours}ч ${minutes}мин` : `${minutes}мин`;
  };
  
  if (!show) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="add-movie-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🎬 Поиск фильма на Кинопоиске</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <p className="modal-description">
            Введите название фильма для поиска на Кинопоиске. 
            Выберите фильм из результатов и добавьте его в рулетку.
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <div className="input-with-icon">
                <span className="input-icon">🔍</span>
                <input
                  ref={inputRef}
                  type="text"
                  className="movie-input"
                  placeholder="Например: Интерстеллар, Матрица, Пианист..."
                  value={movieName}
                  onChange={handleInputChange}
                  autoFocus
                />
              </div>
              
              {/* Индикатор загрузки */}
              {loading && (
                <div className="loading-indicator">
                  <span className="loader"></span> 
                  <span>Ищем на Кинопоиске...</span>
                </div>
              )}
              
              {/* Сообщение об ошибке */}
              {error && !selectedMovie && (
                <div className="error-message">
                  ⚠️ {error}
                </div>
              )}
              
              {/* Результаты поиска */}
              {suggestions.length > 0 && !selectedMovie && (
                <div className="suggestions-container">
                  <div className="suggestions-header">
                    <h4>Результаты поиска ({suggestions.length})</h4>
                    <small>Нажмите на фильм для выбора</small>
                  </div>
                  
                  <div className="suggestions-list">
                    {suggestions.map((movie, index) => (
                      <div
                        key={movie.id || index}
                        className="suggestion-item"
                        onClick={() => handleSelectMovie(movie)}
                      >
                        <div className="suggestion-poster">
                          {movie.poster_url && !movie.poster_url.includes('placeholder') ? (
                            <img 
                              src={movie.poster_url} 
                              alt={movie.title}
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.style.display = 'none';
                                e.target.parentElement.innerHTML = '<div class="poster-placeholder">🎬</div>';
                              }}
                            />
                          ) : (
                            <div className="poster-placeholder">🎬</div>
                          )}
                        </div>
                        
                        <div className="suggestion-info">
                          <div className="suggestion-title">
                            {movie.title}
                            {movie.original_title && movie.original_title !== movie.title && (
                              <span className="original-title">
                                ({movie.original_title})
                              </span>
                            )}
                          </div>
                          
                          <div className="suggestion-meta">
                            {movie.release_year && (
                              <span className="meta-item">
                                <span className="meta-icon">📅</span>
                                {movie.release_year}
                              </span>
                            )}
                            
                            {movie.rating_kp && (
                              <span className="meta-item">
                                <span className="meta-icon">⭐</span>
                                {formatRating(movie.rating_kp)}
                                <span className="meta-subtext">КП</span>
                              </span>
                            )}
                            
                            {movie.duration && (
                              <span className="meta-item">
                                <span className="meta-icon">⏱️</span>
                                {formatDuration(movie.duration)}
                              </span>
                            )}
                          </div>
                          
                          <div className="suggestion-genres">
                            {movie.genres && movie.genres.length > 0 ? (
                              movie.genres.slice(0, 3).map((genre, idx) => (
                                <span key={idx} className="genre-tag">
                                  {genre}
                                </span>
                              ))
                            ) : (
                              <span className="no-genres">Жанр не указан</span>
                            )}
                          </div>
                          
                          <div className="suggestion-description">
                            {movie.description && movie.description.length > 120 
                              ? `${movie.description.substring(0, 120)}...`
                              : movie.description || 'Описание отсутствует'
                            }
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Выбранный фильм */}
              {selectedMovie && (
                <div className="selected-movie">
                  <div className="selected-header">
                    <span className="selected-icon">✅</span>
                    Выбранный фильм
                  </div>
                  
                  <div className="selected-content">
                    <div className="selected-poster">
                      {selectedMovie.poster_url && !selectedMovie.poster_url.includes('placeholder') ? (
                        <img 
                          src={selectedMovie.poster_url} 
                          alt={selectedMovie.title}
                        />
                      ) : (
                        <div className="selected-poster-placeholder">🎬</div>
                      )}
                    </div>
                    
                    <div className="selected-details">
                      <div className="selected-title">
                        {selectedMovie.title}
                        {selectedMovie.original_title && selectedMovie.original_title !== selectedMovie.title && (
                          <span className="selected-original">
                            ({selectedMovie.original_title})
                          </span>
                        )}
                      </div>
                      
                      <div className="selected-meta">
                        {selectedMovie.release_year && (
                          <span className="meta-item">
                            <strong>Год:</strong> {selectedMovie.release_year}
                          </span>
                        )}
                        
                        {selectedMovie.rating_kp && (
                          <span className="meta-item">
                            <strong>Рейтинг КП:</strong> ⭐ {formatRating(selectedMovie.rating_kp)}
                          </span>
                        )}
                        
                        {selectedMovie.duration && (
                          <span className="meta-item">
                            <strong>Длительность:</strong> {formatDuration(selectedMovie.duration)}
                          </span>
                        )}
                        
                        {selectedMovie.genres && selectedMovie.genres.length > 0 && (
                          <span className="meta-item">
                            <strong>Жанры:</strong> {selectedMovie.genres.slice(0, 3).join(', ')}
                          </span>
                        )}
                      </div>
                      
                      <div className="selected-description">
                        <strong>Описание:</strong><br />
                        {selectedMovie.description || 'Описание отсутствует'}
                      </div>
                    </div>
                  </div>
                  
                  <div className="selected-actions">
                    <button
                      type="button"
                      className="change-movie-btn"
                      onClick={() => {
                        setSelectedMovie(null);
                        setMovieName('');
                        if (inputRef.current) {
                          inputRef.current.focus();
                        }
                      }}
                    >
                      ✏️ Изменить выбор
                    </button>
                    
                    <div className="selected-confirm">
                      <button
                        type="submit"
                        className="confirm-btn"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <span className="mini-loader"></span>
                            Добавляем...
                          </>
                        ) : (
                          '✅ Добавить в рулетку'
                        )}
                      </button>
                      {isSubmitting && (
                        <small className="submitting-hint">
                          Добавляем фильм "{selectedMovie.title}"...
                        </small>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Подсказка */}
            {!selectedMovie && !loading && suggestions.length === 0 && movieName.length > 0 && (
              <div className="search-hint">
                💡 Продолжайте вводить название фильма (минимум 2 символа)
              </div>
            )}
            
            {/* Кнопки действий - показываем только если фильм не выбран */}
            {!selectedMovie && (
              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={onClose}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="submit-btn"
                  disabled={!selectedMovie}
                >
                  Выберите фильм из списка
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default AddMovieModal;