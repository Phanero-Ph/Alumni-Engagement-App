import { useState, useCallback } from 'react';
import { getCurrentUserFromStorage, saveData, STORAGE_KEYS } from '@/lib/storage';

export const useCurrentUser = () => {
  const [currentUser, setCurrentUser] = useState(getCurrentUserFromStorage());

  const handleUserUpdate = useCallback((updatedUser) => {
    setCurrentUser(updatedUser);
    try {
      saveData(STORAGE_KEYS.CURRENT_USER, updatedUser);
      window.dispatchEvent(new CustomEvent('userUpdated', { detail: updatedUser }));
    } catch (error) {
      console.error("Failed to save user data or dispatch event:", error);
    }
  }, []);

  return { currentUser, setCurrentUser, handleUserUpdate };
};