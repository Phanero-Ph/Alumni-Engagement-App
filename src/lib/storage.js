const STORAGE_PREFIX = 'alumni_konnect_';

export const STORAGE_KEYS = {
  ALUMNI: `${STORAGE_PREFIX}alumni_data`,
  EVENTS: `${STORAGE_PREFIX}events_data`,
  JOBS: `${STORAGE_PREFIX}jobs_data`,
  POSTS: `${STORAGE_PREFIX}community_posts`,
  CURRENT_USER: `${STORAGE_PREFIX}current_user`,
  NEWS: `${STORAGE_PREFIX}news_articles`,
  NOTIFICATIONS: `${STORAGE_PREFIX}notifications`,
  HOMEPAGE_CONTENT: `${STORAGE_PREFIX}homepage_content`,
  CLEARANCE_REQUESTS: `${STORAGE_PREFIX}clearance_requests`,
  GUEST_RSVPS: `${STORAGE_PREFIX}guest_rsvps`,
  CHAPTERS: `${STORAGE_PREFIX}chapters_data`,
  PLATFORM_SETTINGS: `${STORAGE_PREFIX}platform_settings`,
  SURVEYS: `${STORAGE_PREFIX}surveys_data`,
  SURVEY_RESPONSES: `${STORAGE_PREFIX}survey_responses_data`,
  ELECTIONS: `${STORAGE_PREFIX}elections_data`,
  ELECTION_VOTES: `${STORAGE_PREFIX}election_votes_data`,
};

export const saveData = (key, data) => {
  try {
    console.log(`Saving data for key "${key}":`, data); // Debug log
    localStorage.setItem(key, JSON.stringify(data));
    const customEvent = new CustomEvent('storageUpdate', { detail: { key, data } });
    window.dispatchEvent(customEvent);
    console.log(`Successfully saved data for key "${key}"`); // Debug log
    return true;
  } catch (error) {
    console.error(`Error saving data for key "${key}":`, error);
    return false;
  }
};

export const fetchData = (key) => {
  try {
    const data = localStorage.getItem(key);
    console.log(`Fetching data for key "${key}":`, data ? JSON.parse(data) : null); // Debug log
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error(`Error fetching data for key "${key}":`, error);
    return null;
  }
};

export const removeData = (key) => {
  try {
    localStorage.removeItem(key);
    const customEvent = new CustomEvent('storageUpdate', { detail: { key, data: null } });
    window.dispatchEvent(customEvent);
    return true;
  } catch (error) {
    console.error(`Error removing data for key "${key}":`, error);
    return false;
  }
};

export const getCurrentUserFromStorage = () => {
  // Check for the new JWT-based user storage first
  const currentUser = localStorage.getItem('current_user');
  if (currentUser) {
    try {
      return JSON.parse(currentUser);
    } catch (error) {
      console.error('Error parsing current user from storage:', error);
      return null;
    }
  }
  
  // Fallback to old storage format for backward compatibility
  return fetchData(STORAGE_KEYS.CURRENT_USER);
};

export const clearCurrentUserFromStorage = () => {
  // Clear both new and old storage formats
  localStorage.removeItem('current_user');
  localStorage.removeItem('auth_token');
  return removeData(STORAGE_KEYS.CURRENT_USER);
};

export const getUnreadNotificationsCount = (userId) => {
  if (!userId) return 0;
  const notifications = fetchData(STORAGE_KEYS.NOTIFICATIONS) || [];
  return notifications.filter(n => n.userId === userId && !n.read).length;
};

export const markNotificationsAsRead = (userId) => {
  if (!userId) return false;
  const notifications = fetchData(STORAGE_KEYS.NOTIFICATIONS) || [];
  const updatedNotifications = notifications.map(n => 
    n.userId === userId ? { ...n, read: true } : n
  );
  return saveData(STORAGE_KEYS.NOTIFICATIONS, updatedNotifications);
};

export const addNotification = (notification) => {
  const notifications = fetchData(STORAGE_KEYS.NOTIFICATIONS) || [];
  const newNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    read: false,
    ...notification
  };
  notifications.unshift(newNotification);
  const success = saveData(STORAGE_KEYS.NOTIFICATIONS, notifications);
  if (success) {
    window.dispatchEvent(new CustomEvent('notificationsUpdate'));
  }
  return success;
};