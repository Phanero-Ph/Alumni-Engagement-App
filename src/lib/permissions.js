
import { fetchData, getCurrentUserFromStorage, STORAGE_KEYS } from "@/lib/storage";
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';

export const DEFAULT_ROLES_CONFIG = {
  "Super Admin": { isSystemRole: true, permissions: ["manage_all", "manage_surveys"] },
  "Alumni Directory Manager": { permissions: ["manage_users", "upload_users", "download_users", "edit_user_profiles"] },
  "Events Creator": { permissions: ["manage_events", "create_events", "check_in_events"] },
  "Events Check-in Staff": { permissions: ["check_in_events"] },
  "Homepage Editor": { permissions: ["edit_homepage"] },
  "Platform Settings Manager": { permissions: ["manage_platform_settings"] },
  "News Manager": { permissions: ["manage_news"] },
  "Job Board Manager": { permissions: ["manage_jobs"] },
  "Community Hub Moderator": { permissions: ["moderate_community"] },
  "Clearance Approver": { permissions: ["approve_clearance"] },
  "Elections Manager": { permissions: ["manage_elections"] },
  "Survey Manager": { permissions: ["manage_surveys"] },
};

export const PERMISSIONS = {
  MANAGE_ALL: "manage_all",
  MANAGE_USERS: "manage_users",
  UPLOAD_USERS: "upload_users",
  DOWNLOAD_USERS: "download_users",
  EDIT_USER_PROFILES: "edit_user_profiles",
  MANAGE_EVENTS: "manage_events",
  CREATE_EVENTS: "create_events",
  CHECK_IN_EVENTS: "check_in_events",
  EDIT_HOMEPAGE: "edit_homepage",
  MANAGE_PLATFORM_SETTINGS: "manage_platform_settings",
  MANAGE_NEWS: "manage_news",
  MANAGE_JOBS: "manage_jobs",
  MODERATE_COMMUNITY: "moderate_community",
  APPROVE_CLEARANCE: "approve_clearance",
  ASSIGN_ADMIN_ROLES: "assign_admin_roles",
  MANAGE_ADMIN_ROLES: "manage_admin_roles",
  MANAGE_ELECTIONS: "manage_elections",
  MANAGE_SURVEYS: "manage_surveys",
};

export const ALL_PERMISSIONS_LIST = Object.values(PERMISSIONS);

let memoizedRolesConfig = null;
let lastFetchedSettings = null;

const getDynamicRolesConfig = () => {
  try {
    const settings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
    if (settings === lastFetchedSettings && memoizedRolesConfig) {
      return memoizedRolesConfig;
    }
    lastFetchedSettings = settings;
    memoizedRolesConfig = settings?.adminRolesConfig || DEFAULT_ROLES_CONFIG;
    return memoizedRolesConfig;
  } catch (e) {
    console.error("Error fetching dynamic roles config, using default:", e);
    return DEFAULT_ROLES_CONFIG;
  }
};

export const hasPermission = (user, permissionName) => {
  if (!user || !user.role || user.role !== "admin") {
    return false;
  }

  // Handle both old and new data structures
  let effectiveAdminRole = user.adminRole || user.admin_role;
  const rolesConfig = getDynamicRolesConfig();
  
  if (!effectiveAdminRole) {
    return false;
  }

  const roleDetails = rolesConfig[effectiveAdminRole];
  if (!roleDetails || !roleDetails.permissions) {
    return false;
  }
  
  if (roleDetails.permissions.includes(PERMISSIONS.MANAGE_ALL)) {
    return true;
  }
  
  return roleDetails.permissions.includes(permissionName);
};

export const usePermissions = () => {
  const authContext = useAuth();
  const currentUser = authContext?.user || null;
  const memoizedDynamicRoles = useMemo(() => getDynamicRolesConfig(), []);

  const checkPermission = useCallback((permissionName) => {
    if (!currentUser) return false;
    return hasPermission(currentUser, permissionName);
  }, [currentUser, memoizedDynamicRoles]);

  const getRoles = useCallback(() => {
    return Object.keys(memoizedDynamicRoles);
  }, [memoizedDynamicRoles]);
  
  const getRolePermissions = useCallback((roleName) => {
    return memoizedDynamicRoles[roleName]?.permissions || [];
  }, [memoizedDynamicRoles]);

  return {
    hasPermission: checkPermission,
    getRoles,
    getRolePermissions,
    currentUser: currentUser || null
  };
};

export const ALL_ADMIN_ROLES = () => {
  const config = getDynamicRolesConfig();
  return Object.keys(config);
};
