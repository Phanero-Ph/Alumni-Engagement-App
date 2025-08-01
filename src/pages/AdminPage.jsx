
import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from "react";
import { Loader2, Home, Users, Calendar, Settings, Newspaper, Briefcase, MessageSquare, CheckSquare, ListOrdered, Vote } from "lucide-react";
import { fetchData, STORAGE_KEYS } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { exportToExcel, prepareAlumniForExport, prepareEventsForExport } from "@/lib/exportUtils";
import PageTransition from "@/components/animations/PageTransition";
import { usePermissions, PERMISSIONS } from "@/lib/permissions"; 
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import SuspenseFallback from "@/components/SuspenseFallback";
import ErrorBoundary from "@/components/ErrorBoundary";
import { motion } from "framer-motion";
import { usersAPI, eventsAPI } from "@/lib/api";
import { useLocation, useNavigate } from "react-router-dom";

const ImportDialog = lazy(() => import("@/components/admin/ImportDialog"));
const StatisticsCharts = lazy(() => import("@/components/admin/StatisticsCharts"));
const ClearanceRequestsDialog = lazy(() => import("@/components/admin/ClearanceRequestsDialog"));
const AdminStats = lazy(() => import("@/components/admin/AdminStats"));
const AdminEventsTab = lazy(() => import("@/components/admin/AdminEventsTab"));
const AdminAlumniTab = lazy(() => import("@/components/admin/AdminAlumniTab"));
const AdminHomepageTab = lazy(() => import("@/components/admin/AdminHomepageTab"));
const PlatformSettingsTab = lazy(() => import("@/components/admin/PlatformSettingsTab"));
const NewsPage = lazy(() => import("@/pages/NewsPage")); 
const JobsPage = lazy(() => import("@/pages/JobsPage")); 
const CommunityPage = lazy(() => import("@/pages/CommunityPage"));
const SurveyPage = lazy(() => import("@/pages/SurveyPage"));
import AdminElectionsTab from "@/components/admin/elections/AdminElectionsTab";
const AdminJobsTab = lazy(() => import("@/components/admin/AdminJobsTab"));
const CommunityModerationTab = lazy(() => import("@/components/admin/CommunityModerationTab"));


const AdminPageHeader = React.memo(() => (
  <div className="mb-10 text-center">
    <h1 className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text mb-3">
      Admin Control Center
    </h1>
    <p className="text-gray-600 dark:text-gray-400 text-xl">
      Oversee and manage all aspects of the Alumni Engagement Platform.
    </p>
  </div>
));
AdminPageHeader.displayName = 'AdminPageHeader';

const AdminPageLoading = React.memo(() => (
  <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
    <Loader2 className="h-12 w-12 animate-spin text-primary" />
  </div>
));
AdminPageLoading.displayName = 'AdminPageLoading';

const AdminPageError = React.memo(({ error, onRetry }) => (
  <PageTransition>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Card className="text-center py-12 bg-red-50 dark:bg-red-900/20 p-6 rounded-lg border border-red-300 dark:border-red-700 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-red-700 dark:text-red-300 mb-3">Oops! Something Went Wrong</CardTitle>
          <CardDescription className="text-red-600 dark:text-red-400 mb-6">{error || "An unexpected error occurred."}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onRetry} className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 text-lg">
            Try Again
          </Button>
        </CardContent>
      </Card>
    </div>
  </PageTransition>
));
AdminPageError.displayName = 'AdminPageError';

const AdminPageNoPermissions = React.memo(() => (
  <PageTransition>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Card className="text-center py-12 bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-lg border border-yellow-300 dark:border-yellow-700 shadow-xl">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-yellow-700 dark:text-yellow-300 mb-3">Access Restricted</CardTitle>
          <CardDescription className="text-yellow-600 dark:text-yellow-400">You do not have permissions to view any admin sections.</CardDescription>
        </CardHeader>
      </Card>
    </div>
  </PageTransition>
));
AdminPageNoPermissions.displayName = 'AdminPageNoPermissions';

