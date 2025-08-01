import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, Filter, Search, Clock, Loader2, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { eventsAPI } from "@/lib/api";
import { getCurrentUserFromStorage } from "@/lib/storage";

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [eventType, setEventType] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [currentTab, setCurrentTab] = useState("upcoming");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentUser = getCurrentUserFromStorage();
  const isAdmin = currentUser?.role === "admin";

  useEffect(() => {
    const loadEvents = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await eventsAPI.getAll();
        if (response.success) {
          setEvents(response.events || []);
        } else {
          setEvents([]);
        }
      } catch (err) {
        console.error("Failed to fetch events data:", err);
        setError("Failed to load events data. Please try again later.");
        setEvents([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadEvents();
  }, []);

  useEffect(() => {
    const filterEventsLogic = () => {
      const now = new Date();
      let filtered = events;

      if (currentTab === "upcoming") {
        filtered = filtered.filter(event => new Date(event.date) >= now);
      } else if (currentTab === "past") {
        filtered = filtered.filter(event => new Date(event.date) < now);
      }

      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        filtered = filtered.filter(
          event =>
            event.title.toLowerCase().includes(term) ||
            event.description.toLowerCase().includes(term) ||
            event.location.toLowerCase().includes(term) ||
            event.organizer?.toLowerCase().includes(term)
        );
      }

      if (eventType !== "all") {
        filtered = filtered.filter(event => event.type?.toLowerCase() === eventType.toLowerCase());
      }

      filtered = filtered.sort((a, b) => {
        if (currentTab === "upcoming") {
          return new Date(a.date) - new Date(b.date);
        } else {
          return new Date(b.date) - new Date(a.date);
        }
      });

      setFilteredEvents(filtered);
    };

    filterEventsLogic();
  }, [searchTerm, eventType, currentTab, events]);

  const handleTabChange = (value) => {
    setCurrentTab(value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date N/A';
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const formatTime = (dateString) => {
    if (!dateString) return 'Time N/A';
    const options = { hour: 'numeric', minute: 'numeric', hour12: true };
    return new Date(dateString).toLocaleTimeString(undefined, options);
  };

  const getEventImage = (event) => {
    // If event has a custom image, use it
    if (event.imageUrl) {
      return event.imageUrl;
    }
    
    // Otherwise, return different images based on event type
    switch (event.type?.toLowerCase()) {
      case 'gala':
      case 'alumni_reunion':
        return "https://images.unsplash.com/photo-1649190800807-6f1d42a4bc05";
      case 'workshop':
      case 'seminar':
        return "https://images.unsplash.com/photo-1515187029135-18ee286d815b";
      case 'conference':
        return "https://images.unsplash.com/photo-1540575467063-178a50c2df87";
      case 'networking':
        return "https://images.unsplash.com/photo-1552664730-d307ca884978";
      case 'career_fair':
        return "https://images.unsplash.com/photo-1522202176988-66273c2fd55f";
      default:
        return "https://images.unsplash.com/photo-1649190800807-6f1d42a4bc05";
    }
  };

  const renderEventCard = (event, isPast = false) => (
    <motion.div
      key={event.id}
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300 }}
      className={`card-hover ${isPast ? 'opacity-80' : ''}`}
    >
      <Card className="h-full flex flex-col">
        <div className="aspect-video w-full overflow-hidden rounded-t-lg relative">
          {isPast && <div className="absolute inset-0 bg-black/30 z-10"></div>}
          <img 
            alt={event.title || 'Event image'} 
            className="w-full h-full object-cover" 
            src={getEventImage(event)} 
          />
          <div className="absolute top-0 left-0 m-3 px-2 py-1 text-white text-xs font-semibold rounded flex items-center gap-2">
            <span className={`${isPast ? 'bg-gray-700' : 'bg-primary'} px-2 py-1 rounded`}>
              {isPast ? 'Past Event' : (event.type?.replace('_', ' ') || 'Event')}
            </span>
            <span className={`${parseFloat(event.fee || 0) > 0 ? 'bg-green-600' : 'bg-blue-600'} px-2 py-1 rounded flex items-center gap-1`}>
              {parseFloat(event.fee || 0) > 0 ? (
                <>
                  <DollarSign className="h-3 w-3" />
                  {parseFloat(event.fee).toFixed(2)}
                </>
              ) : 'Free'}
            </span>
          </div>
        </div>
        <CardHeader className="pb-2">
          <CardTitle>{event.title || 'Untitled Event'}</CardTitle>
          <CardDescription>
            <div className="flex items-center text-sm text-muted-foreground mb-1">
              <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
              {formatDate(event.date)}
            </div>
            <div className="flex items-center text-sm text-muted-foreground mb-1">
              <Clock className="mr-2 h-4 w-4 flex-shrink-0" />
              {formatTime(event.date)}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-2 h-4 w-4 flex-shrink-0" />
              {event.location || 'Location TBD'}
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow">
          <p className="line-clamp-3 text-sm">{event.description || 'No description available.'}</p>
          <div className="mt-4 flex items-center text-sm text-muted-foreground">
            <Users className="mr-2 h-4 w-4" />
                            <span>{event.attendees || 0} {isPast ? 'attended' : 'attending'}</span>
          </div>
        </CardContent>
        <CardFooter>
          <Link to={`/events/${event.id}`} className="w-full">
            <Button variant={isPast ? "outline" : "default"} className="w-full">
              {isPast ? 'View Recap' : 'View Details'}
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );

  const renderContent = (tabValue, isPastTab) => {
    const tabEvents = filteredEvents.filter(event => {
      const eventDate = new Date(event.date);
      const now = new Date();
      return isPastTab ? eventDate < now : eventDate >= now;
    });

    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-3 text-lg">Loading Events...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="text-center py-12 text-red-600 bg-red-50 p-6 rounded-md">
          <h3 className="text-lg font-medium mb-2">Error Loading Events</h3>
          <p>{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">Retry</Button>
        </div>
      );
    }

    if (tabEvents.length > 0) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tabEvents.map(event => renderEventCard(event, isPastTab))}
        </div>
      );
    }

    let message = isPastTab ? "No past events found." : "No upcoming events found.";
    if (searchTerm || eventType !== 'all') {
      message = "No events match your current filters.";
    }

    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">{message}</h3>
        <p className="text-gray-500 mb-6">
          {searchTerm || eventType !== 'all'
            ? "Try adjusting your search or filter criteria."
            : (isPastTab ? "There are no past events to display." : "Check back later or create one!")}
        </p>
        <div className="flex justify-center gap-4">
          {(searchTerm || eventType !== 'all') && (
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setEventType("all");
              }}
            >
              Reset Filters
            </Button>
          )}
          {!isPastTab && isAdmin && (
            <Link to="/create-event">
              <Button>Create Event</Button>
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Events & Reunions</h1>
        <p className="text-gray-600">
          Stay connected with your alma mater and fellow alumni through our events and reunions.
        </p>
      </div>

      <Tabs defaultValue="upcoming" className="mb-8" onValueChange={handleTabChange}>
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <TabsList>
            <TabsTrigger value="upcoming" disabled={isLoading}>Upcoming Events</TabsTrigger>
            <TabsTrigger value="past" disabled={isLoading}>Past Events</TabsTrigger>
          </TabsList>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)} disabled={isLoading}>
              <Filter className="mr-2 h-4 w-4" />
              Filters {showFilters ? '(Hide)' : '(Show)'}
            </Button>
            {isAdmin && (
              <Link to="/create-event">
                <Button disabled={isLoading}>
                  <Calendar className="mr-2 h-4 w-4" />
                  Create Event
                </Button>
              </Link>
            )}
          </div>
        </div>

        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gray-50 p-4 rounded-md mb-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search events..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div>
                <Select value={eventType} onValueChange={setEventType} disabled={isLoading}>
                  <SelectTrigger>
                    <SelectValue placeholder="Event Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="conference">Conference</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                    <SelectItem value="seminar">Seminar</SelectItem>
                    <SelectItem value="networking">Networking</SelectItem>
                    <SelectItem value="alumni_reunion">Alumni Reunion</SelectItem>
                    <SelectItem value="career_fair">Career Fair</SelectItem>
                    <SelectItem value="lecture">Lecture</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setEventType("all");
                }}
                disabled={isLoading}
              >
                Reset Filters
              </Button>
            </div>
          </motion.div>
        )}

        <TabsContent value="upcoming" className="mt-0">
          {renderContent("upcoming", false)}
        </TabsContent>

        <TabsContent value="past" className="mt-0">
          {renderContent("past", true)}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EventsPage;