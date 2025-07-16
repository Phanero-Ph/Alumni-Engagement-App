import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const HeroSection = ({ content }) => {
  if (!content?.isVisible) return null;

  const heroStyle = {
    backgroundColor: content.backgroundColor || 'transparent',
  };

  return (
    <section 
      className="relative py-20 md:py-32"
      style={heroStyle}
    >
      <div className="absolute inset-0 overflow-hidden">
        {content.background && (
          <img
            src={content.background}
            alt="Hero background"
            className="w-full h-full object-cover"
          />
        )}
        <div className={`absolute inset-0 bg-gradient-to-r ${content.overlayColor || 'from-blue-600/30 to-purple-600/30'}`}></div>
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
              {content.title || "Connect with Your Alumni Community"}
            </h1>
            <p className="text-xl text-white/90 mb-8">
              {content.subtitle || "Build meaningful connections, discover opportunities, and stay engaged with your alma mater and fellow graduates."}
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
                <img src={content.image || "https://images.unsplash.com/photo-1470781125250-124de17ebdea"} alt="Hero section" className="w-full h-auto rounded-t-xl" />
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
  );
};

export default HeroSection;