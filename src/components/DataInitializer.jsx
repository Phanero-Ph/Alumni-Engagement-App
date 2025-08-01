import React, { useEffect } from 'react';
import { fetchData, saveData, STORAGE_KEYS } from '@/lib/storage';
import { sampleAlumni, sampleEvents, sampleNews, sampleJobs, sampleCommunityPosts, sampleNotifications, initializeDefaultChapters } from '@/lib/sampleData';
import { defaultPlatformSettings } from '@/lib/sample-data/platformSettings';
import { DEFAULT_ROLES_CONFIG } from '@/lib/permissions';

const DataInitializer = ({ children }) => {
  useEffect(() => {
    const initializeData = async () => {
      try {
        let alumniData = (await fetchData(STORAGE_KEYS.ALUMNI)) || [];

        if (alumniData.length === 0) {
          await saveData(STORAGE_KEYS.ALUMNI, sampleAlumni);
          console.log('Sample alumni data initialized.');
        } else {
          let needsUpdate = false;
          const sampleUserIds = new Set(sampleAlumni.map(u => u.id));
          
          let syncedAlumniData = alumniData.map(user => {
            if (sampleUserIds.has(user.id)) {
              const sampleUser = sampleAlumni.find(su => su.id === user.id);
              if (!sampleUser) return user;

              let changed = false;
              let updatedUser = { ...user };
              
              if (user.password !== sampleUser.password) {
                updatedUser.password = sampleUser.password;
                changed = true;
              }

              if (user.email === 'admin@example.com' && user.adminRole !== sampleUser.adminRole) {
                updatedUser.adminRole = sampleUser.adminRole;
                changed = true;
              }

              if (changed) {
                needsUpdate = true;
                return updatedUser;
              }
            }
            return user;
          });
          
          sampleAlumni.forEach(sampleUser => {
              if (!syncedAlumniData.find(u => u.id === sampleUser.id)) {
                  syncedAlumniData.push(sampleUser);
                  needsUpdate = true;
              }
          });
          
          const finalAlumniData = syncedAlumniData.filter(u => u.email !== 'superadmin@example.com');
          if (finalAlumniData.length !== syncedAlumniData.length) {
            needsUpdate = true;
          }

          if (needsUpdate) {
            await saveData(STORAGE_KEYS.ALUMNI, finalAlumniData);
            console.log('Sample alumni data synchronized to fix passwords and roles.');
          }
        }

        const dataKeysAndSamples = [
          { key: STORAGE_KEYS.EVENTS, sample: sampleEvents, checkFn: (d) => !d || d.length === 0 },
          { key: STORAGE_KEYS.NEWS, sample: sampleNews, checkFn: (d) => !d || d.length === 0 },
          { key: STORAGE_KEYS.JOBS, sample: sampleJobs, checkFn: (d) => !d || d.length === 0 },
          { key: STORAGE_KEYS.COMMUNITY_POSTS, sample: sampleCommunityPosts, checkFn: (d) => !d || d.length === 0 },
          { key: STORAGE_KEYS.NOTIFICATIONS, sample: sampleNotifications, checkFn: (d) => !d || d.length === 0 },
          { key: STORAGE_KEYS.ELECTIONS, sample: [], checkFn: (d) => !d || d.length === 0 },
        ];

        for (const { key, sample, checkFn } of dataKeysAndSamples) {
          const existingData = await fetchData(key);
          if (checkFn(existingData)) {
            await saveData(key, sample);
            console.log(`Sample data for ${key} initialized.`);
          }
        }
        
        let platformSettings = await fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
        if (!platformSettings || Object.keys(platformSettings).length === 0 || !platformSettings.adminRolesConfig) {
            const defaultAdminRoles = { adminRolesConfig: DEFAULT_ROLES_CONFIG };
            const settingsToSave = platformSettings && Object.keys(platformSettings).length > 0 
                ? { ...platformSettings, ...defaultAdminRoles } 
                : { ...defaultPlatformSettings, ...defaultAdminRoles };
            await saveData(STORAGE_KEYS.PLATFORM_SETTINGS, settingsToSave);
            console.log(`Platform settings initialized/updated with default admin roles.`);
        }
        
        await initializeDefaultChapters();
        
        window.dispatchEvent(new Event('dataInitialized'));

      } catch (error) {
        console.error('Error initializing data:', error);
      }
    };

    initializeData();
  }, []);

  return children;
};

export default DataInitializer;