import React, { useState } from 'react';
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, UserCheck, Plus } from "lucide-react";
import CheckInDialog from "@/components/events/CheckInDialog";
import CreateEventDialog from "@/components/events/CreateEventDialog";

const AdminEventsTab = ({ events, onExportEvents, onEventUpdate }) => {
  const [selectedEventForCheckIn, setSelectedEventForCheckIn] = useState(null);
  const [isCheckInDialogOpen, setIsCheckInDialogOpen] = useState(false);
  const [isCreateEventDialogOpen, setIsCreateEventDialogOpen] = useState(false);

  const handleOpenCheckInDialog = (event) => {
    setSelectedEventForCheckIn(event);
    setIsCheckInDialogOpen(true);
  };

  const handleCloseCheckInDialog = () => {
    setSelectedEventForCheckIn(null);
    setIsCheckInDialogOpen(false);
  };

  const handleEventUpdatedInDialog = (updatedEvent) => {
    console.log('🔍 [AdminEventsTab] handleEventUpdatedInDialog called with:', updatedEvent);
    
    // Safety check for updatedEvent
    if (!updatedEvent || !updatedEvent.id) {
      console.warn('🔍 [AdminEventsTab] Invalid updatedEvent in handleEventUpdatedInDialog:', updatedEvent);
      return;
    }
    
    if (onEventUpdate) {
      try {
        console.log('🔍 [AdminEventsTab] Calling onEventUpdate with:', updatedEvent);
        onEventUpdate(updatedEvent);
      } catch (error) {
        console.error('🔍 [AdminEventsTab] Error in onEventUpdate:', error);
      }
    }
    
    // Find the event in the local list and update it to reflect changes immediately in AdminEventsTab
    // Safety check for events array
    if (Array.isArray(events)) {
      const updatedEventsList = events.map(event => {
        if (!event || !event.id) {
          console.warn('🔍 [AdminEventsTab] Invalid event in events array:', event);
          return event;
        }
        return event.id === updatedEvent.id ? updatedEvent : event;
      });
      console.log('🔍 [AdminEventsTab] Updated events list:', updatedEventsList);
    }
    // This local update is for immediate UI feedback. The main list is updated via onEventUpdate prop.
  };

  const handleCreateEvent = (newEvent) => {
    if (onEventUpdate) {
      onEventUpdate(newEvent); 
    }
    setIsCreateEventDialogOpen(false);
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <CardTitle>Events Management</CardTitle>
          <div className="flex gap-2">
            <Button onClick={() => setIsCreateEventDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </Button>
            <Button onClick={onExportEvents}>
              <Download className="h-4 w-4 mr-2" />
              Export Events
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Fee</TableHead>
                  <TableHead className="text-center">Attendees</TableHead>
                  <TableHead className="text-center">Payment Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(events || []).map((event) => {
                  // attendees is an integer count, not an array
                  const totalAttendees = event.attendees || 0;
                  const paidAttendees = 0; // TODO: Implement when we have attendee details
                  const freeAttendees = 0; // TODO: Implement when we have attendee details
                  
                  return (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.title}</TableCell>
                      <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                      <TableCell>{event.location}</TableCell>
                      <TableCell>{event.type}</TableCell>
                      <TableCell>
                        {parseFloat(event.fee || 0) > 0 ? (
                          <span className="text-green-600 font-medium">
                            ${parseFloat(event.fee).toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-gray-500">Free</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">{totalAttendees}</TableCell>
                      <TableCell className="text-center">
                        {parseFloat(event.fee || 0) > 0 ? (
                          <div className="text-xs">
                            <div className="text-green-600">{paidAttendees} Paid</div>
                            <div className="text-gray-500">{freeAttendees} Free</div>
                          </div>
                        ) : (
                          <span className="text-gray-500">Free Event</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right space-x-1">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleOpenCheckInDialog(event)}
                          aria-label={`Check-in for ${event.title}`}
                        >
                          <UserCheck className="h-4 w-4 mr-1 sm:mr-2" />
                          <span className="hidden sm:inline">Check-in</span>
                        </Button>
                        <Link to={`/events/${event.id}`}>
                          <Button variant="ghost" size="icon" aria-label={`View ${event.title}`}>
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
                 {(!events || events.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">
                      No events found. Create your first event!
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {selectedEventForCheckIn && (
        <CheckInDialog
          isOpen={isCheckInDialogOpen}
          onClose={handleCloseCheckInDialog}
          event={selectedEventForCheckIn}
          onEventUpdated={handleEventUpdatedInDialog}
        />
      )}

      <CreateEventDialog
        isOpen={isCreateEventDialogOpen}
        onClose={() => setIsCreateEventDialogOpen(false)}
        onEventCreated={handleCreateEvent}
      />
    </>
  );
};

export default AdminEventsTab;