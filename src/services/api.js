const API_BASE_URL = 'http://localhost:8000/api';

const getAuthToken = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken');
  }
  return null;
};

const setAuthToken = (token) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', token);
  }
};

const removeAuthToken = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken');
  }
};

const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getAuthToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, {
      ...options,
      headers
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        removeAuthToken();
        window.location.href = '/';
        throw new Error('Сессия истекла. Пожалуйста, войдите снова.');
      }
      
      let errorMessage = `Ошибка ${response.status}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch (e) {}
      throw new Error(errorMessage);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
};

// ================= API ФУНКЦИИ =================

// 1. Аутентификация
export const login = async (email, password) => {
  try {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    if (response.success && response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  } catch (error) {
    console.error('Login error:', error);
    return {
      success: false,
      message: error.message || 'Ошибка соединения с сервером'
    };
  }
};

export const register = async (userData) => {
  try {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    
    if (response.success && response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  } catch (error) {
    console.error('Register error:', error);
    return {
      success: false,
      message: error.message || 'Ошибка соединения с сервером'
    };
  }
};

// 2. Серверы
export const getServers = () => apiRequest('/servers');

export const createServer = (serverData) => 
  apiRequest('/servers', {
    method: 'POST',
    body: JSON.stringify(serverData)
  });

export const updateServer = (serverId, serverData) => 
  apiRequest(`/servers/${serverId}`, {
    method: 'PUT',
    body: JSON.stringify(serverData)
  });

export const deleteServer = (serverId) => 
  apiRequest(`/servers/${serverId}`, {
    method: 'DELETE'
  });

// 3. Сообщения
export const getMessages = async (serverId) => {
  try {
    return await apiRequest(`/messages/${serverId}`);
  } catch (error) {
    console.error('Get messages error:', error);
    return [];
  }
};

export const sendMessage = (serverId, messageData) => 
  apiRequest(`/messages/${serverId}`, {
    method: 'POST',
    body: JSON.stringify(messageData)
  });

// 4. Оценки фильмов
export const saveMovieRating = (serverId, ratingData) =>
  apiRequest(`/movies/ratings/${serverId}`, {
    method: 'POST',
    body: JSON.stringify(ratingData)
  });

export const getServerRatings = async (serverId) => {
  try {
    return await apiRequest(`/movies/ratings/${serverId}`);
  } catch (error) {
    console.error('Get ratings error:', error);
    return [];
  }
};

// 5. Пользователи
export const updateUser = async (userId, updates) => 
  apiRequest(`/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(updates)
  });

export const getCurrentUserInfo = () => 
  apiRequest('/users/me');

export const searchUsers = (query) => 
  apiRequest(`/users/search?query=${encodeURIComponent(query)}`);

// 6. Поиск фильмов
export const searchMovies = (query) =>
  apiRequest(`/movies/search?query=${encodeURIComponent(query)}`);

// 7. Вспомогательные функции для совместимости
export const getUserServers = async (username) => {
  try {
    const servers = await getServers();
    return servers.filter(server => 
      server.users?.includes(username) || server.admin === username
    );
  } catch (error) {
    console.error('Get user servers error:', error);
    return [];
  }
};

export const updateUserInAllServers = async (oldUsername, newUsername, newAvatar) => {
  try {
    const servers = await getServers();
    const updatedServers = servers.map(server => {
      if (server.admin === oldUsername) {
        server.admin = newUsername;
      }
      if (server.users) {
        server.users = server.users.map(u => u === oldUsername ? newUsername : u);
      }
      return server;
    });
    
    return { success: true, updatedServers: updatedServers.length };
  } catch (error) {
    console.error('Update user in servers error:', error);
    throw error;
  }
};

// 8. Выход из системы
const logout = () => {
  removeAuthToken();
  if (typeof window !== 'undefined') {
    localStorage.removeItem('currentUser');
  }
};

// ================= ЭКСПОРТ ДЛЯ СОВМЕСТИМОСТИ =================
export const authAPI = { 
  login, 
  register,
  logout  // Добавляем logout сюда
};

export const userAPI = { 
  updateUser,
  getUserById: async (userId) => null,
  getUserServers,
  updateUserInAllServers,
  getCurrentUserInfo,
  searchUsers
};

export const serverAPI = { 
  getServers, 
  createServer, 
  updateServer, 
  deleteServer 
};

export const messageAPI = { 
  getMessages, 
  sendMessage 
};

export const movieAPI = { 
  saveMovieRating, 
  getServerRatings, 
  searchMovies 
};

export const suggestMovieForRoulette = (serverId, movieData) =>
  apiRequest(`/servers/${serverId}/roulette/suggest`, {
    method: 'POST',
    body: JSON.stringify(movieData)
  });

export const getRouletteMovies = (serverId) =>
  apiRequest(`/servers/${serverId}/roulette/movies`);

export const spinRoulette = (serverId) =>
  apiRequest(`/servers/${serverId}/roulette/spin`, {
    method: 'POST'
  });

// События просмотра
export const startMovieEvent = (serverId) =>
  apiRequest(`/servers/${serverId}/start`, {
    method: 'POST'
  });

export const confirmReady = (serverId) =>
  apiRequest(`/servers/${serverId}/ready`, {
    method: 'POST'
  });

// Получение деталей сервера
export const getServerDetails = (serverId) =>
  apiRequest(`/servers/${serverId}`);

// Получение участников
export const getServerParticipants = (serverId) =>
  apiRequest(`/servers/${serverId}/participants`);

// Обновить экспорты
export const movieRouletteAPI = {
  suggestMovieForRoulette,
  getRouletteMovies,
  spinRoulette
};

export const serverEventsAPI = {
  startMovieEvent,
  confirmReady,
  getServerDetails,
  getServerParticipants
};

// Функции для работы с access code
export const getServerAccessCode = (serverId) =>
  apiRequest(`/servers/${serverId}/access-code`);

export const regenerateAccessCode = (serverId) =>
  apiRequest(`/servers/${serverId}/regenerate-code`, {
    method: 'POST'
  });

export const joinServerByCode = (accessCode) =>
  apiRequest('/servers/join', {
    method: 'POST',
    body: JSON.stringify({ access_code: accessCode })
  });

export const toggleServerAccess = (serverId) =>
  apiRequest(`/servers/${serverId}/toggle-access`, {
    method: 'POST'
  });

export const getServerByAccessCode = (accessCode) =>
  fetch(`${API_BASE_URL}/servers/invite/${accessCode}`)
    .then(response => {
      if (!response.ok) {
        throw new Error('Сервер не найден');
      }
      return response.json();
    });

// Экспортируем новые функции
export const serverInviteAPI = {
  getServerAccessCode,
  regenerateAccessCode,
  joinServerByCode,
  toggleServerAccess,
  getServerByAccessCode
};

// ================= ЭКСПОРТ ОСНОВНЫХ ФУНКЦИЙ =================
// Экспортируем logout отдельно только один раз
export { logout };

// Функция для проверки доступности бэкенда
export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch (error) {
    return false;
  }
};