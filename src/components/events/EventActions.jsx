import React from 'react';
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";

const EventActions = ({ isPastEvent, isAttending, handleRSVP, handleOpenGuestDialog }) => {
  if (isPastEvent) {
    return null;
  }

  return (
    <div className="mt-8 flex flex-col sm:flex-row gap-4">
      <Button
        onClick={handleRSVP}
        variant={isAttending ? "destructive" : "default"}
        className="flex-1"
      >
        {isAttending ? 'Cancel RSVP' : 'RSVP Now'}
      </Button>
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