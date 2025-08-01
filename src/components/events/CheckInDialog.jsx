import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, XCircle, UserCheck, Search } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const CheckInDialog = ({ isOpen, onClose, event, onEventUpdated }) => {
  const [attendees, setAttendees] = useState([]);
  const [filteredAttendees, setFilteredAttendees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();



  useEffect(() => {
    if (isOpen && event?.id) {
      setLoading(true);
      const token = localStorage.getItem('auth_token');

      
      fetch(`http://localhost:3002/api/events/${event.id}/attendees`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      })
        .then(res => {
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          }
          return res.json();
        })
        .then(data => {
          const attendeesArray = data.attendees || [];
          setAttendees(attendeesArray);
          setFilteredAttendees(attendeesArray);
        })
        .catch((error) => {
          console.error('Error fetching attendees:', error);
          toast({
            title: "Error",
            description: `Failed to load attendees: ${error.message}`,
            variant: "destructive"
          });
          setAttendees([]);
          setFilteredAttendees([]);
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, event?.id]);

  // Filter attendees based on search term and status
  useEffect(() => {
    let filtered = attendees.filter(attendee => {
      // Include both regular users (with user_id) and guests (with user_id: null)
      return attendee && (attendee.user_id !== undefined);
    });

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(attendee => {
        const firstName = (attendee.first_name?.toLowerCase() || '');
        const lastName = (attendee.last_name?.toLowerCase() || '');
        const email = (attendee.email?.toLowerCase() || '');
        const searchLower = searchTerm.toLowerCase();
        
        const matches = firstName.includes(searchLower) || 
                       lastName.includes(searchLower) || 
                       email.includes(searchLower);
        

        
        return matches;
      });
    }

    // Filter by status
    if (statusFilter === "checked-in") {
      filtered = filtered.filter(attendee => {
        const isCheckedIn = attendee.checked_in === true;

        return isCheckedIn;
      });
    } else if (statusFilter === "not-checked-in") {
      filtered = filtered.filter(attendee => {
        const isNotCheckedIn = attendee.checked_in !== true;

        return isNotCheckedIn;
      });
    }

    setFilteredAttendees(filtered);
  }, [attendees, searchTerm, statusFilter]);

  const handleCheckIn = async (attendeeId) => {
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/events/${event.id}/check-in/${attendeeId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });
      
      const responseText = await response.text();
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Failed to parse JSON:', parseError);
        throw new Error('Invalid response format from server');
      }

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Failed to update check-in status');
      }
      
      // Check if the response has the expected structure
      if (data.success && data.attendee) {
        setAttendees(prev => prev.map(attendee =>
          attendee.id === attendeeId ? { ...attendee, checked_in: data.attendee.checked_in } : attendee
        ));
        toast({ title: "Success", description: data.message || "Check-in status updated successfully!" });
        
        // Safety check for onEventUpdated callback
        if (onEventUpdated && typeof onEventUpdated === 'function') {
          try {
            onEventUpdated();
          } catch (callbackError) {
            console.error('Error in onEventUpdated callback:', callbackError);
          }
        }
      } else {
        // Even if response structure is unexpected, the operation might have succeeded
        // Refresh the attendees list to get the latest state
        const refreshResponse = await fetch(`http://localhost:3002/api/events/${event.id}/attendees`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
        });
        
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          setAttendees(refreshData.attendees || []);
          toast({ title: "Success", description: "Check-in status updated successfully!" });
          
          // Safety check for onEventUpdated callback
          if (onEventUpdated && typeof onEventUpdated === 'function') {
            try {
              onEventUpdated();
            } catch (callbackError) {
              console.error('Error in onEventUpdated callback:', callbackError);
            }
          }
        } else {
          throw new Error('Failed to refresh attendee data');
        }
      }
    } catch (error) {
      console.error('Check-in error:', error);
      toast({ title: "Error", description: error.message || "Failed to update check-in status.", variant: "destructive" });
    }
  };

  const checkedInCount = attendees.filter(a => a && a.checked_in === true).length;
  const totalCount = attendees.filter(a => a && a.user_id !== undefined).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Check In Attendees - {event?.title}
          </DialogTitle>
        </DialogHeader>

        {/* Summary Stats */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{totalCount}</div>
                <div className="text-gray-500">Total RSVPs</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{checkedInCount}</div>
                <div className="text-gray-500">Checked In</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{totalCount - checkedInCount}</div>
                <div className="text-gray-500">Not Checked In</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search and Filter Controls */}
        <div className="flex gap-4 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Attendees</SelectItem>
              <SelectItem value="checked-in">Checked In</SelectItem>
              <SelectItem value="not-checked-in">Not Checked In</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="text-sm text-gray-500 mb-4">
          Showing {filteredAttendees.length} of {totalCount} attendees
          </div>

        {loading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : filteredAttendees.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              {attendees.length === 0 
                ? "No attendees have RSVPed for this event yet."
                : "No attendees match your search criteria."
              }
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {filteredAttendees.map((attendee, index) => {
              // Safety check for attendee data
              if (!attendee || !attendee.id) {
                return null;
              }
              
              return (
                <Card key={`${attendee.id}-${attendee.rsvp_time}`}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="font-medium">
                          {attendee.first_name || 'Unknown'} {attendee.last_name || 'User'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {attendee.email || 'No email'}
                        </div>
                        <div className="text-xs text-gray-400">
                          RSVPed: {attendee.rsvp_time ? new Date(attendee.rsvp_time).toLocaleDateString() : 'Unknown date'}
                        </div>
                        {attendee.payment_status && (
                          <Badge variant={attendee.payment_status === 'paid' ? 'default' : 'destructive'} className="mt-1">
                            {attendee.payment_status === 'paid' ? 'Paid' : 'Unpaid'}
                          </Badge>
                        )}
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
                          onClick={() => handleCheckIn(attendee.id)}
                        >
                          {attendee.checked_in ? "Cancel Check-in" : "Check In"}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            }).filter(Boolean)} {/* Remove any null entries */}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CheckInDialog;