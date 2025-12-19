import { useState } from 'react';
import { movieAPI } from '../services/api';
import { movieRouletteAPI, serverEventsAPI } from '../services/api';

export const useMovieEvents = (user) => {
  const [showConfirmStart, setShowConfirmStart] = useState(false);

  const startMovieEvent = async (selectedServer, serverData, updateCurrentServerData, getCurrentServerUsers, serverAdmins, user) => {
  if (!selectedServer) return;

  try {
    const result = await serverEventsAPI.startMovieEvent(selectedServer);
    
    if (result.success) {
      const message = {
        id: Date.now(),
        user: 'MovieBot',
        text: `🎬 Администратор начал совместный просмотр фильма! Подтвердите готовность.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAdmin: true
      };

      updateCurrentServerData({
        currentEvent: {
          id: Date.now(),
          type: 'movie_selection',
          status: 'waiting_ready',
          participants: getCurrentServerUsers().map(u => u.username),
          readyUsers: [user.username]
        },
        userReady: true,
        allUsersReady: false,
        activeView: 'chat',
        messages: [...(serverData[selectedServer]?.messages || []), message]
      });
    }
  } catch (error) {
    console.error('Error starting movie event:', error);
    // Fallback на локальную логику
    const message = {
      id: Date.now(),
      user: 'MovieBot',
      text: `🎬 Администратор начал совместный просмотр фильма! Подтвердите готовность.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAdmin: true
    };

    updateCurrentServerData({
      currentEvent: {
        id: Date.now(),
        type: 'movie_selection',
        status: 'waiting_ready',
        participants: getCurrentServerUsers().map(u => u.username),
        readyUsers: [user.username]
      },
      userReady: true,
      allUsersReady: false,
      activeView: 'chat',
      messages: [...(serverData[selectedServer]?.messages || []), message]
    });
  }
  
  setShowConfirmStart(false);
};

// Обновить функцию confirmReady:
const confirmReady = async (selectedServer, serverData, updateCurrentServerData, user) => {
  if (!selectedServer) return;

  try {
    const result = await serverEventsAPI.confirmReady(selectedServer);
    
    if (result.success) {
      const currentData = serverData[selectedServer];
      if (!currentData || !currentData.currentEvent) return;

      const updatedEvent = {
        ...currentData.currentEvent,
        readyUsers: [...currentData.currentEvent.readyUsers, user.username]
      };

      const userMessage = {
        id: Date.now(),
        user: user.username,
        text: `✅ Готов к просмотру!`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAdmin: currentData.isAdmin
      };

      const allReady = updatedEvent.readyUsers.length === updatedEvent.participants.length;

      updateCurrentServerData({
        userReady: true,
        currentEvent: updatedEvent,
        allUsersReady: allReady,
        messages: [...currentData.messages, userMessage]
      });
    }
  } catch (error) {
    console.error('Error confirming ready:', error);
    // Fallback на локальную логику
    const currentData = serverData[selectedServer];
    if (!currentData || !currentData.currentEvent) return;

    const updatedEvent = {
      ...currentData.currentEvent,
      readyUsers: [...currentData.currentEvent.readyUsers, user.username]
    };

    const userMessage = {
      id: Date.now(),
      user: user.username,
      text: `✅ Готов к просмотру!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAdmin: currentData.isAdmin
    };

    const allReady = updatedEvent.readyUsers.length === updatedEvent.participants.length;

    updateCurrentServerData({
      userReady: true,
      currentEvent: updatedEvent,
      allUsersReady: allReady,
      messages: [...currentData.messages, userMessage]
    });
  }
};

  const startRoulette = (selectedServer, serverData, updateCurrentServerData) => {
    if (!selectedServer) return;

    const currentData = serverData[selectedServer];
    if (!currentData || !currentData.currentEvent) return;

    const message = {
      id: Date.now(),
      user: 'MovieBot',
      text: `🎲 Администратор начал выбор фильма!`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAdmin: true
    };

    updateCurrentServerData({
      activeView: 'roulette',
      messages: [...currentData.messages, message]
    });
  };

  const startMovie = (movie, selectedServer, serverData, updateCurrentServerData) => {
    if (!selectedServer) return;

    const currentData = serverData[selectedServer];
    if (!currentData) return;

    const message = {
      id: Date.now(),
      user: 'MovieBot',
      text: `🎥 Начинаем просмотр фильма: **${movie}**`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAdmin: true
    };

    updateCurrentServerData({
      currentMovie: movie,
      activeView: 'movie',
      messages: [...currentData.messages, message]
    });
  };

  const finishMovie = (selectedServer, serverData, updateCurrentServerData) => {
    if (!selectedServer) return;

    const currentData = serverData[selectedServer];
    if (!currentData) return;

    const message = {
      id: Date.now(),
      user: 'MovieBot',
      text: `🎬 Просмотр завершен! Теперь оцените фильм "${currentData.currentMovie}".`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isAdmin: true
    };

    updateCurrentServerData({
      activeView: 'rating',
      messages: [...currentData.messages, message]
    });
  };

  // ✅ ГЛАВНЫЙ ФИКС: сразу добавляем в ratedMovies
  const finishRating = async (movie, rating, comment, selectedServer, serverData, updateCurrentServerData, user) => {
    if (!selectedServer) return;

    const currentData = serverData[selectedServer];
    if (!currentData) return;

    try {
      const savedRating = await movieAPI.saveMovieRating({
        name: movie,
        rating: rating,
        ratedBy: user.username,
        server: selectedServer,
        date: new Date().toLocaleDateString('ru-RU'),
        comment: comment || ''
      });

      const messageText = comment
        ? `⭐ ${user.username} оценил(а) фильм "${movie}" на ${rating}/5: "${comment}"`
        : `⭐ ${user.username} оценил(а) фильм "${movie}" на ${rating}/5`;

      const message = {
        id: Date.now(),
        user: 'MovieBot',
        text: messageText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAdmin: true
      };

      updateCurrentServerData({
        ratedMovies: [...(currentData.ratedMovies || []), savedRating],
        currentEvent: null,
        currentMovie: null,
        userReady: false,
        allUsersReady: false,
        activeView: 'chat',
        messages: [...currentData.messages, message]
      });

    } catch (error) {
      console.error('❌ Ошибка сохранения оценки:', error);

      const message = {
        id: Date.now(),
        user: 'MovieBot',
        text: comment
          ? `⭐ ${user.username} оценил(а) фильм "${movie}" на ${rating}/5: "${comment}"`
          : `⭐ ${user.username} оценил(а) фильм "${movie}" на ${rating}/5`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isAdmin: true
      };

      updateCurrentServerData({
        currentEvent: null,
        currentMovie: null,
        userReady: false,
        allUsersReady: false,
        activeView: 'chat',
        messages: [...currentData.messages, message]
      });
    }
  };

  return {
    showConfirmStart,
    setShowConfirmStart,
    startMovieEvent,
    confirmReady,
    startRoulette,
    startMovie,
    finishMovie,
    finishRating
  };
};
