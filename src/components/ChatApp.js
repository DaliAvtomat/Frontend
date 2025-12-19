import React, { useState, useEffect } from 'react';
import { useServerManagement } from '../hooks/useServerManagement';
import { useUserProfile } from '../hooks/useUserProfile';
import { useMovieEvents } from '../hooks/useMovieEvents';
import { messageAPI, movieAPI, serverInviteAPI } from '../services/api';
import ServerSidebar from './ServerSidebar';
import TopProfilePanel from './TopProfilePanel';
import ServerModals from './ServerModals';
import UsersSidebar from './UsersSidebar';
import RatedMoviesPanel from './RatedMoviesPanel';
import EditProfileModal from './EditProfileModal';
import ConfirmStartModal from './ConfirmStartModal';
import MoviePlayer from './MoviePlayer';
import MovieRoulette from './MovieRoulette';
import MovieRating from './MovieRating';
import ChatInterface from './ChatInterface';
import JoinServerModal from './JoinServerModal';
import '../styles/chat/ChatApp.css';

function ChatApp({ userData, onLogout }) {
  // Инициализация хуков
  const userProfile = useUserProfile({ 
    username: userData?.username || 'Пользователь', 
    status: 'online',
    avatar: userData?.avatar || '👤'
  });
  
  const serverManagement = useServerManagement(userProfile.user);
  const movieEvents = useMovieEvents(userProfile.user);
  
  const [selectedServer, setSelectedServer] = useState(null);
  const [showCreateServer, setShowCreateServer] = useState(false);
  const [editingServer, setEditingServer] = useState(null);
  const [showServerMenu, setShowServerMenu] = useState(null);
  const [showRatedMovies, setShowRatedMovies] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [showJoinServer, setShowJoinServer] = useState(false);
  const [serverAccessInfo, setServerAccessInfo] = useState(null);
  
  // Локальное состояние для данных сервера
  const [serverData, setServerData] = useState({});
  const [serverUsers, setServerUsers] = useState({});
  const [serverAdmins, setServerAdmins] = useState({});
  const isDataImage = (v) => typeof v === 'string' && v.startsWith('data:image');

  const renderIcon = (value, alt = '') => {
    if (isDataImage(value)) {
      return (
        <img
          src={value}
          alt={alt}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      );
    }
    return value;
  };

  // Проверка подключения к бэкенду
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/health');
        if (response.ok) {
          setBackendStatus('connected');
          console.log('✅ Бэкенд подключен');
        } else {
          setBackendStatus('disconnected');
          console.warn('⚠️ Бэкенд недоступен');
        }
      } catch (error) {
        setBackendStatus('disconnected');
        console.error('❌ Ошибка подключения к бэкенду:', error);
      }
    };
    
    checkBackend();
  }, []);

  // Инициализация данных для серверов
  useEffect(() => {
    if (serverManagement.servers.length > 0) {
      const newServerData = {};
      const newServerUsers = {};
      const newServerAdmins = {};
      
      serverManagement.servers.forEach(server => {
        const isAdmin = server.admin === userProfile.user.username;
        
        newServerData[server.id] = {
          messages: server.messages || [],
          currentEvent: null,
          userReady: false,
          allUsersReady: false,
          currentMovie: null,
          ratedMovies: server.ratedMovies || [],
          isAdmin,
          activeView: 'chat',
          movieUrl: ''
        };
        
        // Создаем список пользователей
        const usersList = [];
        
        // Добавляем администратора
        usersList.push({
          id: 1,
          username: server.admin,
          avatar: server.admin === userProfile.user.username ? userProfile.user.avatar : '👑',
          status: 'online',
          role: 'admin'
        });
        
        // Добавляем остальных пользователей
        if (server.users) {
          server.users.forEach(username => {
            if (username !== server.admin) {
              usersList.push({
                id: Date.now() + Math.random(),
                username: username,
                avatar: username === userProfile.user.username ? userProfile.user.avatar : '👤',
                status: 'online',
                role: 'user'
              });
            }
          });
        }
        
        newServerUsers[server.id] = usersList;
        newServerAdmins[server.id] = server.admin;
      });
      
      setServerData(newServerData);
      setServerUsers(newServerUsers);
      setServerAdmins(newServerAdmins);
    }
  }, [serverManagement.servers, userProfile.user]);

  // Получение данных текущего сервера
  const getCurrentServerData = () => {
    if (!selectedServer) return null;
    return serverData[selectedServer] || {
      messages: [],
      currentEvent: null,
      userReady: false,
      allUsersReady: false,
      currentMovie: null,
      ratedMovies: [],
      isAdmin: false,
      activeView: 'chat',
      movieUrl: ''
    };
  };

  const getCurrentServerUsers = () => {
    if (!selectedServer) return [];
    return serverUsers[selectedServer] || [];
  };

  const updateCurrentServerData = (updates) => {
    if (!selectedServer) return;
    setServerData(prev => ({
      ...prev,
      [selectedServer]: {
        ...getCurrentServerData(),
        ...updates
      }
    }));
  };

  // Обработчик изменения профиля
  const handleEditProfile = async (e) => {
    e.preventDefault();
    
    if (!userProfile.editUsername.trim()) {
      alert('Введите имя пользователя');
      return;
    }

    try {
      const oldUsername = userProfile.user.username;
      
      // 1. Обновляем профиль
      await userProfile.handleEditProfile(e);
      
      // 2. Обновляем пользователя во всех серверах
      if (oldUsername !== userProfile.editUsername.trim()) {
        await serverManagement.updateUserInAllServers(
          oldUsername,
          userProfile.editUsername.trim(),
          userProfile.editAvatar || userProfile.user.avatar
        );
      }
      
      alert('✅ Профиль успешно обновлен!');
      
    } catch (error) {
      console.error('❌ Ошибка при обновлении профиля:', error);
      alert('Ошибка при обновлении профиля');
    }
  };

  // Загрузка сообщений
  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedServer) return;
      
      try {
        const messages = await messageAPI.getMessages(selectedServer);
        if (messages.length > 0) {
          updateCurrentServerData({
            messages: messages.map(msg => ({
              id: msg.id,
              user: msg.user,
              text: msg.text,
              time: msg.time || new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isAdmin: msg.isAdmin || false
            }))
          });
        }
      } catch (error) {
        console.error('❌ Ошибка загрузки сообщений:', error);
      }
    };
    
    loadMessages();
  }, [selectedServer]);

  // Загрузка оценок
  useEffect(() => {
    const loadRatings = async () => {
      if (!selectedServer) return;
      
      try {
        const ratings = await movieAPI.getServerRatings(selectedServer);
        if (ratings.length > 0) {
          updateCurrentServerData({
            ratedMovies: ratings
          });
        }
      } catch (error) {
        console.error('❌ Ошибка загрузки оценок:', error);
      }
    };
    
    loadRatings();
  }, [selectedServer]);

  // Получение информации о access code для текущего сервера
  const fetchServerAccessInfo = async (serverId) => {
    if (!serverId) return;
    
    try {
      const data = await serverInviteAPI.getServerAccessCode(serverId);
      if (data.success) {
        setServerAccessInfo(data);
      }
    } catch (error) {
      console.error('❌ Ошибка получения access code:', error);
    }
  };

  // Обработчики серверов
  const handleCreateServer = (name, icon) => {
    serverManagement.handleCreateServer(name, icon)
      .then(serverId => {
        setSelectedServer(serverId);
        setShowCreateServer(false);
        fetchServerAccessInfo(serverId);
        alert(`✅ Сервер "${name}" создан!`);
      })
      .catch(error => {
        alert('Ошибка при создании сервера');
      });
  };

  const handleUpdateServer = (serverId, updates) => {
    serverManagement.handleUpdateServer(serverId, updates)
      .then(() => {
        setShowCreateServer(false);
        setEditingServer(null);
        alert('✅ Сервер обновлен!');
      })
      .catch(error => {
        alert('Ошибка при обновлении сервера');
      });
  };

  const handleDeleteServer = (serverId) => {
    if (window.confirm('Вы уверены, что хотите удалить сервер?')) {
      serverManagement.handleDeleteServer(serverId)
        .then(() => {
          if (selectedServer === serverId) {
            setSelectedServer(null);
            setServerAccessInfo(null);
          }
          setShowServerMenu(null);
          alert('✅ Сервер удален');
        })
        .catch(error => {
          alert('Ошибка при удалении сервера');
        });
    }
  };

  const handleJoinServer = (serverLink) => {
    setShowJoinServer(true);
  };

  const handleShowInvitePanel = () => {
    if (!selectedServer) return;
    
    const currentServer = serverManagement.servers.find(s => s.id === selectedServer);
    if (currentServer) {
      setEditingServer({
        id: selectedServer,
        name: currentServer.name,
        icon: currentServer.icon,
        access_code: currentServer.access_code || 'Не установлен',
        is_open: currentServer.is_open !== false
      });
      setShowCreateServer(true);
    }
  };

  const startEditServer = (server) => {
    setEditingServer(server);
    setShowCreateServer(true);
    setShowServerMenu(null);
  };

  // Обработчик отправки сообщения
  const handleSendMessage = async (newMessage) => {
    const currentData = getCurrentServerData();
    if (!currentData || !newMessage.trim()) return;

    try {
      const savedMessage = await messageAPI.sendMessage(selectedServer, {
        text: newMessage,
        isAdmin: currentData.isAdmin
      });

      updateCurrentServerData({
        messages: [...currentData.messages, {
          id: savedMessage.id,
          user: savedMessage.user,
          text: savedMessage.text,
          time: savedMessage.time,
          isAdmin: savedMessage.isAdmin
        }]
      });
    } catch (error) {
      console.error('❌ Ошибка отправки сообщения:', error);
      
      // Fallback
      const message = {
        id: Date.now(),
        user: userProfile.user.username,
        text: newMessage,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAdmin: currentData.isAdmin
      };

      updateCurrentServerData({
        messages: [...currentData.messages, message]
      });
    }
  };

  // Обновляем access info при смене сервера
  useEffect(() => {
    if (selectedServer) {
      fetchServerAccessInfo(selectedServer);
    } else {
      setServerAccessInfo(null);
    }
  }, [selectedServer]);

  // Получение текущего сервера
  const currentServer = serverManagement.servers.find(server => server.id === selectedServer);
  const currentServerData = getCurrentServerData();

  useEffect(() => {
    const handleClickOutside = () => {
      setShowServerMenu(null);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <div className="chat-app">
      {backendStatus === 'disconnected' && (
        <div className="backend-status-warning">
          ⚠️ Бэкенд недоступен. Используются локальные данные.
        </div>
      )}
      
      <ServerSidebar
        servers={serverManagement.servers}
        selectedServer={selectedServer}
        onServerSelect={setSelectedServer}
        onShowCreateServer={() => {
          setShowCreateServer(true);
          setEditingServer(null);
        }}
        onServerContextMenu={setShowServerMenu}
        showServerMenu={showServerMenu}
        onDeleteServer={handleDeleteServer}
        onEditServer={startEditServer}
      />

      <TopProfilePanel
        user={userProfile.user}
        onLogout={onLogout}
        onShowRatedMovies={() => setShowRatedMovies(!showRatedMovies)}
        showRatedMovies={showRatedMovies}
        onEditProfile={userProfile.openEditProfile}
        isAdmin={currentServerData?.isAdmin}
      />

      <RatedMoviesPanel
        showRatedMovies={showRatedMovies}
        onClose={() => setShowRatedMovies(false)}
        serverData={serverData}
        selectedServer={selectedServer}
        servers={serverManagement.servers}
      />

      {/* Панель участников */}
      {selectedServer && (
        <UsersSidebar
          users={serverUsers}
          serverAdmins={serverAdmins}
          selectedServer={selectedServer}
        />
      )}

      <div className="main-content">
        <div className="content-area-with-sidebar">
          <div className="main-content-area">
            {selectedServer ? (
              <>
                <div className="chat-header">
                  <div className="chat-header-info">
                    <h2>
                      <span className="server-icon">
                        {currentServer?.icon ? renderIcon(currentServer.icon, currentServer.name) : '🎬'}
                      </span>
                      {currentServer?.name}
                      {currentServerData?.isAdmin && <span className="admin-badge">👑 Администратор</span>}
                    </h2>
                    <p>Сервер для совместного просмотра фильмов • {getCurrentServerUsers().length} участников</p>
                    {serverAccessInfo && (
                      <div className="server-access-info">
                        <span className="access-status">
                          {serverAccessInfo.is_open ? '🔓 Открыт' : '🔒 Закрыт'}
                        </span>
                        {serverAccessInfo.access_code && (
                          <span className="access-code">
                            Код доступа: <strong>{serverAccessInfo.access_code}</strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="chat-header-actions">
                    {currentServerData?.isAdmin && (
                      <div className="admin-controls">
                        {!currentServerData.currentEvent && !movieEvents.showConfirmStart && (
                          <button className="start-event-btn" onClick={() => movieEvents.setShowConfirmStart(true)}>
                            🎬 Начать совместный просмотр
                          </button>
                        )}
                        <button 
                          className="invite-btn"
                          onClick={handleShowInvitePanel}
                          title="Пригласить участников"
                        >
                          👥 Пригласить
                        </button>
                      </div>
                    )}
                    
                    {!currentServerData?.isAdmin && !currentServerData.currentEvent && (
                      <button 
                        className="invite-btn user"
                        onClick={() => {
                          if (serverAccessInfo?.access_code) {
                            navigator.clipboard.writeText(serverAccessInfo.access_code);
                            alert('Код доступа скопирован в буфер обмена!');
                          }
                        }}
                        title="Скопировать код доступа"
                      >
                        📋 Код доступа
                      </button>
                    )}
                  </div>
                </div>

                {currentServerData?.activeView === 'chat' && (
                  <ChatInterface
                    messages={currentServerData.messages || []}
                    currentEvent={currentServerData.currentEvent}
                    userReady={currentServerData.userReady}
                    allUsersReady={currentServerData.allUsersReady}
                    isAdmin={currentServerData.isAdmin}
                    onConfirmReady={() => movieEvents.confirmReady(selectedServer, serverData, updateCurrentServerData, userProfile.user)}
                    onStartRoulette={() => movieEvents.startRoulette(selectedServer, serverData, updateCurrentServerData)}
                    onSendMessage={handleSendMessage}
                    userRole={currentServerData.isAdmin ? 'admin' : 'user'}
                  />
                )}

                {currentServerData?.activeView === 'roulette' && (
                  <MovieRoulette
                    onMovieSelected={(movie) => movieEvents.startMovie(movie, selectedServer, serverData, updateCurrentServerData)}
                    isAdmin={currentServerData.isAdmin}
                    userRole={currentServerData.isAdmin ? 'admin' : 'user'}
                    serverId={selectedServer} // Добавляем serverId
                  />
                )}

                {currentServerData?.activeView === 'movie' && (
                  <div className="movie-watch-layout">
                    <div className="movie-player-container">
                      <MoviePlayer
                        movie={currentServerData.currentMovie}
                        onFinishMovie={() => movieEvents.finishMovie(selectedServer, serverData, updateCurrentServerData)}
                        isAdmin={currentServerData.isAdmin}
                        movieUrl={currentServerData.movieUrl}
                      />
                    </div>
                    <div className="chat-sidebar">
                      <ChatInterface
                        messages={currentServerData.messages || []}
                        currentEvent={currentServerData.currentEvent}
                        userReady={currentServerData.userReady}
                        allUsersReady={currentServerData.allUsersReady}
                        isAdmin={currentServerData.isAdmin}
                        onConfirmReady={() => movieEvents.confirmReady(selectedServer, serverData, updateCurrentServerData, userProfile.user)}
                        onStartRoulette={() => movieEvents.startRoulette(selectedServer, serverData, updateCurrentServerData)}
                        onSendMessage={handleSendMessage}
                        userRole={currentServerData.isAdmin ? 'admin' : 'user'}
                        isCompact={true}
                      />
                    </div>
                  </div>
                )}

                {currentServerData?.activeView === 'rating' && (
                  <MovieRating
                    movie={currentServerData.currentMovie}
                    onFinishRating={(movie, rating, comment) => movieEvents.finishRating(movie, rating, comment, selectedServer, serverData, updateCurrentServerData, userProfile.user)}
                  />
                )}
              </>
            ) : (
              <div className="welcome-message">
                <h2>Добро пожаловать в MovieRatings! 🎬</h2>
                <div className="welcome-user-info">
                  <div className="user-avatar-large">
                    {renderIcon(userProfile.user.avatar, userProfile.user.username)}
                  </div>
                  <div className="user-details">
                    <p>Вы вошли как: <strong>{userProfile.user.username}</strong></p>
                    <p className="user-email">{userData?.email}</p>
                  </div>
                </div>
                <div className="welcome-actions">
                  <div className="action-card" onClick={() => {
                    setShowCreateServer(true);
                    setEditingServer(null);
                  }}>
                    <div className="action-icon">➕</div>
                    <h3>Создать сервер</h3>
                    <p>Создайте новый сервер для совместного просмотра фильмов</p>
                  </div>
                  <div className="action-card" onClick={() => setShowJoinServer(true)}>
                    <div className="action-icon">👥</div>
                    <h3>Присоединиться</h3>
                    <p>Присоединитесь к существующему серверу по коду доступа</p>
                  </div>
                </div>
                <p className="welcome-tip">
                  <strong>Совет:</strong> Вы можете создать несколько серверов для разных компаний друзей
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <ServerModals
        showCreateServer={showCreateServer}
        onClose={() => {
          setShowCreateServer(false);
          setEditingServer(null);
        }}
        editingServer={editingServer}
        onUpdateServer={handleUpdateServer}
        onCreateServer={handleCreateServer}
        onJoinServer={handleJoinServer}
      />

      <EditProfileModal
        showEditProfile={userProfile.showEditProfile}
        onClose={() => userProfile.setShowEditProfile(false)}
        editUsername={userProfile.editUsername}
        editAvatar={userProfile.editAvatar}
        onUsernameChange={userProfile.setEditUsername}
        onAvatarChange={userProfile.setEditAvatar}
        onSubmit={handleEditProfile}
      />

      <ConfirmStartModal
        showConfirmStart={movieEvents.showConfirmStart}
        onConfirm={() => movieEvents.startMovieEvent(selectedServer, serverData, updateCurrentServerData, getCurrentServerUsers, serverAdmins, userProfile.user)}
        onCancel={() => movieEvents.setShowConfirmStart(false)}
      />

      <JoinServerModal
        show={showJoinServer}
        onClose={() => setShowJoinServer(false)}
        onJoinSuccess={(server) => {
          // Обновляем список серверов
          const updatedServers = [...serverManagement.servers];
          const existingIndex = updatedServers.findIndex(s => s.id === server.id);
          
          if (existingIndex === -1) {
            updatedServers.push({
              id: server.id,
              name: server.name,
              icon: '🎬',
              admin: server.admin,
              users: [],
              createdAt: server.created_at,
              status: server.status,
              is_open: server.is_open
            });
            serverManagement.setServers(updatedServers);
          }
          
          setSelectedServer(server.id);
          setShowJoinServer(false);
          alert(`✅ Вы присоединились к серверу "${server.name}"`);
        }}
      />
    </div>
  );
}

export default ChatApp;