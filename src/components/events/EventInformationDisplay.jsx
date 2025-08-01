import React from 'react';
import { Calendar, MapPin, Users, DollarSign } from "lucide-react";
import { Card } from "@/components/ui/card";

const EventInformationDisplay = ({ event, isPastEvent, formatDate, formatTime }) => {
  if (!event) return null;

  return (
    <Card>
      <div className="aspect-video w-full overflow-hidden rounded-t-lg relative">
        {isPastEvent && <div className="absolute inset-0 bg-black/30 z-10"></div>}
        <img
          src={event.imageUrl || "https://images.unsplash.com/photo-1649190800807-6f1d42a4bc05"}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-4 left-4 flex gap-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium text-white ${isPastEvent ? 'bg-gray-700' : 'bg-primary'}`}>
            {isPastEvent ? 'Past Event' : event.type}
          </span>
          {parseFloat(event.fee || 0) > 0 && (
            <span className="bg-green-600 px-3 py-1 rounded-full text-sm font-medium text-white flex items-center">
              <DollarSign className="h-4 w-4 mr-1" />
              {parseFloat(event.fee || 0).toFixed(2)}
            </span>
          )}
        </div>
      </div>

      <div className="p-6">
        <h1 className="text-3xl font-bold mb-2">{event.title}</h1>
        {event.subtitle && (
          <h2 className="text-xl text-gray-600 mb-4">{event.subtitle}</h2>
        )}

        <div className="space-y-4 mb-6">
          <div className="flex items-center text-gray-600">
            <Calendar className="h-5 w-5 mr-2" />
            <span>{formatDate(event.date)} at {formatTime(event.date)}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <MapPin className="h-5 w-5 mr-2" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center text-gray-600">
            <Users className="h-5 w-5 mr-2" />
            <span>
                              {event.attendees || 0} {isPastEvent ? 'attended' : 'attending'} 
                              {event.checkedInAttendees > 0 && ` (${event.checkedInAttendees} checked in)`}
            </span>
          </div>
        </div>

        <div className="prose max-w-none dark:prose-invert">
          <p className="whitespace-pre-wrap">{event.description}</p>
        </div>
      </div>
    </Card>
  );
};

export default EventInformationDisplay;