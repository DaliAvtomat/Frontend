// components/ChatInterface.js - ОБНОВЛЕННАЯ ВЕРСИЯ
import React, { useState, useRef, useEffect } from 'react';
import '../styles/chat/ChatInterface.css';

function ChatInterface({ 
  messages, 
  currentEvent, 
  userReady, 
  allUsersReady, 
  isAdmin, 
  onConfirmReady, 
  onStartRoulette,
  onSendMessage,
  userRole,
  isCompact = false
}) {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      onSendMessage(newMessage);
      setNewMessage('');
    }
  };

  const handleStartRoulette = () => {
  console.log('Start roulette button clicked');
  if (onStartRoulette && typeof onStartRoulette === 'function') {
    onStartRoulette();
  } else {
    console.error('onStartRoulette is not a function or not provided');
  }
};

  return (
    <div className={`chat-interface ${isCompact ? 'compact' : ''}`}>
      <div className="messages-container">
        <div className="messages">
          {messages.map(message => (
            <div key={message.id} className="message">
              <div className="message-avatar">
                {message.isAdmin ? '👑' : '👤'}
              </div>
              <div className="message-content">
                <div className="message-header">
                  <span className="message-user">
                    {message.user}
                    {message.isAdmin && <span className="admin-badge">Администратор</span>}
                  </span>
                  <span className="message-time">{message.time}</span>
                </div>
                <div className="message-text">{message.text}</div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Панель событий - проверка готовности */}
        {!isCompact && currentEvent && currentEvent.status === 'waiting_ready' && (
          <div className="event-panel">
            <div className="event-header">
              <h3>🎬 Подготовка к совместному просмотру</h3>
              <p>
                {isAdmin 
                  ? 'Вы администратор. Можете начать выбор фильма в любой момент.'
                  : 'Администратор начал совместный просмотр. Подтвердите готовность.'
                }
              </p>
            </div>
            
            <div className="ready-section">
              {!isAdmin && !userReady ? (
                <button className="ready-btn" onClick={onConfirmReady}>
                  ✅ Подтвердить готовность
                </button>
              ) : !isAdmin && userReady ? (
                <div className="ready-status">
                  <span className="ready-check">✅ Вы готовы!</span>
                  <p>Ожидаем начала выбора фильма администратором...</p>
                </div>
              ) : isAdmin && (
                <div className="admin-actions">
                  <p>
                    {allUsersReady 
                      ? '✅ Все участники готовы!' 
                      : `⏳ Готовы: ${currentEvent.readyUsers.length} из ${currentEvent.participants.length} участников`
                    }
                  </p>
                  <button 
                    className="start-roulette-btn" 
                    onClick={handleStartRoulette}
                  >
                    🎲 Начать выбор фильма
                  </button>
                  <p className="admin-hint">
                    Вы можете начать выбор фильма в любой момент
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Поле ввода сообщения */}
      <form className="message-input" onSubmit={handleSendMessage}>
        <input
          type="text"
          placeholder="Напишите сообщение..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
        />
        <button type="submit" disabled={!newMessage.trim()}>
          ➤
        </button>
      </form>
    </div>
  );
}

export default ChatInterface;