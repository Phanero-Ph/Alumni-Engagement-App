import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { DollarSign, Users, Trash2, UserPlus } from "lucide-react";

const GuestRSVPDialog = ({ isOpen, onClose, onSubmit, event }) => {
  const { toast } = useToast();
  const [guests, setGuests] = useState([{
    name: "",
    email: "",
    phone: "",
  }]);
  const [loading, setLoading] = useState(false);

  const totalFee = event?.fee || 0;
  const totalGuests = guests.length;
  const totalAmount = totalFee * (totalGuests + 1); // Fee for member and all guests

  const handleAddGuest = () => {
    setGuests(prev => [...prev, { name: "", email: "", phone: "" }]);
  };

  const handleRemoveGuest = (index) => {
    setGuests(prev => prev.filter((_, i) => i !== index));
  };

  const handleGuestChange = (index, field, value) => {
    setGuests(prev => prev.map((guest, i) => 
      i === index ? { ...guest, [field]: value } : guest
    ));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const invalidGuests = guests.filter(guest => !guest.name || !guest.email);
      if (invalidGuests.length > 0) {
        throw new Error("Please fill in all required fields for each guest");
      }

      // Submit each guest individually
      for (const guest of guests) {
        console.log('🔍 [GuestRSVPDialog] Submitting guest:', guest);
        await onSubmit(guest);
      }

      onClose();
      setGuests([{ name: "", email: "", phone: "" }]); // Reset form

      toast({
        title: "Success",
        description: `Successfully added ${guests.length} guest${guests.length > 1 ? 's' : ''} to the event`,
      });
    } catch (error) {
      console.error('🔍 [GuestRSVPDialog] Error submitting guests:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add guests",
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
          <DialogTitle className="flex items-center justify-between">
            <span>Add Guests</span>
            <span className="text-sm font-normal text-muted-foreground">
              {totalGuests} guest{totalGuests !== 1 ? 's' : ''} selected
            </span>
          </DialogTitle>
          {parseFloat(event?.fee || 0) > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center">
                  <Users className="h-4 w-4 mr-2" />
                  Total Payment (You + {totalGuests} guest{totalGuests !== 1 ? 's' : ''})
                </span>
                <span className="flex items-center font-semibold">
                  <DollarSign className="h-4 w-4" />
                  {totalAmount.toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                You'll pay the total amount for yourself and all guests in one transaction
              </p>
            </div>
          )}
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {guests.map((guest, index) => (
            <div key={index} className="space-y-4 p-4 bg-gray-50 rounded-lg relative">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-medium">Guest {index + 1}</h3>
                {guests.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-red-500 hover:text-red-700"
                    onClick={() => handleRemoveGuest(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Name *</label>
                <Input
                  value={guest.name}
                  onChange={(e) => handleGuestChange(index, "name", e.target.value)}
                  placeholder="Guest name"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Email *</label>
                <Input
                  type="email"
                  value={guest.email}
                  onChange={(e) => handleGuestChange(index, "email", e.target.value)}
                  placeholder="guest@example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Phone</label>
                <Input
                  type="tel"
                  value={guest.phone}
                  onChange={(e) => handleGuestChange(index, "phone", e.target.value)}
                  placeholder="+1234567890"
                />
              </div>
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleAddGuest}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add Another Guest
          </Button>

          {event?.fee > 0 && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center">
                  <Users className="h-4 w-4 mr-2" />
                  Total Payment (You + {totalGuests} guest{totalGuests !== 1 ? 's' : ''})
                </span>
                <span className="flex items-center font-semibold">
                  <DollarSign className="h-4 w-4" />
                  {totalAmount.toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                You'll pay the total amount for yourself and all guests in one transaction
              </p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : `Continue${event?.fee > 0 ? " to Payment" : ""}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default GuestRSVPDialog;