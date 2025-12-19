// components/MoviePlayer.js
import React, { useState, useEffect } from 'react';
import '../styles/chat/MoviePlayer.css';

function MoviePlayer({ movie, onFinishMovie, isAdmin, selectedMovie }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPlayerReady, setIsPlayerReady] = useState(false);

  // Определяем, нужно ли искать фильм на Kinopoisk
  const [shouldSearchMovie, setShouldSearchMovie] = useState(false);

  // Функция для поиска фильма в Kinopoisk
  const searchMovieOnKinopoisk = async (movieTitle) => {
    try {
      console.log(`🔍 Ищем фильм на Kinopoisk: ${movieTitle}`);
      const response = await fetch(`http://localhost:8000/api/movies/search?query=${encodeURIComponent(movieTitle)}`);
      if (!response.ok) throw new Error('Ошибка поиска');
      
      const movies = await response.json();
      if (movies && movies.length > 0) {
        console.log(`✅ Найден фильм: ${movies[0].title}`);
        return movies[0];
      }
    } catch (error) {
      console.error('❌ Ошибка поиска фильма:', error);
    }
    return null;
  };

  // Инициализация плеера
  const initializeUniversalPlayer = () => {
    console.log('🎬 Инициализация универсального видеоплеера');
    
    // Создаем скрипты для универсального плеера
    const plyrScript = document.createElement('script');
    plyrScript.src = 'https://cdn.plyr.io/3.7.8/plyr.js';
    plyrScript.onload = () => {
      console.log('✅ Plyr загружен');
      
      const hlsScript = document.createElement('script');
      hlsScript.src = 'https://cdn.jsdelivr.net/npm/hls.js@1.4.10/dist/hls.min.js';
      hlsScript.onload = () => {
        console.log('✅ HLS загружен');
        
        // Добавляем CSS
        const plyrCSS = document.createElement('link');
        plyrCSS.rel = 'stylesheet';
        plyrCSS.href = 'https://cdn.plyr.io/3.7.8/plyr.css';
        document.head.appendChild(plyrCSS);
        
        setIsPlayerReady(true);
      };
      document.body.appendChild(hlsScript);
    };
    document.body.appendChild(plyrScript);
  };

  // Загружаем плеер при монтировании
  useEffect(() => {
    initializeUniversalPlayer();
    return () => {
      // Очистка при размонтировании
      const playerDiv = document.getElementById('universalPlayer');
      if (playerDiv) {
        playerDiv.innerHTML = '';
      }
    };
  }, []);

  // Когда плеер готов и есть фильм, пытаемся найти его на Kinopoisk
  useEffect(() => {
    if (isPlayerReady && movie && !selectedMovie) {
      console.log(`🎥 Готовим плеер для фильма: ${movie}`);
      setShouldSearchMovie(true);
    }
  }, [isPlayerReady, movie, selectedMovie]);

  // Поиск фильма когда это нужно
  useEffect(() => {
    if (shouldSearchMovie && movie) {
      const findMovie = async () => {
        const movieData = await searchMovieOnKinopoisk(movie);
        if (movieData) {
          // Создаем универсальный плеер с найденным фильмом
          createUniversalPlayer(movieData);
        } else {
          // Если не нашли на Kinopoisk, создаем плеер без предзагрузки
          createUniversalPlayer(null);
        }
        setShouldSearchMovie(false);
      };
      findMovie();
    }
  }, [shouldSearchMovie, movie]);

  // Создание универсального плеера
  const createUniversalPlayer = (movieData) => {
    const playerContainer = document.getElementById('universalPlayerContainer');
    if (!playerContainer) return;

    // Очищаем контейнер
    playerContainer.innerHTML = '';

    // Создаем HTML структуру универсального плеера
    const playerHTML = `
      <div class="universal-player-wrapper">
        <div class="universal-player-header">
          <h3>🎬 Универсальный видеоплеер</h3>
          <p class="movie-title">${movie || 'Совместный просмотр'}</p>
          ${movieData ? `
            <div class="movie-info">
              <p>🎞️ ${movieData.title} (${movieData.release_year || 'год неизвестен'})</p>
              ${movieData.rating_kp ? `<p>⭐ Рейтинг Кинопоиска: ${movieData.rating_kp}/10</p>` : ''}
              ${movieData.duration ? `<p>⏱️ Длительность: ${Math.floor(movieData.duration / 60)} мин</p>` : ''}
            </div>
          ` : ''}
        </div>

        <div class="player-section">
          <div class="input-section">
            <div class="input-group">
              <input type="text" id="videoUrl" 
                     placeholder="Вставьте ссылку на видео (YouTube, VK, Rutube, MP4 и др.)" 
                     value="${movieData?.webUrl ? movieData.webUrl : ''}">
              <button id="playBtn"><i class="fas fa-play"></i> Смотреть</button>
            </div>
            <div class="examples">
              <p>Примеры ссылок:</p>
              <div class="example-links">
                <span class="example" data-url="https://www.youtube.com/watch?v=dQw4w9WgXcQ">YouTube</span>
                <span class="example" data-url="https://vk.com/video-34232393_456239777">VK</span>
                <span class="example" data-url="https://rutube.ru/video/cb2fdff4b8c5b2d5a1d4d4d4d4d4d4d4/">Rutube</span>
                <span class="example" data-url="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4">MP4 Пример</span>
              </div>
            </div>
          </div>

          <div class="video-container">
            <div id="playerWrapper">
              <div id="videoPlaceholder">
                <i class="fas fa-film"></i>
                <p>Вставьте ссылку на видео и нажмите "Смотреть"</p>
              </div>
              <div class="plyr__video-embed" id="player"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    playerContainer.innerHTML = playerHTML;

    // Инициализируем универсальный плеер
    if (window.videoPlayer) {
      window.videoPlayer.destroyPlayer();
    }

    // Создаем глобальный объект плеера
    window.videoPlayer = {
      player: null,
      isLoading: false,

      initializePlyr(selector) {
        const player = new Plyr(selector, {
          autoplay: false,
          muted: false,
          quality: {
            default: 720,
            options: [4320, 2880, 2160, 1440, 1080, 720, 576, 480, 360, 240]
          },
          keyboard: { focused: true, global: true },
          tooltips: { controls: true, seek: true }
        });
        
        this.player = player;
        return player;
      },

      destroyPlayer() {
        if (this.player && typeof this.player.destroy === 'function') {
          this.player.destroy();
        }
        this.player = null;
      },

      showNotification(message, type = 'success') {
        console.log(`🔔 ${message}`);
        // Можно добавить уведомление в UI
      },

      loadYouTube(url) {
        const videoId = this.extractYouTubeId(url);
        if (!videoId) throw new Error('Неверная ссылка YouTube');
        
        const embedUrl = `https://www.youtube.com/embed/${videoId}?origin=${window.location.origin}&enablejsapi=1`;
        
        const playerDiv = document.getElementById('player');
        playerDiv.innerHTML = `
          <div class="plyr__video-embed" id="plyr-youtube">
            <iframe 
              src="${embedUrl}"
              allowfullscreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            ></iframe>
          </div>
        `;
        
        this.initializePlyr('#plyr-youtube');
      },

      loadVKVideo(url) {
        const videoId = this.extractVKId(url);
        if (!videoId) throw new Error('Неверная ссылка VK');
        
        const [ownerId, videoIdNum] = videoId.split('_');
        const playerDiv = document.getElementById('player');
        playerDiv.innerHTML = `
          <div class="plyr__video-embed" id="plyr-vk">
            <iframe 
              src="https://vkvideo.ru/video_ext.php?oid=${ownerId}&id=${videoIdNum}&hash="
              allowfullscreen
              allow="autoplay; encrypted-media"
            ></iframe>
          </div>
        `;
        
        this.initializePlyr('#plyr-vk');
      },

      extractYouTubeId(url) {
        const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[7].length == 11) ? match[7] : null;
      },

      extractVKId(url) {
        const regExp = /vkvideo\.ru\/.*video(-?\d+_\d+)/;
        const match = url.match(regExp);
        return match ? match[1] : null;
      },

      loadVideo() {
        const url = document.getElementById('videoUrl').value.trim();
        if (!url) {
          this.showNotification('Пожалуйста, введите ссылку на видео', 'error');
          return;
        }

        const urlLower = url.toLowerCase();
        
        try {
          // Определяем тип видео
          if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) {
            this.loadYouTube(url);
          } else if (urlLower.includes('vkvideo.ru') || urlLower.includes('vkvideo.ru')) {
            this.loadVKVideo(url);
          } else if (urlLower.match(/\.(mp4|webm|ogg|mov|avi|mkv|flv|wmv|m3u8)(\?.*)?$/i)) {
            // Прямое видео
            const playerDiv = document.getElementById('player');
            playerDiv.innerHTML = `
              <video id="plyr-direct" playsinline controls>
                <source src="${url}" type="video/mp4">
                Ваш браузер не поддерживает видео
              </video>
            `;
            this.initializePlyr('#plyr-direct');
          } else {
            throw new Error('Тип видео не поддерживается');
          }

          this.showNotification('Видео загружено!');
          document.getElementById('videoPlaceholder').style.display = 'none';
        } catch (error) {
          this.showNotification(error.message, 'error');
        }
      }
    };

    // Добавляем обработчики событий
    setTimeout(() => {
      const playBtn = document.getElementById('playBtn');
      const videoUrlInput = document.getElementById('videoUrl');
      const exampleLinks = document.querySelectorAll('.example');

      if (playBtn) {
        playBtn.addEventListener('click', () => window.videoPlayer.loadVideo());
      }

      if (videoUrlInput) {
        videoUrlInput.addEventListener('keypress', (e) => {
          if (e.key === 'Enter') window.videoPlayer.loadVideo();
        });
      }

      if (exampleLinks) {
        exampleLinks.forEach(example => {
          example.addEventListener('click', (e) => {
            const url = e.target.getAttribute('data-url');
            document.getElementById('videoUrl').value = url;
            window.videoPlayer.loadVideo();
          });
        });
      }
    }, 100);
  };

  // Обработка завершения просмотра
  const handleFinishClick = () => {
    setShowConfirm(true);
  };

  const handleConfirmFinish = () => {
    if (window.videoPlayer) {
      window.videoPlayer.destroyPlayer();
    }
    onFinishMovie();
    setShowConfirm(false);
  };

  const handleCancelFinish = () => {
    setShowConfirm(false);
  };

  return (
    <div className="movie-player">
      <div className="player-header">
        <h2>🎥 Синхронизированный просмотр</h2>
        <p>{movie ? `Сейчас смотрим: ${movie}` : 'Подготовка к просмотру'}</p>
      </div>

      <div className="player-container">
        <div id="universalPlayerContainer">
          {!isPlayerReady && (
            <div className="loading-player">
              <div className="spinner"></div>
              <p>Загрузка универсального видеоплеера...</p>
            </div>
          )}
        </div>

        {isAdmin && (
          <div className="admin-controls">
            {!showConfirm ? (
              <button className="finish-movie-btn" onClick={handleFinishClick}>
                🎬 Завершить совместный просмотр
              </button>
            ) : (
              <div className="confirm-finish">
                <p>Вы действительно хотите завершить совместный просмотр?</p>
                <div className="confirm-buttons">
                  <button className="confirm-btn" onClick={handleConfirmFinish}>
                    ✅ Да, завершить
                  </button>
                  <button className="cancel-btn" onClick={handleCancelFinish}>
                    ❌ Отмена
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MoviePlayer;