const useAdminData = (currentUser, loadDataTrigger) => {
  const [events, setEvents] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { toast } = useToast();

  console.log('🔍 [useAdminData] currentUser:', currentUser);
  console.log('🔍 [useAdminData] currentUser type:', typeof currentUser);
  console.log('🔍 [useAdminData] currentUser?.id:', currentUser?.id);

  const loadData = useCallback(async (showToastOnSuccess = false) => {
    console.log('🔍 [loadData] Starting loadData with currentUser:', currentUser);
    // Add safety check for currentUser
    if (!currentUser || !currentUser.role || currentUser.role !== 'admin') {
      console.log('🔍 [loadData] User not authorized:', { currentUser, role: currentUser?.role });
      setError("User is not authorized to fetch admin data.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      // Load events from API
      console.log('🔍 [loadData] Loading events...');
      const eventsResponse = await eventsAPI.getAll();
      const eventsData = eventsResponse.events || [];
      console.log('🔍 [loadData] Raw events data:', eventsData);
      
      // Filter out invalid events
      const validEvents = eventsData.filter(event => {
        if (!event || typeof event !== 'object') {
          console.warn('🔍 [loadData] Skipping invalid event:', event);
          return false;
        }
        if (!event.id) {
          console.warn('🔍 [loadData] Skipping event without id:', event);
          return false;
        }
        return true;
      });
      
      console.log('🔍 [loadData] Valid events:', validEvents);
      setEvents(validEvents);

      // Load alumni from API
      try {
        console.log('🔍 [loadData] Loading alumni...');
        const alumniResponse = await usersAPI.getAllForAdmin();
        const alumniData = alumniResponse.alumni || [];
        console.log('🔍 [loadData] Raw alumni data:', alumniData);
        console.log('🔍 [loadData] Alumni data length:', alumniData.length);
        
        // Transform alumni data to match expected format
        const transformedAlumni = alumniData
          .filter(user => {
            console.log('🔍 [loadData] Filtering user:', user);
            console.log('🔍 [loadData] User has id:', !!user?.id);
            console.log('🔍 [loadData] User type:', typeof user);
            console.log('🔍 [loadData] User is null/undefined:', user === null || user === undefined);
            
            // Enhanced safety check
            if (!user || typeof user !== 'object') {
              console.warn('🔍 [loadData] Skipping invalid user:', user);
              return false;
            }
            
            if (!user.id || typeof user.id === 'undefined') {
              console.warn('🔍 [loadData] Skipping user with missing id:', user);
              return false;
            }
            
            return true;
          })
          .map(user => {
            console.log('🔍 [loadData] Processing user:', user);
            console.log('🔍 [loadData] User id:', user?.id);
            console.log('🔍 [loadData] User object keys:', user ? Object.keys(user) : 'user is null/undefined');
            
            // Additional safety check
            if (!user || !user.id) {
              console.warn('🔍 [loadData] Skipping user with missing id:', user);
              return null;
            }
            
            try {
              // Parse contact_info if it's a string
              let contactInfo = {};
              if (typeof user.contact_info === 'string') {
                try {
                  contactInfo = JSON.parse(user.contact_info);
                } catch (e) {
                  console.error('Failed to parse contact_info for user:', user.id, e);
                  contactInfo = {};
                }
              } else if (typeof user.contact_info === 'object') {
                contactInfo = user.contact_info;
              }

              // Parse professional_info if it's a string
              let professionalInfo = {};
              if (typeof user.professional_info === 'string') {
                try {
                  professionalInfo = JSON.parse(user.professional_info);
                } catch (e) {
                  console.error('Failed to parse professional_info for user:', user.id, e);
                  professionalInfo = {};
                }
              } else if (typeof user.professional_info === 'object') {
                professionalInfo = user.professional_info;
              }

              // Parse skills if it's a string
              let skills = [];
              if (typeof user.skills === 'string') {
                try {
                  skills = JSON.parse(user.skills);
                } catch (e) {
                  console.error('Failed to parse skills for user:', user.id, e);
                  skills = [];
                }
              } else if (Array.isArray(user.skills)) {
                skills = user.skills;
              }

              return {
                id: user.id,
                name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
                email: user.email,
                faculty: user.faculty || 'Not specified',
                department: user.department || 'Not specified',
                graduationYear: user.graduation_year || 'Not specified',
                matricNumber: user.matric_number || 'Not specified',
                bio: user.bio || 'No bio available',
                profilePicture: user.profile_picture || `https://source.unsplash.com/random/100x100?person=${user.id}`,
                contactInfo: contactInfo,
                professionalInfo: professionalInfo,
                skills: skills,
                role: user.role,
                status: user.status,
                createdAt: user.created_at,
                // Add legacy fields for compatibility
                userType: user.role === 'admin' ? 'admin' : 'alumni',
                alumniStatus: user.status,
              };
            } catch (error) {
              console.error('🔍 [loadData] Error processing user:', user, error);
              return null;
            }
          })
          .filter(user => user !== null); // Remove any null entries
        
        setAlumni(transformedAlumni);
        
        if (showToastOnSuccess) {
          toast({ title: "Data Refreshed", description: "Latest data loaded successfully." });
        }
      } catch (apiError) {
        console.error('AdminPage - API Error:', apiError);
        throw apiError;
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError("Failed to load data. Please try again.");
      toast({ title: "Error", description: "Failed to load admin data.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.role, setError, setIsLoading, setEvents, setAlumni, toast]); // Fixed dependencies

  useEffect(() => {
    console.log('🔍 [useAdminData] useEffect triggered with loadDataTrigger:', loadDataTrigger);
    if (loadDataTrigger > 0) { 
      console.log('🔍 [useAdminData] Triggering loadData with trigger:', loadDataTrigger);
      loadData();
    }
  }, [loadDataTrigger]); // Removed loadData from dependencies to prevent infinite loop


  return { events, alumni, isLoading, error, loadData, setEvents, setAlumni, setIsLoading, setError };
};


const AdminPage = () => {
  const { hasPermission, currentUser } = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  console.log('🔍 [AdminPage] currentUser:', currentUser);
  console.log('🔍 [AdminPage] currentUser type:', typeof currentUser);
  console.log('🔍 [AdminPage] currentUser.id:', currentUser?.id);
  
  const [loadDataTrigger, setLoadDataTrigger] = useState(0);
  const [activeTab, setActiveTab] = useState("alumni");
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showClearanceDialogAsModal, setShowClearanceDialogAsModal] = useState(false);
  const [initialAuthCheckComplete, setInitialAuthCheckComplete] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Add safety check for currentUser before using useAdminData
  const safeCurrentUser = currentUser && typeof currentUser === 'object' ? currentUser : null;
  console.log('🔍 [AdminPage] safeCurrentUser:', safeCurrentUser);
  console.log('🔍 [AdminPage] safeCurrentUser.id:', safeCurrentUser?.id);
  
  // Wrap useAdminData in try-catch to prevent any errors from breaking the component
  let adminData;
  try {
    adminData = useAdminData(safeCurrentUser, loadDataTrigger);
  } catch (error) {
    console.error('🔍 [AdminPage] Error in useAdminData:', error);
    adminData = {
      events: [],
      alumni: [],
      isLoading: false,
      error: "Failed to load admin data",
      setEvents: () => {},
      setIsLoading: () => {},
      setError: () => {}
    };
  }
  
  const { events, alumni, isLoading, error, setEvents, setIsLoading, setError } = adminData;

  const triggerDataLoad = useCallback((showToast = false) => {
    console.log('🔍 [triggerDataLoad] Triggering data load with showToast:', showToast);
    setLoadDataTrigger(prev => {
      const newValue = prev + 1;
      console.log('🔍 [triggerDataLoad] Updating loadDataTrigger from', prev, 'to', newValue);
      return newValue;
    });
  }, []);
  

  useEffect(() => {
    if (safeCurrentUser) {
      if (safeCurrentUser.role !== 'admin') {
        setError("User is not authorized to view this page.");
        setIsLoading(false); 
      } else if (!dataLoaded) {
        // Trigger data load only once when user is confirmed as admin and data hasn't been loaded
        console.log('🔍 [AdminPage] Triggering initial data load');
        setDataLoaded(true);
        setLoadDataTrigger(prev => prev + 1);
      }
    } else if (safeCurrentUser === null) { 
       setError("Authentication required. Please log in.");
       setIsLoading(false);
    }
    if (safeCurrentUser !== undefined) {
        setInitialAuthCheckComplete(true);
    }
  }, [safeCurrentUser, setError, setIsLoading, dataLoaded]); // Added dataLoaded to prevent infinite loop
  
  const handleEventUpdate = useCallback((updatedEvent) => {
    try {
      console.log('🔍 [handleEventUpdate] Starting with updatedEvent:', updatedEvent);
      
      // Safety check for updatedEvent
      if (!updatedEvent || !updatedEvent.id) {
        console.warn('🔍 [handleEventUpdate] Invalid updatedEvent:', updatedEvent);
        return;
      }
      
      setEvents(prevEvents => {
        console.log('🔍 [handleEventUpdate] Previous events:', prevEvents);
        
        return prevEvents.map(event => {
          // Safety check for event
          if (!event || !event.id) {
            console.warn('🔍 [handleEventUpdate] Invalid event in prevEvents:', event);
            return event; // Return unchanged event
          }
          
          console.log('🔍 [handleEventUpdate] Comparing event.id:', event.id, 'with updatedEvent.id:', updatedEvent.id);
          return event.id === updatedEvent.id ? updatedEvent : event;
        });
      });
      
      console.log('🔍 [handleEventUpdate] Triggering data load');
      triggerDataLoad(true); 
    } catch (e) {
      console.error("Error in handleEventUpdate: ", e);
      toast({ title: "Error", description: "Could not update event.", variant: "destructive" });
    }
  }, [triggerDataLoad, toast, setEvents]);


  const handleAlumniUpdate = useCallback(() => {
    try {
      triggerDataLoad(true);
    } catch (e) {
      console.error("Error in handleAlumniUpdate: ", e);
      toast({ title: "Error", description: "Could not update alumni data.", variant: "destructive" });
    }
  }, [triggerDataLoad, toast]);


  const handleExportAlumni = useCallback(() => {
    if (!hasPermission(PERMISSIONS.DOWNLOAD_USERS)) {
      toast({ title: "Permission Denied", description: "You don't have permission to export alumni data.", variant: "destructive" });
      return;
    }
    try {
      const data = prepareAlumniForExport(alumni);
      exportToExcel(data, 'alumni_data');
      toast({ title: "Success", description: "Alumni data exported successfully!" });
    } catch (exportError) {
      console.error("Failed to export alumni data:", exportError);
      toast({ title: "Error", description: "Failed to export alumni data.", variant: "destructive" });
    }
  }, [alumni, hasPermission, toast]);

  const handleExportEvents = useCallback(() => {
    if (!hasPermission(PERMISSIONS.MANAGE_EVENTS)) { 
      toast({ title: "Permission Denied", description: "You don't have permission to export events data.", variant: "destructive" });
      return;
    }
    
    try {
      console.log('🔍 [handleExportEvents] Starting export with events:', events);
      
      if (!Array.isArray(events)) {
        console.error('🔍 [handleExportEvents] Events is not an array:', events);
        toast({ title: "Error", description: "Invalid events data format.", variant: "destructive" });
        return;
      }
      
      if (events.length === 0) {
        toast({ title: "No Data", description: "No events to export.", variant: "destructive" });
        return;
      }
      
      const data = prepareEventsForExport(events);
      console.log('🔍 [handleExportEvents] Prepared data for export:', data);
      
      const success = exportToExcel(data, 'events_data');
      
      if (success) {
        toast({ title: "Success", description: "Events data exported successfully!" });
      } else {
        toast({ title: "Error", description: "Failed to export events data.", variant: "destructive" });
      }
    } catch (exportError) {
      console.error("🔍 [handleExportEvents] Failed to export events data:", exportError);
      toast({ title: "Error", description: "Failed to export events data, please try again.", variant: "destructive" });
    }
  }, [events, hasPermission, toast]);

  const statsData = useMemo(() => {
    try {
      console.log('🔍 [statsData] Calculating stats with alumni:', alumni, 'events:', events);
      
      if (!Array.isArray(alumni) || !Array.isArray(events)) {
        console.log('🔍 [statsData] Invalid data arrays, returning defaults');
        return { totalAlumni: 0, totalEvents: 0, upcomingEvents: 0, activeUsers: 0, pendingClearanceCount: 0 };
      }
      
      const totalAlumni = alumni.filter(person => person && typeof person === 'object').length;
      const totalEvents = events.filter(event => event && typeof event === 'object').length;
      const upcomingEventsCount = events.filter(event => {
        if (!event || !event.date) return false;
        try {
          return new Date(event.date) > new Date();
        } catch (e) {
          console.warn('🔍 [statsData] Invalid event date:', event.date);
          return false;
        }
      }).length;
      
      const activeUsers = alumni.filter(user => {
        if (!user || !user.lastLogin) return false;
        try {
          return new Date(user.lastLogin) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        } catch (e) {
          console.warn('🔍 [statsData] Invalid user lastLogin:', user.lastLogin);
          return false;
        }
      }).length;
      
      const pendingClearanceCount = alumni.filter(a => {
        if (!a) return false;
        return a.status === "pending_approval" && a.isGraduating === true;
      }).length;
      
      const result = { totalAlumni, totalEvents, upcomingEvents: upcomingEventsCount, activeUsers, pendingClearanceCount };
      console.log('🔍 [statsData] Calculated stats:', result);
      return result;
    } catch (e) {
      console.error("Error calculating statsData:", e);
      return { totalAlumni: 0, totalEvents: 0, upcomingEvents: 0, activeUsers: 0, pendingClearanceCount: 0 };
    }
  }, [alumni, events]);

  const alumniStatsChartsData = useMemo(() => {
    try {
      console.log('🔍 [alumniStatsChartsData] Calculating with alumni:', alumni);
      
      if (!Array.isArray(alumni)) {
        console.log('🔍 [alumniStatsChartsData] Alumni is not an array, returning defaults');
        return { faculty: {}, department: {}, graduationYear: {}, country: {} };
      }
      
      const stats = { faculty: {}, department: {}, graduationYear: {}, country: {} };
      
      alumni.forEach((person, index) => {
        try {
          // Safety check for person object
          if (!person || typeof person !== 'object') {
            console.warn('🔍 [alumniStatsChartsData] Skipping invalid person at index:', index, person);
            return;
          }
          
          console.log('🔍 [alumniStatsChartsData] Processing person:', person);
          
          if (person.faculty) stats.faculty[person.faculty] = (stats.faculty[person.faculty] || 0) + 1;
          if (person.department) stats.department[person.department] = (stats.department[person.department] || 0) + 1;
          if (person.graduationYear) stats.graduationYear[person.graduationYear] = (stats.graduationYear[person.graduationYear] || 0) + 1;
          
          // Extract country from contactInfo object with safety checks
          const contactInfo = person.contactInfo || {};
          const country = contactInfo.country || person.country || 'Not specified';
          if (country && country !== 'Not specified') {
            stats.country[country] = (stats.country[country] || 0) + 1;
          }
        } catch (personError) {
          console.error('🔍 [alumniStatsChartsData] Error processing person at index:', index, personError);
        }
      });
      
      console.log('🔍 [alumniStatsChartsData] Calculated stats:', stats);
      return stats;
    } catch (e) {
      console.error("Error calculating alumniStatsChartsData:", e);
      return { faculty: {}, department: {}, graduationYear: {}, country: {} };
    }
  }, [alumni]);

  const adminTabsConfig = useMemo(() => {
    try {
      console.log('🔍 [adminTabsConfig] Creating tabs config with alumni:', alumni, 'events:', events);
      
      // Ensure alumni and events are arrays
      const safeAlumni = Array.isArray(alumni) ? alumni : [];
      const safeEvents = Array.isArray(events) ? events : [];
      
      return [
        { 
          value: "alumni", 
          label: "Alumni Users", 
          icon: Users, 
          permission: PERMISSIONS.MANAGE_USERS, 
          component: <AdminAlumniTab alumni={safeAlumni} onExportAlumni={handleExportAlumni} onShowImportDialog={() => setShowImportDialog(true)} onUserUpdate={handleAlumniUpdate} /> 
        },
        { 
          value: "events", 
          label: "Events & RSVPs", 
          icon: Calendar, 
          permission: PERMISSIONS.MANAGE_EVENTS, 
          component: <AdminEventsTab events={safeEvents} onExportEvents={handleExportEvents} onEventUpdate={handleEventUpdate} /> 
        },
        { 
          value: "elections", 
          label: "Elections", 
          icon: Vote, 
          permission: PERMISSIONS.MANAGE_ELECTIONS, 
          component: <AdminElectionsTab /> 
        },
        { 
          value: "homepage", 
          label: "Homepage Editor", 
          icon: Home, 
          permission: PERMISSIONS.EDIT_HOMEPAGE, 
          component: <AdminHomepageTab /> 
        },
        { 
          value: "news", 
          label: "News Management", 
          icon: Newspaper, 
          permission: PERMISSIONS.MANAGE_NEWS, 
          component: <Card><CardContent className="pt-6"><NewsPage /></CardContent></Card> 
        },
        { 
          value: "jobs", 
          label: "Job Board", 
          icon: Briefcase, 
          permission: PERMISSIONS.MANAGE_JOBS, 
          component: <Card><CardContent className="pt-6"><AdminJobsTab /></CardContent></Card> 
        },
        { 
          value: "community", 
          label: "Community Moderation", 
          icon: MessageSquare, 
          permission: PERMISSIONS.MODERATE_COMMUNITY, 
          component: <Card><CardContent className="pt-6"><CommunityModerationTab /></CardContent></Card> 
        },
        { 
          value: "surveys", 
          label: "Surveys", 
          icon: ListOrdered, 
          permission: PERMISSIONS.MANAGE_SURVEYS, 
          component: <Card><CardContent className="pt-6"><SurveyPage /></CardContent></Card> 
        },
        { 
          value: "clearance", 
          label: "Clearance Requests", 
          icon: CheckSquare, 
          permission: PERMISSIONS.APPROVE_CLEARANCE, 
          component: <ClearanceRequestsDialog open={true} onOpenChange={() => {}} onRequestsUpdated={() => triggerDataLoad(true)} isTabContent={true} /> 
        },
        { 
          value: "settings", 
          label: "Platform Settings", 
          icon: Settings, 
          permission: PERMISSIONS.MANAGE_PLATFORM_SETTINGS, 
          component: <PlatformSettingsTab /> 
        },
      ];
    } catch (e) {
      console.error("Error creating adminTabsConfig:", e);
      return [];
    }
  }, [alumni, events, handleAlumniUpdate, handleEventUpdate, handleExportAlumni, handleExportEvents, triggerDataLoad]);

  const availableTabs = useMemo(() => {
      if (!safeCurrentUser || safeCurrentUser.role !== 'admin') return [];
      const filteredTabs = adminTabsConfig.filter(tab => hasPermission(tab.permission));
      console.log('AdminPage - Available tabs:', filteredTabs.map(t => ({ value: t.value, label: t.label, permission: t.permission }))); // Debug log
      console.log('AdminPage - Current user:', safeCurrentUser); // Debug log
      return filteredTabs;
  }, [adminTabsConfig, hasPermission, safeCurrentUser]);
  
  useEffect(() => {
    if (!initialAuthCheckComplete || isLoading || !safeCurrentUser || safeCurrentUser.role !== 'admin') {
        return; 
    }

    // Only set the initial tab if no tab is currently selected
    if (availableTabs.length > 0 && !activeTab) {
        console.log('🔍 [AdminPage] Setting initial tab to:', availableTabs[0].value);
        setActiveTab(availableTabs[0].value);
    }
  }, [availableTabs, activeTab, safeCurrentUser, isLoading, initialAuthCheckComplete]);

  // Add safety check for currentUser
  if (!safeCurrentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  // Check if user is admin
  if (safeCurrentUser.role !== 'admin') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  // Set tab from hash on mount - only run once
  useEffect(() => {
    if (location.hash && availableTabs.length > 0 && !activeTab) {
      const hashTab = location.hash.replace('#', '');
      if (availableTabs.some(t => t.value === hashTab)) {
        console.log('🔍 [AdminPage] Setting tab from hash:', hashTab);
        setActiveTab(hashTab);
      }
    }
  }, [location.hash, availableTabs]); // Removed activeTab from dependencies to prevent conflicts

  // Update hash when tab changes - only when user manually changes tab
  useEffect(() => {
    if (activeTab && location.hash !== `#${activeTab}`) {
      console.log('🔍 [AdminPage] Updating hash for tab:', activeTab);
      navigate(`#${activeTab}`, { replace: true });
    }
  }, [activeTab, navigate, location.hash]);

  if (!initialAuthCheckComplete || safeCurrentUser === undefined) {
    return <AdminPageLoading />;
  }
  
  if (error) {
      return <AdminPageError error={error} onRetry={() => {
        if(safeCurrentUser && safeCurrentUser.role === 'admin') {
          triggerDataLoad(true);
        } else {
          setError("Authorization failed. Please log in as an admin.");
        }
      }} />;
  }
  
  if (isLoading) { 
      return <AdminPageLoading />;
  }

  if (availableTabs.length === 0) {
      return <AdminPageNoPermissions />;
  }
  
  // Wrap the entire render in try-catch to prevent any rendering errors
  try {
    console.log('🔍 [AdminPage] Rendering with safeCurrentUser:', safeCurrentUser);
    console.log('🔍 [AdminPage] Available tabs:', availableTabs);
    console.log('🔍 [AdminPage] Active tab:', activeTab);
    
    return (
      <PageTransition>
        <div className="max-w-full mx-auto px-2 sm:px-4 lg:px-6 py-8 bg-gray-50 dark:bg-slate-900 min-h-screen">
          <AdminPageHeader />
          <Suspense fallback={<SuspenseFallback />}>
            {safeCurrentUser && safeCurrentUser.role === 'admin' && (
              <>
                <AdminStats stats={statsData} onShowClearanceDialog={() => hasPermission(PERMISSIONS.APPROVE_CLEARANCE) && setShowClearanceDialogAsModal(true)} />
                {hasPermission(PERMISSIONS.MANAGE_USERS) && (
                  <StatisticsCharts alumniStats={alumniStatsChartsData} />
                )}
              </>
            )}
          </Suspense>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-10">
            <div className="mb-20 bg-gray-200 dark:bg-slate-800 rounded-lg shadow-md p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
                {availableTabs.map(tab => (
                  <TabsTrigger 
                    key={tab.value} 
                    value={tab.value} 
                    className="py-3 text-base font-semibold flex items-center justify-center gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-lg"
                  >
                    <tab.icon className="h-5 w-5" /> {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>

            <Suspense fallback={<SuspenseFallback />}>
              {availableTabs.map(tab => (
                <TabsContent key={tab.value} value={tab.value} className="mt-0">
                  {tab.component}
                </TabsContent>
              ))}
            </Suspense>
          </Tabs>
          
          <Suspense fallback={<SuspenseFallback />}>
            {safeCurrentUser && safeCurrentUser.role === 'admin' && hasPermission(PERMISSIONS.UPLOAD_USERS) && <ImportDialog open={showImportDialog} onOpenChange={setShowImportDialog} onImportSuccess={() => triggerDataLoad(true)} />}
            {safeCurrentUser && safeCurrentUser.role === 'admin' && hasPermission(PERMISSIONS.APPROVE_CLEARANCE) && (
              <ClearanceRequestsDialog 
                open={showClearanceDialogAsModal} 
                onOpenChange={setShowClearanceDialogAsModal}
                onRequestsUpdated={() => triggerDataLoad(true)}
                isTabContent={false}
              />
            )}
          </Suspense>
        </div>
      </PageTransition>
    );
  } catch (renderError) {
    console.error('🔍 [AdminPage] Render error:', renderError);
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Render Error</h2>
          <p className="text-gray-600">Something went wrong while rendering the admin panel.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }
};

export default AdminPage;
