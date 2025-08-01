import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Users, UserCheck } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const EventAttendeesDialog = ({ isOpen, onClose, eventId, eventTitle }) => {
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const loadAttendees = async () => {
    if (!eventId) return;
    
    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/events/${eventId}/attendees`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      if (!response.ok) {
        throw new Error('Failed to load attendees');
      }

      const data = await response.json();
      setAttendees(data.attendees);
    } catch (error) {
      console.error('Failed to load attendees:', error);
      toast({
        title: "Error",
        description: "Failed to load attendees.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (userId) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/events/${eventId}/check-in/${userId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });

      if (!response.ok) {
        throw new Error('Failed to update check-in status');
      }

      const data = await response.json();
      
      // Update the attendee in the list
      setAttendees(prev => prev.map(attendee => 
        attendee.user_id === userId 
          ? { ...attendee, checked_in: data.attendee.checked_in }
          : attendee
      ));

      toast({
        title: "Success",
        description: data.message
      });
    } catch (error) {
      console.error('Failed to update check-in status:', error);
      toast({
        title: "Error",
        description: "Failed to update check-in status.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    if (isOpen && eventId) {
      loadAttendees();
    }
  }, [isOpen, eventId]);

  const checkedInCount = attendees.filter(a => a.checked_in).length;
  const totalCount = attendees.length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Event Attendees - {eventTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Summary</span>
                <Badge variant="secondary">
                  {checkedInCount} / {totalCount} Checked In
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Total RSVPs:</span> {totalCount}
                </div>
                <div>
                  <span className="font-medium">Checked In:</span> {checkedInCount}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendees List */}
          {loading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : attendees.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                No attendees have RSVPed for this event yet.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {attendees.map((attendee) => (
                <Card key={attendee.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">
                          {attendee.first_name} {attendee.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {attendee.email}
                        </div>
                        <div className="text-xs text-gray-400">
                          RSVPed: {new Date(attendee.rsvp_time).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant={attendee.checked_in ? "default" : "secondary"}>
                          {attendee.checked_in ? (
                            <>
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Checked In
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3 mr-1" />
                              Not Checked In
                            </>
                          )}
                        </Badge>
                        
                        <Button
                          size="sm"
                          variant={attendee.checked_in ? "destructive" : "default"}
                          onClick={() => handleCheckIn(attendee.user_id)}
                        >
                          {attendee.checked_in ? "Cancel Check-in" : "Check In"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventAttendeesDialog; 