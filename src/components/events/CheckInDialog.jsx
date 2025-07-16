import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { Search, CheckCircle, XCircle } from "lucide-react";
import { STORAGE_KEYS, fetchData, saveData } from "@/lib/storage";

const CheckInDialog = ({ isOpen, onClose, event, onEventUpdated }) => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [localAttendees, setLocalAttendees] = useState([]);

  const loadAttendees = () => {
    const alumni = fetchData(STORAGE_KEYS.ALUMNI) || [];
    
    const attendeesList = event.attendees.map(attendee => {
      if (typeof attendee === 'string') {
        const alumnus = alumni.find(a => a.id === attendee);
        return {
          ...(alumnus || { name: "Unknown User", email: "N/A" }),
          id: attendee,
          isGuest: false,
          checkedIn: event.checkedInAttendees?.includes(attendee)
        };
      }
      return {
        ...attendee,
        checkedIn: event.checkedInAttendees?.includes(attendee.id)
      };
    });

    setLocalAttendees(attendeesList);
  };

  useEffect(() => {
    loadAttendees();
  }, [event]);

  const filteredAttendees = localAttendees.filter(attendee => 
    attendee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    attendee.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCheckIn = async (attendeeId) => {
    setLoading(true);
    try {
      const events = fetchData(STORAGE_KEYS.EVENTS);
      const updatedEvents = events.map(e => {
        if (e.id === event.id) {
          const currentCheckedInAttendees = e.checkedInAttendees || [];
          const isCheckedIn = currentCheckedInAttendees.includes(attendeeId);
          
          const updatedEvent = {
            ...e,
            checkedInAttendees: isCheckedIn
              ? currentCheckedInAttendees.filter(id => id !== attendeeId)
              : [...currentCheckedInAttendees, attendeeId]
          };
          
          return updatedEvent;
        }
        return e;
      });

      const success = saveData(STORAGE_KEYS.EVENTS, updatedEvents);
      if (!success) {
        throw new Error("Failed to update check-in status");
      }

      const updatedEvent = updatedEvents.find(e => e.id === event.id);
      onEventUpdated(updatedEvent);
      loadAttendees(); // Refresh local attendee list

      const isNowCheckedIn = updatedEvent.checkedInAttendees?.includes(attendeeId);
      toast({
        title: "Success",
        description: `Attendee ${isNowCheckedIn ? 'checked in' : 'checked out'} successfully`,
      });
    } catch (error) {
      console.error("Check-in error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to update check-in status",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Check-in Attendees</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search attendees..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttendees.map((attendee) => (
                  <TableRow key={attendee.id}>
                    <TableCell>{attendee.name}</TableCell>
                    <TableCell>{attendee.email}</TableCell>
                    <TableCell>{attendee.isGuest ? 'Guest' : 'Member'}</TableCell>
                    <TableCell>
                      {attendee.checkedIn ? (
                        <span className="flex items-center text-green-600">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Checked In
                        </span>
                      ) : (
                        <span className="flex items-center text-gray-500">
                          <XCircle className="h-4 w-4 mr-1" />
                          Not Checked In
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant={attendee.checkedIn ? "outline" : "default"}
                        size="sm"
                        onClick={() => handleCheckIn(attendee.id)}
                        disabled={loading}
                      >
                        {attendee.checkedIn ? 'Check Out' : 'Check In'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredAttendees.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">
                      No attendees found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CheckInDialog;