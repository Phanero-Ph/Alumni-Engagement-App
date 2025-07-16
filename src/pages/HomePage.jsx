import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Users, Briefcase, MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchData, STORAGE_KEYS } from "@/lib/storage";

const HomePage = () => {
  const [upcomingEvents, setUpcomingEvents] = useState([]);

  useEffect(() => {
    const events = fetchData(STORAGE_KEYS.EVENTS) || [];
    const futureEvents = events
      .filter(event => new Date(event.date) > new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 3);
    setUpcomingEvents(futureEvents);
  }, []);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <section className="relative hero-gradient py-20 md:py-32">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 to-purple-600/30"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center md:text-left"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                Connect with Your Alumni Community
              </h1>
              <p className="text-xl text-white/90 mb-8">
                Build meaningful connections, discover opportunities, and stay engaged with your alma mater and fellow graduates.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Link to="/register">
                  <Button size="lg" className="w-full sm:w-auto">
                    Join Now
                  </Button>
                </Link>
                <Link to="/directory">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white/10 text-white border-white/20 hover:bg-white/20">
                    Explore Directory
                  </Button>
                </Link>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="relative">
                <div className="absolute -inset-4 bg-white/10 rounded-2xl blur-xl"></div>
                <div className="glass-effect rounded-xl overflow-hidden shadow-2xl relative">
                  <img  alt="Alumni networking at an event" className="w-full h-auto rounded-t-xl"  src="https://images.unsplash.com/photo-1479501596412-7b2031f23ac2" />
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-white mb-2">Annual Alumni Reunion</h3>
                    <p className="text-white/80">Connect with classmates and build your professional network at our biggest event of the year.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything You Need to Stay Connected</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform provides all the tools and resources you need to maintain meaningful connections with your alma mater and fellow alumni.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div
              whileHover={{ y: -10 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-white rounded-xl shadow-md p-6 card-hover"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Alumni Directory</h3>
              <p className="text-gray-600 mb-4">
                Connect with fellow graduates across different years, programs, and industries.
              </p>
              <Link to="/directory" className="text-primary flex items-center font-medium">
                <span>Browse Directory</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-white rounded-xl shadow-md p-6 card-hover"
            >
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <Calendar className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Events & Reunions</h3>
              <p className="text-gray-600 mb-4">
                Stay updated on upcoming events, reunions, and networking opportunities.
              </p>
              <Link to="/events" className="text-primary flex items-center font-medium">
                <span>View Events</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-white rounded-xl shadow-md p-6 card-hover"
            >
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Briefcase className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Job Board</h3>
              <p className="text-gray-600 mb-4">
                Explore career opportunities shared exclusively by and for our alumni network.
              </p>
              <Link to="/jobs" className="text-primary flex items-center font-medium">
                <span>Explore Jobs</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ y: -10 }}
              transition={{ type: "spring", stiffness: 300 }}
              className="bg-white rounded-xl shadow-md p-6 card-hover"
            >
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4">
                <MessageSquare className="h-6 w-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Community Forum</h3>
              <p className="text-gray-600 mb-4">
                Engage in discussions, share insights, and seek advice from your alumni community.
              </p>
              <Link to="/community" className="text-primary flex items-center font-medium">
                <span>Join Discussions</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-bold">Upcoming Events</h2>
            <Link to="/events">
              <Button variant="outline">View All Events</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {upcomingEvents.map((event) => (
              <motion.div
                key={event.id}
                whileHover={{ y: -5 }}
                className="card-hover"
              >
                <Card>
                  <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                    <img  alt={event.title} className="w-full h-full object-cover" src="https://images.unsplash.com/photo-1691257790470-b5e4e80ca59f" />
                  </div>
                  <CardHeader>
                    <CardTitle>{event.title}</CardTitle>
                    <CardDescription>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="mr-2 h-4 w-4" />
                        {formatDate(event.date)}
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="line-clamp-2">{event.description}</p>
                  </CardContent>
                  <CardFooter>
                    <Link to={`/events/${event.id}`} className="w-full">
                      <Button className="w-full">View Details</Button>
                    </Link>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">What Our Alumni Say</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Hear from members who have found value in our alumni community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <div className="flex items-center mb-4">
                <div className="mr-4">
                  <img  alt="Alumni testimonial" className="w-12 h-12 rounded-full" src="https://images.unsplash.com/photo-1701960126065-7a3f6cd98168" />
                </div>
                <div>
                  <h4 className="font-semibold">Jennifer Lee</h4>
                  <p className="text-sm text-gray-500">Class of 2015</p>
                </div>
              </div>
              <p className="text-gray-600 italic">
                "The alumni network has been invaluable for my career. I've found mentors, job opportunities, and lifelong friends through this platform."
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              viewport={{ once: true }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <div className="flex items-center mb-4">
                <div className="mr-4">
                  <img  alt="Alumni testimonial" className="w-12 h-12 rounded-full" src="https://images.unsplash.com/photo-1693163389584-e37d60e3c185" />
                </div>
                <div>
                  <h4 className="font-semibold">David Rodriguez</h4>
                  <p className="text-sm text-gray-500">Class of 2008</p>
                </div>
              </div>
              <p className="text-gray-600 italic">
                "Being able to connect with fellow alumni has opened doors I never thought possible. The events and networking opportunities are top-notch."
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              viewport={{ once: true }}
              className="bg-white p-6 rounded-xl shadow-md"
            >
              <div className="flex items-center mb-4">
                <div className="mr-4">
                  <img  alt="Alumni testimonial" className="w-12 h-12 rounded-full" src="https://images.unsplash.com/photo-1602699121297-81f2312fa4e7" />
                </div>
                <div>
                  <h4 className="font-semibold">Aisha Johnson</h4>
                  <p className="text-sm text-gray-500">Class of 2020</p>
                </div>
              </div>
              <p className="text-gray-600 italic">
                "As a recent graduate, this platform has been essential for my professional development. The mentorship and job board helped me land my dream job."
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-primary text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">Ready to Connect with Your Alumni Community?</h2>
          <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
            Join thousands of graduates who are already benefiting from our alumni network. Sign up today and start building meaningful connections.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Join Now
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="w-full sm:w-auto border-white/20 hover:bg-white/10">
                Log In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;