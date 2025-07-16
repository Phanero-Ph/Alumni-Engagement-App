import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getCurrentUserFromStorage } from "@/lib/storage";
import { useToast } from "@/components/ui/use-toast";
import { hasPermission as checkUserPermission } from "@/lib/permissions";

const AdminRoute = ({ children, requiredPermission }) => {
  const currentUser = getCurrentUserFromStorage();
  const location = useLocation();
  const { toast } = useToast();

  if (!currentUser) {
    toast({
      title: "Authentication Required",
      description: "Please log in to access this page.",
      variant: "destructive",
    });
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (currentUser.role !== "admin") {
    toast({
      title: "Access Denied",
      description: "Only administrators can access this page.",
      variant: "destructive",
    });
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // The temporary super admin override is handled within checkUserPermission
  // currentUser object itself is passed to checkUserPermission
  if (requiredPermission && !checkUserPermission(currentUser, requiredPermission)) {
    toast({
      title: "Permission Denied",
      description: "You do not have the necessary permissions to access this section.",
      variant: "destructive",
    });
    
    if (location.pathname !== "/admin") {
      return <Navigate to="/admin" state={{ from: location }} replace />;
    }
    // If already on /admin, AdminPage will handle displaying no permissions or a specific error.
  }

  return children;
};

export default AdminRoute;