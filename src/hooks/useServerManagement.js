import { useState, useEffect } from 'react';
import { serverAPI, getUserServers } from '../services/api';

export const useServerManagement = (user) => {
  const [servers, setServers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadServers = async () => {
      if (!user?.username) return;
      
      setLoading(true);
      try {
        console.log('📥 Загружаем серверы пользователя:', user.username);
        const userServers = await getUserServers(user.username);
        console.log('✅ Загружено серверов:', userServers.length);
        setServers(userServers);
      } catch (error) {
        console.error('❌ Ошибка загрузки серверов:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadServers();
  }, [user]);

  const handleCreateServer = async (serverName, serverIcon) => {
    try {
      console.log('🏗️ Создаем сервер:', serverName);
      
      const newServer = await serverAPI.createServer({
        name: serverName,
        icon: serverIcon,
        admin: user.username,
        users: [user.username]
      });
      
      console.log('✅ Сервер создан:', newServer);
      
      setServers(prev => [...prev, newServer]);
      
      return newServer.id;
      
    } catch (error) {
      console.error('❌ Ошибка создания сервера:', error);
      throw error;
    }
  };

  const handleDeleteServer = async (serverId) => {
    try {
      console.log('🗑️ Удаляем сервер:', serverId);
      
      await serverAPI.deleteServer(serverId);
      
      setServers(prev => prev.filter(server => server.id !== serverId));
      
      return { success: true };
      
    } catch (error) {
      console.error('❌ Ошибка удаления сервера:', error);
      throw error;
    }
  };

  const handleUpdateServer = async (serverId, updates) => {
    try {
      console.log('✏️ Обновляем сервер:', serverId, updates);
      
      const serverToUpdate = servers.find(s => s.id === serverId);
      if (!serverToUpdate) {
        throw new Error('Сервер не найден');
      }
      
      const updatedServer = { ...serverToUpdate, ...updates };
      
      await serverAPI.updateServer(serverId, updatedServer);
      
      setServers(prev => prev.map(s => 
        s.id === serverId ? updatedServer : s
      ));
      
      return updatedServer;
      
    } catch (error) {
      console.error('❌ Ошибка обновления сервера:', error);
      throw error;
    }
  };

  const updateUserInAllServers = async (oldUsername, newUsername, newAvatar) => {
    try {
      console.log(`🔄 Обновляем пользователя в серверах: ${oldUsername} -> ${newUsername}`);
      
      const result = await userAPI.updateUserInAllServers(oldUsername, newUsername, newAvatar);
      
      const updatedServers = await getUserServers(newUsername);
      setServers(updatedServers);
      
      return result;
      
    } catch (error) {
      console.error('❌ Ошибка обновления пользователя в серверах:', error);
      throw error;
    }
  };

  return {
    servers,
    loading,
    handleCreateServer,
    handleDeleteServer,
    handleUpdateServer,
    updateUserInAllServers,
    setServers
  };
};