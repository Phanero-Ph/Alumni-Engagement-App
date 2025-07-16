import { useEffect } from 'react';
import { getCurrentUserFromStorage, STORAGE_KEYS } from '@/lib/storage';
import { useToast } from "@/components/ui/use-toast";

export const useGlobalEventListeners = (setCurrentUser, updateDocumentTitle) => {
  const { toast } = useToast();

  useEffect(() => {
    updateDocumentTitle(); 

    const handleStorageChange = (event) => {
      try {
        if (event.key === STORAGE_KEYS.CURRENT_USER) {
          const userFromStorage = event.newValue ? JSON.parse(event.newValue) : null;
          setCurrentUser(userFromStorage);
        }
        if (event.key === STORAGE_KEYS.PLATFORM_SETTINGS) {
          updateDocumentTitle();
        }
         if (event.key === STORAGE_KEYS.ALUMNI) {
          const loggedInUser = getCurrentUserFromStorage();
          if (loggedInUser) {
            const allAlumni = event.newValue ? JSON.parse(event.newValue) : [];
            const updatedLoggedInUser = allAlumni.find(u => u.id === loggedInUser.id);
            if (updatedLoggedInUser) {
              localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updatedLoggedInUser));
              setCurrentUser(updatedLoggedInUser); 
            } else {
              localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
              setCurrentUser(null); 
            }
          }
        }
      } catch (error) {
        console.error("Error handling storage event:", error);
        toast({
          title: "Storage Sync Error",
          description: "There was an issue synchronizing application data. Some changes might not reflect immediately.",
          variant: "destructive",
        });
      }
    };

    const handleCustomUserUpdate = (event) => {
      try {
        setCurrentUser(event.detail);
      } catch (error) {
        console.error("Error handling custom userUpdate event:", error);
      }
    };
    
    const handlePlatformSettingsUpdateEvent = (event) => {
      try {
        if (event.type === 'platformSettingsUpdate' || (event.type === 'storageUpdate' && event.detail?.key === STORAGE_KEYS.PLATFORM_SETTINGS)) {
          updateDocumentTitle();
        }
      } catch (error) {
        console.error("Error handling custom platformSettingsUpdate event:", error);
      }
    };
    
    const handleGenericStorageUpdate = (event) => {
      try {
        if (event.detail?.key === STORAGE_KEYS.PLATFORM_SETTINGS) {
          updateDocumentTitle();
        }
        if (event.detail?.key === STORAGE_KEYS.CURRENT_USER || event.detail?.key === STORAGE_KEYS.ALUMNI) {
           const user = getCurrentUserFromStorage();
           setCurrentUser(user);
        }
      } catch (error) {
        console.error("Error handling custom storageUpdate event:", error);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('userUpdate', handleCustomUserUpdate);
    window.addEventListener('platformSettingsUpdate', handlePlatformSettingsUpdateEvent);
    window.addEventListener('storageUpdate', handleGenericStorageUpdate);


    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userUpdate', handleCustomUserUpdate);
      window.removeEventListener('platformSettingsUpdate', handlePlatformSettingsUpdateEvent);
      window.removeEventListener('storageUpdate', handleGenericStorageUpdate);
    };
  }, [setCurrentUser, updateDocumentTitle, toast]);
};