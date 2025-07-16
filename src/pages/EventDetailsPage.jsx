import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Edit, CheckSquare, UserPlus } from "lucide-react";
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
  const currentUser = getCurrentUserFromStorage();
  const isAdmin = currentUser?.role === "admin";
  const isOrganizer = currentUser?.id === event?.organizerId;
  const canEdit = isAdmin || isOrganizer;
  const isPastEvent = event ? new Date(event.date) < new Date() : false;
  const canCheckIn = canEdit && !isPastEvent;
  const isAttending = event?.attendees?.some(attendee => 
    typeof attendee === 'string' ? attendee === currentUser?.id : attendee.id === currentUser?.id
  );

  const loadEventAndAttendees = useCallback(async () => {
    setLoading(true);
    try {
      const events = fetchData(STORAGE_KEYS.EVENTS) || [];
      const alumni = fetchData(STORAGE_KEYS.ALUMNI) || [];
      
      if (!Array.isArray(events)) {
        throw new Error("Invalid events data");
      }

      const foundEvent = events.find(e => e.id === id);
      if (!foundEvent) {
        toast({
          title: "Error",
          description: "Event not found.",
          variant: "destructive"
        });
        navigate("/events");
        return;
      }

      const attendeeDetails = isAdmin ? (foundEvent.attendees || []).map(attendee => {
        if (typeof attendee === 'string') {
          const alumnus = alumni.find(a => a.id === attendee);
          return {
            ...(alumnus || { id: attendee, name: "Unknown User", email: "N/A" }),
            isGuest: false,
            checkedIn: foundEvent.checkedInAttendees?.includes(attendee)
          };
        }
        return {
          ...attendee,
          isGuest: true,
          checkedIn: foundEvent.checkedInAttendees?.includes(attendee.id)
        };
      }) : [];

      setEvent(foundEvent);
      setAttendees(attendeeDetails);
    } catch (error) {
      console.error("Failed to load event:", error);
      toast({
        title: "Error",
        description: "Could not load event details.",
        variant: "destructive"
      });
      navigate("/events");
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast, isAdmin]);

  useEffect(() => {
    loadEventAndAttendees();
  }, [loadEventAndAttendees]);

  const handleExportRSVP = () => {
    try {
      const exportData = attendees.map(attendee => ({
        'First Name': attendee.firstName || attendee.name?.split(' ')[0] || '',
        'Last Name': attendee.surname || (attendee.name?.split(' ').slice(1).join(' ')) || '',
        'Email': attendee.email,
        'Type': attendee.isGuest ? 'Guest' : 'Member',
        'Status': attendee.checkedIn ? 'Checked In' : 'Not Checked In'
      }));

      const success = exportToExcel(
        exportData,
        `${event.title.replace(/[^a-zA-Z0-9]/g, '_')}_attendees`,
        'Attendees'
      );

      if (success) {
        toast({
          title: "Success",
          description: "RSVP list exported successfully"
        });
      } else {
        throw new Error("Export failed");
      }
    } catch (error) {
      console.error("Export error:", error);
      toast({
        title: "Error",
        description: "Failed to export RSVP list",
        variant: "destructive"
      });
    }
  };
  
  const processPayment = async (paymentEvent, paymentData, user) => {
    if (paymentEvent.fee > 0) {
      const paymentType = 'event_fee';
      const successQueryParam = 'event_payment_success';
      const cancelQueryParam = 'event_payment_cancelled';
      
      if (paymentEvent.paymentMethod === "stripe") {
        if (!paymentEvent.stripePriceId) {
          throw new Error("Stripe Price ID is not configured for this event.");
        }
        await createCheckoutSession(paymentEvent.stripePriceId, 1, paymentData, successQueryParam, cancelQueryParam);
      } else if (paymentEvent.paymentUrl) {
        let paymentLink = paymentEvent.paymentUrl;
        if (!paymentLink.startsWith('http://') && !paymentLink.startsWith('https://')) {
          paymentLink = `https://${paymentLink}`;
        }
        const params = new URLSearchParams();
        params.append('client_reference_id', paymentData.id);
        params.append('user_id', paymentData.id);
        if (paymentData.email) {
          params.append('prefilled_email', paymentData.email);
          params.append('email', paymentData.email);
        }
        params.append('payment_type', paymentType);
        params.append('event_id', paymentEvent.id);
        params.append('success_url', `${window.location.origin}${window.location.pathname}?payment_status=${successQueryParam}&event_id=${paymentEvent.id}&user_id=${paymentData.id}`);
        params.append('cancel_url', `${window.location.origin}${window.location.pathname}?payment_status=${cancelQueryParam}&event_id=${paymentEvent.id}&user_id=${paymentData.id}`);
        
        paymentLink += (paymentLink.includes('?') ? '&' : '?') + params.toString();
        window.location.href = paymentLink;
      } else {
        throw new Error("No valid payment method configured for this event.");
      }
    }
  };


  const handleGuestSubmit = async (guestData) => {
    try {
      const events = fetchData(STORAGE_KEYS.EVENTS);
      const eventIndex = events.findIndex(e => e.id === event.id);
      if (eventIndex === -1) throw new Error("Event not found during guest RSVP.");

      const updatedEventData = { ...events[eventIndex] };
      const newGuestWithId = { ...guestData, id: `guest_${Date.now()}`, isGuest: true };
      updatedEventData.attendees = [...updatedEventData.attendees, newGuestWithId];
      
      events[eventIndex] = updatedEventData;
      saveData(STORAGE_KEYS.EVENTS, events);
      setEvent(updatedEventData);
      
      toast({
        title: "Guest RSVP Successful",
        description: `${guestData.name} has been added to the RSVP list.`,
      });

      await processPayment(updatedEventData, newGuestWithId, currentUser);

      const alumni = fetchData(STORAGE_KEYS.ALUMNI);
      const updatedAttendeeDetails = updatedEventData.attendees.map(attendee => {
        if (typeof attendee === 'string') {
          const alumnus = alumni.find(a => a.id === attendee);
          return {
            ...(alumnus || { id: attendee, name: "Unknown User", email: "N/A" }),
            isGuest: false,
            checkedIn: updatedEventData.checkedInAttendees?.includes(attendee)
          };
        }
        return {
          ...attendee,
          isGuest: true, // Ensure this is correctly set for new guests
          checkedIn: updatedEventData.checkedInAttendees?.includes(attendee.id)
        };
      });
      setAttendees(updatedAttendeeDetails);

    } catch (error) {
      console.error("Guest RSVP error:", error);
      toast({
        title: "Guest RSVP Error",
        description: error.message || "Failed to add guest. Please try again.",
        variant: "destructive",
      });
      throw error; // Re-throw for the dialog to handle
    }
  };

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

    try {
      const events = fetchData(STORAGE_KEYS.EVENTS);
      const eventIndex = events.findIndex(e => e.id === event.id);
      if (eventIndex === -1) throw new Error("Event not found during RSVP.");

      const updatedEventData = { ...events[eventIndex] };
      const currentIsAttending = updatedEventData.attendees.some(att => typeof att === 'string' ? att === currentUser.id : att.id === currentUser.id);

      if (currentIsAttending) {
        updatedEventData.attendees = updatedEventData.attendees.filter(att => typeof att === 'string' ? att !== currentUser.id : att.id !== currentUser.id);
        toast({
          title: "RSVP Cancelled",
          description: "You have cancelled your RSVP."
        });
      } else {
        updatedEventData.attendees = [...updatedEventData.attendees, currentUser.id];
        toast({
          title: "RSVP Confirmed",
          description: "You have successfully RSVP'd to the event."
        });
         await processPayment(updatedEventData, currentUser, currentUser);
      }
      
      events[eventIndex] = updatedEventData;
      saveData(STORAGE_KEYS.EVENTS, events);
      setEvent(updatedEventData);

      const alumni = fetchData(STORAGE_KEYS.ALUMNI);
       const updatedAttendeeDetails = updatedEventData.attendees.map(attendee => {
        if (typeof attendee === 'string') {
          const alumnus = alumni.find(a => a.id === attendee);
          return {
            ...(alumnus || { id: attendee, name: "Unknown User", email: "N/A" }),
            isGuest: false,
            checkedIn: updatedEventData.checkedInAttendees?.includes(attendee)
          };
        }
        return {
          ...attendee,
          isGuest: true,
          checkedIn: updatedEventData.checkedInAttendees?.includes(attendee.id)
        };
      });
      setAttendees(updatedAttendeeDetails);


    } catch (error) {
      console.error("RSVP error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to process RSVP. Please try again.",
        variant: "destructive"
      });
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
      if (paymentStatus === 'event_payment_success') {
        toast({
          title: "Payment Successful",
          description: "Your payment for the event was successful.",
          className: "bg-green-500 text-white"
        });
        loadEventAndAttendees(); 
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
              isAttending={isAttending}
              handleRSVP={handleRSVP}
              handleOpenGuestDialog={() => setIsGuestDialogOpen(true)}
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
              handleExportRSVP={handleExportRSVP} 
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
          onSubmit={handleGuestSubmit}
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
             loadEventAndAttendees();
          }}
        />
      )}
    </div>
  );
};

export default EventDetailsPage;