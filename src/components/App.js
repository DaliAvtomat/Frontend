import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './HomePage';
import ChatApp from './ChatApp';
import JoinByLinkPage from './JoinByLinkPage';
import '../styles/App.css';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState('login');

  // Проверяем, есть ли сохраненная сессия при загрузке
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('authToken');
      const savedUser = localStorage.getItem('currentUser');
      
      if (token && savedUser) {
        try {
          const user = JSON.parse(savedUser);
          setUserData(user);
          setIsLoggedIn(true);
        } catch (error) {
          console.error('❌ Ошибка парсинга пользователя:', error);
          localStorage.clear();
        }
      }
    };

    checkAuth();
  }, []);

  const openAuthModal = (tab = 'login') => {
    setActiveTab(tab);
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
  };

  const handleLogout = () => {
    // Очищаем localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    localStorage.removeItem('user');
    
    // Сбрасываем состояние
    setUserData(null);
    setIsLoggedIn(false);
    
    // Перенаправляем на главную
    window.location.href = '/';
  };

  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Главная страница с авторизацией */}
          <Route 
            path="/" 
            element={
              isLoggedIn ? (
                <Navigate to="/app" replace />
              ) : (
                <HomePage
                  showAuthModal={showAuthModal}
                  activeTab={activeTab}
                  openAuthModal={openAuthModal}
                  closeAuthModal={closeAuthModal}
                  setActiveTab={setActiveTab}
                  setUserData={setUserData}
                  setIsLoggedIn={setIsLoggedIn}
                />
              )
            } 
          />
          
          {/* Основное приложение */}
          <Route 
            path="/app" 
            element={
              isLoggedIn ? (
                <ChatApp
                  userData={userData}
                  onLogout={handleLogout}
                />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          
          {/* Страница для присоединения по ссылке */}
          <Route 
            path="/join/:accessCode" 
            element={
              isLoggedIn ? (
                <JoinByLinkPage />
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          
          {/* Страница для присоединения по ссылке без кода */}
          <Route 
            path="/join" 
            element={
              isLoggedIn ? (
                <div className="join-page">
                  <div className="join-container">
                    <h2>Присоединиться к серверу</h2>
                    <p>Для присоединения к серверу нужен код доступа.</p>
                    <p>Пожалуйста, получите код у администратора сервера.</p>
                    <button 
                      className="back-btn"
                      onClick={() => window.history.back()}
                    >
                      Назад
                    </button>
                  </div>
                </div>
              ) : (
                <Navigate to="/" replace />
              )
            } 
          />
          
          {/* Страница 404 */}
          <Route 
            path="*" 
            element={
              <div className="not-found-page">
                <h1>404 - Страница не найдена</h1>
                <p>Запрошенная страница не существует.</p>
                <button 
                  className="home-btn"
                  onClick={() => window.location.href = '/'}
                >
                  Вернуться на главную
                </button>
              </div>
            } 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;