import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, CheckSquare, UserPlus, Users } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { STORAGE_KEYS, fetchData, saveData, getCurrentUserFromStorage } from "@/lib/storage";
import { createCheckoutSession } from "@/lib/stripe";
import { exportToExcel } from "@/lib/exportUtils";
import EditEventDialog from "@/components/events/EditEventDialog";
import GuestRSVPDialog from "@/components/events/GuestRSVPDialog";
import CheckInDialog from "@/components/events/CheckInDialog";
import EventInformationDisplay from "@/components/events/EventInformationDisplay";
import EventActions from "@/components/events/EventActions";
import EventSidebarDetails from "@/components/events/EventSidebarDetails";
import EventAttendeesDialog from "@/components/admin/EventAttendeesDialog";

const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isGuestDialogOpen, setIsGuestDialogOpen] = useState(false);
  const [isCheckInDialogOpen, setIsCheckInDialogOpen] = useState(false);
  const [isAttendeesDialogOpen, setIsAttendeesDialogOpen] = useState(false);
  const [rsvpStatus, setRsvpStatus] = useState({ hasRSVPed: false, checkedIn: false });
  const currentUser = getCurrentUserFromStorage();
  const isAdmin = currentUser?.role === "admin";
  const isOrganizer = currentUser?.id === event?.organizerId;
  const canEdit = isAdmin || isOrganizer;
  const isPastEvent = event ? new Date(event.date) < new Date() : false;
  const canCheckIn = canEdit && !isPastEvent;

  const loadEventAndAttendees = useCallback(async () => {
    setLoading(true);
    try {
      // Fetch event from backend API
      const response = await fetch(`http://localhost:3002/api/events/${id}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Event not found');
      }

      const data = await response.json();
      const foundEvent = data.event;

      if (!foundEvent) {
        toast({
          title: "Error",
          description: "Event not found.",
          variant: "destructive"
        });
        navigate("/events");
        return;
      }

      // Check RSVP status if user is logged in
      const currentUser = getCurrentUserFromStorage();
      if (currentUser) {
        try {
          const token = localStorage.getItem('auth_token');
          const rsvpResponse = await fetch(`http://localhost:3002/api/events/${id}/rsvp-status`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
          });

          if (rsvpResponse.ok) {
            const rsvpData = await rsvpResponse.json();
            setRsvpStatus(rsvpData);
          }
        } catch (error) {
          // ignore
        }
      }

      setEvent(foundEvent);
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not load event details.",
        variant: "destructive"
      });
      navigate("/events");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadEventAndAttendees();
  }, [loadEventAndAttendees]);

    const handleRSVP = async () => {
    if (!currentUser) {
      toast({
        title: "Login Required",
        description: "Please log in to RSVP for events.",
        variant: "destructive"
      });
      navigate("/login");
      return;
    }

    // Check if user has a valid token
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast({
        title: "Authentication Error",
        description: "Please log in again to continue.",
        variant: "destructive"
      });
      navigate("/login");
      return;
    }

    try {
      // Use the current event state instead of trying to find it in local storage
      if (!event) {
        throw new Error("Event not found during RSVP.");
      }

      // Use the RSVP status from state
      const currentIsAttending = rsvpStatus.hasRSVPed;

      // Call backend API
      const response = await fetch(`http://localhost:3002/api/events/${event.id}/rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          action: currentIsAttending ? 'cancel' : 'rsvp'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        if (response.status === 401) {
          toast({
            title: "Authentication Error",
            description: "Please log in again to continue.",
            variant: "destructive"
          });
          navigate("/login");
          return;
        }
        
        if (response.status === 402 && errorData.paymentRequired) {
          // Handle payment required
          if (errorData.paymentUrl) {
            const paymentUrl = new URL(errorData.paymentUrl);
            paymentUrl.searchParams.set('event_id', errorData.eventId);
            paymentUrl.searchParams.set('user_id', errorData.userId);
            paymentUrl.searchParams.set('amount', errorData.amount);
            paymentUrl.searchParams.set('return_url', window.location.href);
            
            window.open(paymentUrl.toString(), '_blank');
            toast({
              title: "Payment Required",
              description: "Please complete payment to RSVP for this event. You will be redirected to the payment page.",
            });
            return;
          } else {
            toast({
              title: "Payment Required",
              description: "This event requires payment but no payment link is configured. Please contact the organizer.",
              variant: "destructive"
            });
            return;
          }
        }
        
        throw new Error(errorData.error || 'Failed to update RSVP status');
      }

      const result = await response.json();
      
      // Update event state with new attendees
      const updatedEvent = {
        ...event,
        attendees: result.attendees
      };
      
      // Update RSVP status
      setRsvpStatus({
        hasRSVPed: result.isAttending,
        checkedIn: rsvpStatus.checkedIn
      });
      
      // Update local storage for consistency
      const events = fetchData(STORAGE_KEYS.EVENTS) || [];
      const eventIndex = events.findIndex(e => e.id === event.id);
      if (eventIndex !== -1) {
        events[eventIndex] = updatedEvent;
        saveData(STORAGE_KEYS.EVENTS, events);
      }
      
      setEvent(updatedEvent);
      
      // Reload attendees for admin view
      if (isAdmin) {
        const alumni = fetchData(STORAGE_KEYS.ALUMNI) || [];
        // attendees is an integer count, not an array
        setAttendees([]); // TODO: Implement when we have attendee details
      }

      toast({
        title: "Success",
        description: result.message
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || "Failed to update RSVP status",
        variant: "destructive"
      });
    }
  };

  const handleGuestRSVP = async (guestData) => {
    try {
      console.log('🔍 [EventDetailsPage] Submitting guest RSVP:', guestData);
      
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/events/${event.id}/guest-rsvp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ guestData })
      });

      const data = await response.json();
      console.log('🔍 [EventDetailsPage] Guest RSVP response:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add guest');
      }

      // Refresh the event data to show updated attendee count
      await loadEventAndAttendees();
      
      return data;
    } catch (error) {
      console.error('🔍 [EventDetailsPage] Guest RSVP error:', error);
      throw error;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatTime = (dateString) => {
    if (!dateString) return "N/A";
    const options = { hour: 'numeric', minute: 'numeric', hour12: true };
    return new Date(dateString).toLocaleTimeString(undefined, options);
  };
  
  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const paymentStatus = queryParams.get('payment_status');
    const eventId = queryParams.get('event_id');
    const userId = queryParams.get('user_id') || queryParams.get('client_reference_id');

    if (eventId === id && userId) {
      if (paymentStatus === 'event_payment_success' || paymentStatus === 'success') {
        // Confirm payment with backend
        handlePaymentConfirmation(eventId, userId);
      }
    }
  }, [id]);

  const handlePaymentConfirmation = async (eventId, userId) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/events/${eventId}/confirm-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const result = await response.json();
        toast({
          title: "Payment Confirmed",
          description: result.message,
        });
        
        // Refresh event data
        await loadEventAndAttendees();
      } else {
        const errorData = await response.json();
        toast({
          title: "Payment Error",
          description: errorData.error || "Failed to confirm payment",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "Failed to confirm payment. Please contact support.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    const queryParams = new URLSearchParams(window.location.search);
    const paymentStatus = queryParams.get('payment_status');
    const eventId = queryParams.get('event_id');
    const userId = queryParams.get('user_id') || queryParams.get('client_reference_id');

    if (eventId === id && userId) {
      if (paymentStatus === 'event_payment_success' || paymentStatus === 'success') {
        // Confirm payment with backend
        handlePaymentConfirmation(eventId, userId);
      } else if (paymentStatus === 'event_payment_cancelled') {
        toast({
          title: "Payment Cancelled",
          description: "Your event payment was cancelled.",
          variant: "destructive"
        });
      }
      const newUrl = `${window.location.pathname}`;
      navigate(newUrl, { replace: true });
    }
  }, [id, navigate, toast, loadEventAndAttendees]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Event Not Found</h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">The event you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => navigate("/events")} className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Events
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-6 flex items-center justify-between">
        <Button variant="ghost" onClick={() => navigate("/events")} className="dark:text-gray-300 dark:hover:bg-slate-700">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Events
        </Button>
        <div className="flex gap-2">
          {isAdmin && (
            <Button onClick={() => setIsAttendeesDialogOpen(true)} variant="outline" className="dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700">
              <Users className="mr-2 h-4 w-4" />
              View Attendees
            </Button>
          )}
          {canCheckIn && (
            <Button onClick={() => setIsCheckInDialogOpen(true)} variant="outline" className="dark:text-gray-300 dark:border-slate-600 dark:hover:bg-slate-700">
              <CheckSquare className="mr-2 h-4 w-4" />
              Check-in
            </Button>
          )}
          {canEdit && (
            <Button onClick={() => setIsEditDialogOpen(true)} className="bg-primary hover:bg-primary/90">
              <Edit className="mr-2 h-4 w-4" />
              Edit Event
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <EventInformationDisplay 
              event={event} 
              isPastEvent={isPastEvent}
              formatDate={formatDate}
              formatTime={formatTime}
            />
            <EventActions
              isPastEvent={isPastEvent}
              isAttending={rsvpStatus.hasRSVPed}
              hasPaid={rsvpStatus.paymentStatus === 'paid'}
              handleRSVP={handleRSVP}
              handleOpenGuestDialog={() => setIsGuestDialogOpen(true)}
              event={event}
              currentUser={currentUser}
            />
          </motion.div>
        </div>

        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <EventSidebarDetails 
              event={event} 
              attendees={attendees} 
              isAdmin={isAdmin} 
              handleExportRSVP={() => {}} // You can implement export logic if needed
              currentUser={currentUser}
            />
          </motion.div>
        </div>
      </div>

      {isEditDialogOpen && (
        <EditEventDialog
          event={event}
          isOpen={isEditDialogOpen}
          onClose={() => setIsEditDialogOpen(false)}
          onEventUpdated={(updatedEvent) => {
             setEvent(updatedEvent); 
             loadEventAndAttendees();
          }}
        />
      )}

      {isGuestDialogOpen && (
        <GuestRSVPDialog
          isOpen={isGuestDialogOpen}
          onClose={() => setIsGuestDialogOpen(false)}
          onSubmit={handleGuestRSVP}
          event={event}
        />
      )}

      {isCheckInDialogOpen && (
        <CheckInDialog
          isOpen={isCheckInDialogOpen}
          onClose={() => setIsCheckInDialogOpen(false)}
          event={event}
          onEventUpdated={(updatedEvent) => {
            setEvent(updatedEvent);
            setAttendees([]); // TODO: Implement when we have attendee details
          }}
        />
      )}
      
      {isAttendeesDialogOpen && (
        <EventAttendeesDialog
          isOpen={isAttendeesDialogOpen}
          onClose={() => setIsAttendeesDialogOpen(false)}
          eventId={event.id}
          eventTitle={event.title}
        />
      )}
    </div>
  );
};

export default EventDetailsPage;