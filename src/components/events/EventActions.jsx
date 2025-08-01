import React from 'react';
import { Button } from "@/components/ui/button";
import { UserPlus, CreditCard } from "lucide-react";

const EventActions = ({ isPastEvent, isAttending, hasPaid, handleRSVP, handleOpenGuestDialog, event, currentUser }) => {
  if (isPastEvent) {
    return null;
  }

  const isPaidEvent = parseFloat(event?.fee || 0) > 0;

  return (
    <div className="mt-8 flex flex-col sm:flex-row gap-4">
      {isPaidEvent && !hasPaid && !isAttending ? (
        <Button
          onClick={() => {
            if (event.paymentUrl) {
              const paymentUrl = new URL(event.paymentUrl);
              paymentUrl.searchParams.set('event_id', event.id);
              paymentUrl.searchParams.set('user_id', currentUser.id);
              paymentUrl.searchParams.set('amount', event.fee);
              paymentUrl.searchParams.set('return_url', window.location.href);
              
              window.open(paymentUrl.toString(), '_blank');
            }
          }}
          className="flex-1 bg-green-600 hover:bg-green-700"
        >
          <CreditCard className="mr-2 h-4 w-4" />
          Pay ${parseFloat(event.fee).toFixed(2)} to RSVP
        </Button>
      ) : (
        <Button
          onClick={handleRSVP}
          variant={isAttending ? "destructive" : "default"}
          className="flex-1"
        >
          {isAttending ? 'Cancel RSVP' : 'RSVP Now'}
        </Button>
      )}
      
      {isAttending && (
        <Button
          onClick={handleOpenGuestDialog}
          variant="outline"
          className="flex-1"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Add Guests
        </Button>
      )}
    </div>
  );
};

export default EventActions;