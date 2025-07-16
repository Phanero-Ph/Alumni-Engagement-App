import React, { Suspense, lazy, useEffect, useMemo } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import SuspenseFallback from "@/components/SuspenseFallback";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import DataInitializer from "@/components/DataInitializer";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Toaster } from "@/components/ui/toaster";
import ScrollToTop from "@/components/routing/ScrollToTop";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useDocumentTitleUpdater } from "@/hooks/useDocumentTitleUpdater";
import { useGlobalEventListeners } from "@/hooks/useGlobalEventListeners";
import { STORAGE_KEYS, fetchData } from "@/lib/storage"; 
import ChatWidget from "@/components/chat/ChatWidget";
import { AuthProvider } from "@/contexts/SupabaseAuthContext";

const AppRoutes = lazy(() => import("@/AppRoutes"));


const AppContent = React.memo(({ currentUser }) => {
  return (
    <AppLayout>
      <Suspense fallback={<SuspenseFallback />}>
          <AppRoutes currentUser={currentUser} />
      </Suspense>
      {currentUser && <ChatWidget currentUser={currentUser} />}
    </AppLayout>
  );
});
AppContent.displayName = 'AppContent';


const AppRootErrorBoundary = ({ children }) => {
  return <ErrorBoundary>{children}</ErrorBoundary>;
};


function App() {
  const { currentUser, setCurrentUser } = useCurrentUser();
  const updateDocumentTitle = useDocumentTitleUpdater();
  
  useGlobalEventListeners(setCurrentUser, updateDocumentTitle);

  const platformSettings = useMemo(() => {
    return fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
  }, []); 

  useEffect(() => {
    if (platformSettings && platformSettings.siteTitle) {
      document.title = platformSettings.siteTitle;
    } else {
      document.title = "Alumni Konnect"; 
    }
  }, [platformSettings]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.PLATFORM_SETTINGS || e.type === 'platformSettingsUpdate') {
        const newSettings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
        if (newSettings && newSettings.siteTitle) {
          document.title = newSettings.siteTitle;
        } else {
          document.title = "Alumni Konnect";
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('platformSettingsUpdate', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('platformSettingsUpdate', handleStorageChange);
    };
  }, []);


  return (
    <AppRootErrorBoundary>
      <Router>
        <ScrollToTop />
        <ThemeProvider defaultTheme="light" storageKey="alumni-konnect-theme">
          <AuthProvider>
            <DataInitializer>
              <AppContent currentUser={currentUser} />
              <Toaster />
            </DataInitializer>
          </AuthProvider>
        </ThemeProvider>
      </Router>
    </AppRootErrorBoundary>
  );
}

export default App;