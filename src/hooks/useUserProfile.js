import { useState, useEffect } from 'react';
import { userAPI } from '../services/api';

export const useUserProfile = (initialUser) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : initialUser;
  });
  
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editAvatar, setEditAvatar] = useState('');

  useEffect(() => {
    if (user && user.id) {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
  }, [user]);

  const handleEditProfile = async (e) => {
    e.preventDefault();
    
    if (!editUsername.trim()) {
      alert('Введите имя пользователя');
      return;
    }

    if (!user.id) {
      alert('Ошибка: у пользователя нет ID');
      return;
    }

    try {
      const updatedUser = await userAPI.updateUser(user.id, {
        username: editUsername.trim(),
        avatar: editAvatar || user.avatar
      });

      setUser(prev => ({
        ...prev,
        username: editUsername.trim(),
        avatar: editAvatar || user.avatar
      }));

      setShowEditProfile(false);
      setEditUsername('');
      setEditAvatar('');
      
      return updatedUser;
      
    } catch (error) {
      console.error('❌ Ошибка обновления профиля:', error);
      alert(`Ошибка: ${error.message}`);
      throw error;
    }
  };

  const openEditProfile = () => {
    setEditUsername(user.username);
    setEditAvatar(user.avatar);
    setShowEditProfile(true);
  };

  return {
    user,
    showEditProfile,
    editUsername,
    editAvatar,
    setUser,
    setShowEditProfile,
    setEditUsername,
    setEditAvatar,
    handleEditProfile,
    openEditProfile
  };
};