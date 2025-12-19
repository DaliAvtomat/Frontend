import React, { useState } from 'react';
import '../styles/home/HomePage.css';
import '../styles/home/AuthModal.css';
import { login, register } from '../services/api';

function HomePage({ 
  showAuthModal, 
  activeTab, 
  openAuthModal, 
  closeAuthModal, 
  setActiveTab,
  setUserData,
  setIsLoggedIn
}) {
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({ 
    email: '', 
    username: '', 
    password: '', 
    confirmPassword: '' 
  });

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    if (!loginData.email || !loginData.password) {
      alert('Введите email и пароль');
      return;
    }

    try {
      const result = await login(loginData.email, loginData.password);
      
      if (result.success) {
        // Сохраняем пользователя
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        
        // Устанавливаем состояние
        setUserData(result.user);
        setIsLoggedIn(true);
        closeAuthModal();
      } else {
        alert(result.message || 'Ошибка авторизации');
      }
    } catch (error) {
      console.error('❌ Ошибка входа:', error);
      alert('Ошибка соединения с сервером');
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    if (registerData.password !== registerData.confirmPassword) {
      alert('Пароли не совпадают');
      return;
    }
    
    if (registerData.password.length < 6) {
      alert('Пароль должен быть минимум 6 символов');
      return;
    }

    try {
      const result = await register({
        email: registerData.email,
        username: registerData.username,
        password: registerData.password,
        avatar: '👤'
      });
      
      if (result.success) {
        // Сохраняем пользователя
        localStorage.setItem('user', JSON.stringify(result.user));
        localStorage.setItem('currentUser', JSON.stringify(result.user));
        
        setUserData(result.user);
        setIsLoggedIn(true);
        closeAuthModal();
      } else {
        alert(result.message || 'Ошибка регистрации');
      }
    } catch (error) {
      console.error('❌ Ошибка регистрации:', error);
      alert('Ошибка регистрации');
    }
  };
  

  return (
    <div className="app">
      {/* Навигация */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="logo-container">
            <div className="logo-icon">🎬</div>
            <div className="logo-text">MovieRatings</div>
          </div>
          <div className="nav-links">
            <button className="nav-login-btn" onClick={() => openAuthModal('login')}>
              Войти
            </button>
          </div>
        </div>
      </nav>

      {/* Герой секция */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Смотрите фильмы вместе.
            <span className="hero-subtitle">По-настоящему.</span>
          </h1>
          <p className="hero-description">
            Оценивайте фильмы с друзьями и делитесь впечатлениями от просмотра
          </p>
          <div className="hero-buttons">
            <button className="cta-button primary" onClick={() => openAuthModal('register')}>
              Начать бесплатно
            </button>
          </div>
        </div>
        <div className="hero-visual">
          <div className="room-preview">
            <div className="room-card">
              <div className="room-header">
                <div className="room-avatar">🎭</div>
                <div className="room-info">
                  <div className="room-name">Кино-клуб друзей</div>
                  <div className="room-status">● 5 участников онлайн</div>
                </div>
              </div>
              <div className="room-content">
                <div className="movie-selection">
                  <div className="movie-option active">🎬 Inception</div>
                  <div className="movie-option">🚀 Интерстеллар</div>
                  <div className="movie-option">🕵️‍♂️ Остров проклятых</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Футер */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-logo">
              <div className="logo-container">
                <div className="logo-icon">🎬</div>
                <div className="logo-text">MovieRatings</div>
              </div>
            </div>
            <div className="footer-bottom">
              <p>&copy; 2024 MovieRatings</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Модальное окно авторизации */}
      {showAuthModal && (
        <div className="auth-modal-overlay" onClick={closeAuthModal}>
          <div className="auth-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="auth-close-btn" onClick={closeAuthModal}>×</button>
            
            <div className="auth-tabs">
              <button 
                className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
                onClick={() => setActiveTab('login')}
                type="button"
              >
                Вход
              </button>
              <button 
                className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
                onClick={() => setActiveTab('register')}
                type="button"
              >
                Регистрация
              </button>
            </div>

            {activeTab === 'login' && (
              <div className="auth-form">
                <h2 className="auth-form-title">Вход в аккаунт</h2>
                
                <form onSubmit={handleLoginSubmit}>
                  <div className="auth-form-group">
                    <label>Email</label>
                    <input 
                      type="email" 
                      placeholder="Введите ваш email" 
                      value={loginData.email}
                      onChange={(e) => setLoginData({...loginData, email: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="auth-form-group">
                    <label>Пароль</label>
                    <input 
                      type="password" 
                      placeholder="Введите ваш пароль" 
                      value={loginData.password}
                      onChange={(e) => setLoginData({...loginData, password: e.target.value})}
                      required 
                    />
                  </div>
                  <button type="submit" className="auth-submit-btn">
                    Войти в аккаунт
                  </button>
                </form>
                <p className="auth-switch">
                  Нет аккаунта? <span onClick={() => setActiveTab('register')}>Зарегистрируйтесь</span>
                </p>
              </div>
            )}

            {activeTab === 'register' && (
              <div className="auth-form">
                <h2 className="auth-form-title">Создать аккаунт</h2>
                
                <form onSubmit={handleRegisterSubmit}>
                  <div className="auth-form-group">
                    <label>Email</label>
                    <input 
                      type="email" 
                      placeholder="Введите ваш email" 
                      value={registerData.email}
                      onChange={(e) => setRegisterData({...registerData, email: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="auth-form-group">
                    <label>Имя пользователя</label>
                    <input 
                      type="text" 
                      placeholder="Придумайте имя пользователя" 
                      value={registerData.username}
                      onChange={(e) => setRegisterData({...registerData, username: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="auth-form-group">
                    <label>Пароль</label>
                    <input 
                      type="password" 
                      placeholder="Придумайте пароль" 
                      value={registerData.password}
                      onChange={(e) => setRegisterData({...registerData, password: e.target.value})}
                      required 
                    />
                  </div>
                  <div className="auth-form-group">
                    <label>Подтвердите пароль</label>
                    <input 
                      type="password" 
                      placeholder="Повторите пароль" 
                      value={registerData.confirmPassword}
                      onChange={(e) => setRegisterData({...registerData, confirmPassword: e.target.value})}
                      required 
                    />
                  </div>
                  <button type="submit" className="auth-submit-btn">
                    Зарегистрироваться
                  </button>
                </form>
                <p className="auth-switch">
                  Уже есть аккаунт? <span onClick={() => setActiveTab('login')}>Войдите</span>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default HomePage;