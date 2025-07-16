import { useCallback } from 'react';
import { fetchData, STORAGE_KEYS } from '@/lib/storage';

const DEFAULT_TITLE = "Alumni Konnect";

export const useDocumentTitleUpdater = () => {
  const updateDocumentTitle = useCallback(() => {
    try {
      const settings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
      document.title = settings?.siteTitle || DEFAULT_TITLE;
    } catch (error) {
      console.error("Error updating document title:", error);
      document.title = DEFAULT_TITLE;
    }
  }, []);

  return updateDocumentTitle;
};