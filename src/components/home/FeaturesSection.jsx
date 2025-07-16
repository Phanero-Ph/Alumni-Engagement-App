import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Calendar, Users, Briefcase, MessageSquare, ArrowRight } from "lucide-react";

const FeatureCard = ({ icon, title, description, link, linkText }) => (
  <motion.div whileHover={{ y: -10 }} transition={{ type: "spring", stiffness: 300 }} className="bg-white dark:bg-slate-700 rounded-xl shadow-md p-6 card-hover">
    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">{icon}</div>
    <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">{title}</h3>
    <p className="text-gray-600 dark:text-gray-400 mb-4">{description}</p>
    <Link to={link} className="text-primary dark:text-primary-light flex items-center font-medium">
      <span>{linkText}</span>
      <ArrowRight className="ml-2 h-4 w-4" />
    </Link>
  </motion.div>
);

const FeaturesSection = ({ content }) => {
  if (!content?.isVisible) return null;

  const features = [
    {
      icon: <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />,
      title: "Alumni Directory",
      description: "Connect with fellow graduates across industries.",
      link: "/directory",
      linkText: "Browse Directory",
    },
    {
      icon: <Calendar className="h-6 w-6 text-purple-600 dark:text-purple-400" />,
      title: "Events & Reunions",
      description: "Stay updated on upcoming events and networking.",
      link: "/events",
      linkText: "View Events",
    },
    {
      icon: <Briefcase className="h-6 w-6 text-green-600 dark:text-green-400" />,
      title: "Job Board",
      description: "Explore career opportunities within the network.",
      link: "/jobs",
      linkText: "Explore Jobs",
    },
    {
      icon: <MessageSquare className="h-6 w-6 text-amber-600 dark:text-amber-400" />,
      title: "Community Forum",
      description: "Engage in discussions and share insights.",
      link: "/community",
      linkText: "Join Discussions",
    },
  ];

  return (
    <section className="py-16 bg-gray-50 dark:bg-slate-800 relative">
      {content.background && (
        <div className="absolute inset-0">
          <img
            src={content.background}
            alt="Features background"
            className="w-full h-full object-cover opacity-10"
          />
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900 dark:text-gray-100">{content.title || "Everything You Need to Stay Connected"}</h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            {content.subtitle || "Our platform provides all the tools and resources you need to maintain meaningful connections."}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;