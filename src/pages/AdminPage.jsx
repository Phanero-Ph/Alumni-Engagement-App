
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
const AdminElectionsTab = lazy(() => import("@/components/admin/elections/AdminElectionsTab"));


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

  const loadData = useCallback(async (showToastOnSuccess = false) => {
    if (!currentUser || currentUser.role !== 'admin') {
      setError("User is not authorized to fetch admin data.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [eventsData, alumniData] = await Promise.all([
        fetchData(STORAGE_KEYS.EVENTS),
        fetchData(STORAGE_KEYS.ALUMNI)
      ]);
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setAlumni(Array.isArray(alumniData) ? alumniData : []);
      if (showToastOnSuccess) {
        toast({ title: "Data Refreshed", description: "Latest data loaded successfully." });
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError("Failed to load data. Please try again.");
      toast({ title: "Error", description: "Failed to load admin data.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [toast, currentUser]);

  useEffect(() => {
    if (loadDataTrigger > 0) { 
      loadData();
    }
  }, [loadDataTrigger, loadData]);


  return { events, alumni, isLoading, error, loadData, setEvents, setAlumni, setIsLoading, setError };
};


const AdminPage = () => {
  const { hasPermission, currentUser } = usePermissions();
  
  const [loadDataTrigger, setLoadDataTrigger] = useState(0);
  const { events, alumni, isLoading, error, setEvents, setIsLoading, setError } = useAdminData(currentUser, loadDataTrigger);

  const [showImportDialog, setShowImportDialog] = useState(false);
  const [showClearanceDialogAsModal, setShowClearanceDialogAsModal] = useState(false);
  const [activeTab, setActiveTab] = useState("");
  const [initialAuthCheckComplete, setInitialAuthCheckComplete] = useState(false);

  const { toast } = useToast();

  const triggerDataLoad = useCallback((showToast = false) => {
    setLoadDataTrigger(prev => prev + 1);
  }, []);
  

  useEffect(() => {
    if (currentUser) {
      if (currentUser.role !== 'admin') {
        setError("User is not authorized to view this page.");
        setIsLoading(false); 
      } else {
        triggerDataLoad(); 
      }
    } else if (currentUser === null) { 
       setError("Authentication required. Please log in.");
       setIsLoading(false);
    }
    if (currentUser !== undefined) {
        setInitialAuthCheckComplete(true);
    }
  }, [currentUser, setError, setIsLoading, triggerDataLoad]); 
  
  const handleEventUpdate = useCallback((updatedEvent) => {
    try {
      setEvents(prevEvents => 
        prevEvents.map(event => event.id === updatedEvent.id ? updatedEvent : event)
      );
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
      const data = prepareEventsForExport(events);
      exportToExcel(data, 'events_data');
      toast({ title: "Success", description: "Events data exported successfully!" });
    } catch (exportError) {
      console.error("Failed to export events data:", exportError);
      toast({ title: "Error", description: "Failed to export events data.", variant: "destructive" });
    }
  }, [events, hasPermission, toast]);

  const statsData = useMemo(() => {
    try {
      if (!Array.isArray(alumni) || !Array.isArray(events)) return { totalAlumni: 0, totalEvents: 0, upcomingEvents: 0, activeUsers: 0, pendingClearanceCount: 0 };
      const totalAlumni = alumni.length;
      const totalEvents = events.length;
      const upcomingEventsCount = events.filter(event => new Date(event.date) > new Date()).length;
      const activeUsers = alumni.filter(user => user.lastLogin && new Date(user.lastLogin) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length;
      const pendingClearanceCount = alumni.filter(a => a.status === "pending_approval" && a.isGraduating === true).length;
      return { totalAlumni, totalEvents, upcomingEvents: upcomingEventsCount, activeUsers, pendingClearanceCount };
    } catch (e) {
      console.error("Error calculating statsData:", e);
      return { totalAlumni: 0, totalEvents: 0, upcomingEvents: 0, activeUsers: 0, pendingClearanceCount: 0 };
    }
  }, [alumni, events]);

  const alumniStatsChartsData = useMemo(() => {
    try {
      if (!Array.isArray(alumni)) return { faculty: {}, department: {}, graduationYear: {}, country: {} };
      const stats = { faculty: {}, department: {}, graduationYear: {}, country: {} };
      alumni.forEach(person => {
        if (person.academicInfo?.faculty) stats.faculty[person.academicInfo.faculty] = (stats.faculty[person.academicInfo.faculty] || 0) + 1;
        if (person.academicInfo?.department) stats.department[person.academicInfo.department] = (stats.department[person.academicInfo.department] || 0) + 1;
        if (person.academicInfo?.graduationYear) stats.graduationYear[person.academicInfo.graduationYear] = (stats.graduationYear[person.academicInfo.graduationYear] || 0) + 1;
        const country = person.contactInfo?.country || person.country;
        if (country) stats.country[country] = (stats.country[country] || 0) + 1;
      });
      return stats;
    } catch (e) {
      console.error("Error calculating alumniStatsChartsData:", e);
      return { faculty: {}, department: {}, graduationYear: {}, country: {} };
    }
  }, [alumni]);

  const adminTabsConfig = useMemo(() => [
    { value: "alumni", label: "Alumni Users", icon: Users, permission: PERMISSIONS.MANAGE_USERS, component: <AdminAlumniTab alumni={alumni} onExportAlumni={handleExportAlumni} onShowImportDialog={() => setShowImportDialog(true)} onUserUpdate={handleAlumniUpdate} /> },
    { value: "events", label: "Events & RSVPs", icon: Calendar, permission: PERMISSIONS.MANAGE_EVENTS, component: <AdminEventsTab events={events} onExportEvents={handleExportEvents} onEventUpdate={handleEventUpdate} /> },
    { value: "elections", label: "Elections", icon: Vote, permission: PERMISSIONS.MANAGE_ELECTIONS, component: <AdminElectionsTab /> },
    { value: "homepage", label: "Homepage Editor", icon: Home, permission: PERMISSIONS.EDIT_HOMEPAGE, component: <AdminHomepageTab /> },
    { value: "news", label: "News Management", icon: Newspaper, permission: PERMISSIONS.MANAGE_NEWS, component: <Card><CardContent className="pt-6"><NewsPage /></CardContent></Card> },
    { value: "jobs", label: "Job Board", icon: Briefcase, permission: PERMISSIONS.MANAGE_JOBS, component: <Card><CardContent className="pt-6"><JobsPage /></CardContent></Card> },
    { value: "community", label: "Community Hub", icon: MessageSquare, permission: PERMISSIONS.MODERATE_COMMUNITY, component: <Card><CardContent className="pt-6"><CommunityPage /></CardContent></Card> },
    { value: "surveys", label: "Surveys", icon: ListOrdered, permission: PERMISSIONS.MANAGE_USERS, component: <Card><CardContent className="pt-6"><SurveyPage /></CardContent></Card> },
    { value: "clearance", label: "Clearance Requests", icon: CheckSquare, permission: PERMISSIONS.APPROVE_CLEARANCE, component: <ClearanceRequestsDialog open={true} onOpenChange={() => {}} onRequestsUpdated={() => triggerDataLoad(true)} isTabContent={true} /> },
    { value: "settings", label: "Platform Settings", icon: Settings, permission: PERMISSIONS.MANAGE_PLATFORM_SETTINGS, component: <PlatformSettingsTab /> },
  ], [alumni, events, handleAlumniUpdate, handleEventUpdate, handleExportAlumni, handleExportEvents, triggerDataLoad]);

  const availableTabs = useMemo(() => {
      if (!currentUser || currentUser.role !== 'admin') return [];
      return adminTabsConfig.filter(tab => hasPermission(tab.permission));
  }, [adminTabsConfig, hasPermission, currentUser]);
  
  useEffect(() => {
    if (!initialAuthCheckComplete || isLoading || !currentUser || currentUser.role !== 'admin') {
        return; 
    }

    if (availableTabs.length > 0) {
        const currentTabIsValid = availableTabs.some(t => t.value === activeTab);
        if (!activeTab || !currentTabIsValid) {
            setActiveTab(availableTabs[0].value);
        }
    } else {
        setActiveTab(""); 
    }
  }, [availableTabs, activeTab, currentUser, isLoading, initialAuthCheckComplete]);

  if (!initialAuthCheckComplete || currentUser === undefined) {
    return <AdminPageLoading />;
  }
  
  if (error) {
      return <AdminPageError error={error} onRetry={() => {
        if(currentUser && currentUser.role === 'admin') {
          triggerDataLoad(true);
        } else {
          setError("Authorization failed. Please log in as an admin.");
        }
      }} />;
  }
  
  if (!currentUser || currentUser.role !== 'admin') {
    return <AdminPageError error="Access Denied. Please log in as an administrator." onRetry={() => window.location.href = '/login'} />;
  }
  
  if (isLoading) { 
      return <AdminPageLoading />;
  }

  if (availableTabs.length === 0) {
      return <AdminPageNoPermissions />;
  }
  
  return (
    <PageTransition>
      <div className="max-w-full mx-auto px-2 sm:px-4 lg:px-6 py-8 bg-gray-50 dark:bg-slate-900 min-h-screen">
        <AdminPageHeader />
        <Suspense fallback={<SuspenseFallback />}>
          {currentUser && currentUser.role === 'admin' && (
            <>
              <AdminStats stats={statsData} onShowClearanceDialog={() => hasPermission(PERMISSIONS.APPROVE_CLEARANCE) && setShowClearanceDialogAsModal(true)} />
              {hasPermission(PERMISSIONS.MANAGE_USERS) && <StatisticsCharts alumniStats={alumniStatsChartsData} />}
            </>
          )}
        </Suspense>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-10">
          <TabsList className="mb-6 grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 p-2 bg-gray-200 dark:bg-slate-800 rounded-lg shadow-md">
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

          <Suspense fallback={<SuspenseFallback />}>
            {availableTabs.map(tab => (
              <TabsContent key={tab.value} value={tab.value} forceMount={false} >
                 <ErrorBoundary>
                  {tab.component}
                 </ErrorBoundary>
              </TabsContent>
            ))}
          </Suspense>
        </Tabs>
        
        <Suspense fallback={<SuspenseFallback />}>
          {currentUser && currentUser.role === 'admin' && hasPermission(PERMISSIONS.UPLOAD_USERS) && <ImportDialog open={showImportDialog} onOpenChange={setShowImportDialog} onImportSuccess={() => triggerDataLoad(true)} />}
          {currentUser && currentUser.role === 'admin' && hasPermission(PERMISSIONS.APPROVE_CLEARANCE) && (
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
};

export default AdminPage;
