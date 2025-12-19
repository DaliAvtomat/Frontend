
import React, { useState, useEffect } from 'react';
import { checkBackendHealth } from '../services/api';
import '../styles/chat/UsersSidebar.css';

function UsersSidebar({ users, serverAdmins, selectedServer }) {
  const [backendConnected, setBackendConnected] = useState(true);
  const [onlineStatuses, setOnlineStatuses] = useState({});
  const currentServerUsers = users[selectedServer] || [];

  // Проверка подключения к бэкенду
  useEffect(() => {
    const checkBackend = async () => {
      const isConnected = await checkBackendHealth();
      setBackendConnected(isConnected);
    };
    checkBackend();
  }, []);

  // Получение онлайн-статусов пользователей
  useEffect(() => {
    const fetchOnlineStatuses = async () => {
      if (!backendConnected || !selectedServer) return;

      try {
        const response = await fetch(`http://localhost:8000/api/rooms/${selectedServer}/online-users`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('authToken')}`
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.success) {
            // Создаем объект со статусами пользователей
            const statusMap = {};
            data.all_users.forEach(user => {
              statusMap[user.username] = {
                is_online: user.is_online,
                status: user.is_online ? 'online' : 'offline',
                time_ago: user.time_ago || 'никогда'
              };
            });
            setOnlineStatuses(statusMap);
          }
        }
      } catch (error) {
        console.error('❌ Ошибка получения онлайн статусов:', error);
      }
    };

    fetchOnlineStatuses();
    
    // Обновляем статусы каждые 30 секунд
    const interval = setInterval(fetchOnlineStatuses, 30000);
    
    return () => clearInterval(interval);
  }, [backendConnected, selectedServer]);

  // Функция для получения статуса пользователя
  const getUserStatus = (user) => {
    // Если бэкенд не подключен, используем локальный статус
    if (!backendConnected) {
      return user.status || 'online';
    }
    
    // Если есть реальный онлайн статус из бэкенда
    if (onlineStatuses[user.username]) {
      const statusInfo = onlineStatuses[user.username];
      return statusInfo.is_online ? 'online' : statusInfo.status || 'offline';
    }
    
    // Возвращаем статус по умолчанию
    return 'offline';
  };

  // Функция для получения текстового статуса
  const getStatusText = (user) => {
    const status = getUserStatus(user);
    
    if (!backendConnected) {
      switch (status) {
        case 'online': return 'Online';
        case 'idle': return 'Idle';
        case 'dnd': return 'Do Not Disturb';
        case 'offline': return 'Offline';
        default: return status;
      }
    }
    
    // Если бэкенд подключен, используем данные из бэкенда
    if (onlineStatuses[user.username]) {
      const statusInfo = onlineStatuses[user.username];
      
      if (statusInfo.is_online) {
        return 'Online';
      } else {
        // Форматируем время последней активности
        const timeAgo = statusInfo.time_ago;
        if (timeAgo === 'только что') return 'Online';
        if (timeAgo === 'никогда') return 'Offline';
        return `Был(а) ${timeAgo}`;
      }
    }
    
    return 'Offline';
  };

  return (
    <>
      {/* Сама панель участников */}
      <div className="users-sidebar">
        {/* Язычок для открытия по ховеру */}
        <div className="users-sidebar-handle">
          👥
        </div>

        <div className="users-sidebar-header">
          <h3>Участники ({currentServerUsers.length})</h3>
          {!backendConnected && (
            <div className="backend-warning-mini">
              ⚠️ Локально
            </div>
          )}
        </div>
        <div className="users-list">
          {currentServerUsers.map(user => {
            const userStatus = getUserStatus(user);
            const statusText = getStatusText(user);
            
            return (
              <div key={user.id} className="user-item">
                <div className="user-info">
                  <div className="username">
                    {user.username}
                    {serverAdmins[selectedServer] === user.username && (
                      <span className="admin-badge">ADMIN</span>
                    )}
                  </div>
                  <div className="user-status">
                    <span className={`status-dot status-${userStatus}`}></span>
                    {statusText}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        

      </div>
    </>
  );
}

export default UsersSidebar;

