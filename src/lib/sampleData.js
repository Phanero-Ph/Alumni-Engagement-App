import { STORAGE_KEYS, fetchData, saveData } from '@/lib/storage';
import { chapters as defaultChapters } from '@/lib/sample-data/chapters';

export { chapters } from '@/lib/sample-data/chapters';
export { sampleAlumni } from '@/lib/sample-data/users';
export { sampleEvents } from '@/lib/sample-data/events';
export { sampleJobs } from '@/lib/sample-data/jobs';
export { sampleNews } from '@/lib/sample-data/news';
export { sampleHomepageContent } from '@/lib/sample-data/homepageContent';
export { sampleNotifications, sampleCommunityPosts } from '@/lib/sample-data/notificationsAndPosts';

export const initializeDefaultChapters = async () => {
  const existingChapters = await fetchData(STORAGE_KEYS.CHAPTERS);
  if (!existingChapters || existingChapters.length === 0) {
    await saveData(STORAGE_KEYS.CHAPTERS, defaultChapters);
    console.log("Default chapters initialized in localStorage.");
  }
};