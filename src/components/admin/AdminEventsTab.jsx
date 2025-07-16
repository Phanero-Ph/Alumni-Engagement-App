import React, { useState } from 'react';
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink, UserCheck } from "lucide-react";
import CheckInDialog from "@/components/events/CheckInDialog";

const AdminEventsTab = ({ events, onExportEvents, onEventUpdate }) => {
  const [selectedEventForCheckIn, setSelectedEventForCheckIn] = useState(null);
  const [isCheckInDialogOpen, setIsCheckInDialogOpen] = useState(false);

  const handleOpenCheckInDialog = (event) => {
    setSelectedEventForCheckIn(event);
    setIsCheckInDialogOpen(true);
  };

  const handleCloseCheckInDialog = () => {
    setSelectedEventForCheckIn(null);
    setIsCheckInDialogOpen(false);
  };

  const handleEventUpdatedInDialog = (updatedEvent) => {
    if (onEventUpdate) {
      onEventUpdate(updatedEvent); 
    }
    // Find the event in the local list and update it to reflect changes immediately in AdminEventsTab
    const updatedEventsList = events.map(event => event.id === updatedEvent.id ? updatedEvent : event);
    // This local update is for immediate UI feedback. The main list is updated via onEventUpdate prop.
  };


  return (
    <>
      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <CardTitle>Events Management</CardTitle>
          <Button onClick={onExportEvents}>
            <Download className="h-4 w-4 mr-2" />
            Export Events
          </Button>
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
                  <TableHead className="text-center">Attendees</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(events || []).map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-medium">{event.title}</TableCell>
                    <TableCell>{new Date(event.date).toLocaleDateString()}</TableCell>
                    <TableCell>{event.location}</TableCell>
                    <TableCell>{event.type}</TableCell>
                    <TableCell className="text-center">{event.attendees?.length || 0}</TableCell>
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
                ))}
                 {(!events || events.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">
                      No events found.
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
    </>
  );
};

export default AdminEventsTab;