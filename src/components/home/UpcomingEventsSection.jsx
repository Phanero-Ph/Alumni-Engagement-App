import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

const UpcomingEventsSection = ({ content, isLoading, events }) => {
  if (!content?.isVisible) return null;

  const formatDate = (dateString) => {
    if (!dateString) return 'Date N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <section className="py-16 bg-white dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Upcoming Events</h2>
          <Link to="/events">
            <Button variant="outline">View All Events</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-3 text-lg text-gray-700 dark:text-gray-300">Loading Events...</span>
          </div>
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {events.map((event) => (
              <motion.div key={event.id} whileHover={{ y: -5 }} className="card-hover">
                <Card className="h-full flex flex-col bg-white dark:bg-slate-800 shadow-lg border-gray-200 dark:border-slate-700">
                  <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                    <img  alt={event.title || 'Upcoming event'} className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1649433391719-2e784576d044" />
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-gray-900 dark:text-gray-100">{event.title || 'Untitled Event'}</CardTitle>
                    <CardDescription>
                      <div className="flex items-center text-sm text-muted-foreground dark:text-slate-400">
                        <Calendar className="mr-2 h-4 w-4 flex-shrink-0" />
                        {formatDate(event.date)}
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{event.description || 'No description.'}</p>
                  </CardContent>
                  <CardFooter className="mt-auto">
                    <Link to={`/events/${event.id}`} className="w-full">
                      <Button className="w-full">View Details</Button>
                    </Link>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No upcoming events scheduled at this time. Check back soon!</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default UpcomingEventsSection;