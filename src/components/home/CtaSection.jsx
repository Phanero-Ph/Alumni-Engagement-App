import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CtaSection = ({ content }) => {
  if (!content?.isVisible) return null;

  const ctaStyle = {
    backgroundColor: content.backgroundColor || 'var(--primary)',
  };

  return (
    <section 
      className="py-20 text-white relative"
      style={ctaStyle}
    >
      {content.background && (
        <div className="absolute inset-0">
          <img
            src={content.background}
            alt="CTA background"
            className="w-full h-full object-cover opacity-20"
          />
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
        <h2 className="text-3xl md:text-4xl font-bold mb-6">{content.title || "Ready to Connect?"}</h2>
        <p className="text-xl text-white/90 mb-8 max-w-3xl mx-auto">
          {content.subtitle || "Join thousands of graduates benefiting from our network. Sign up or log in today!"}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register"><Button size="lg" variant="secondary" className="w-full sm:w-auto">Join Now</Button></Link>
          <Link to="/login"><Button size="lg" variant="outline" className="w-full sm:w-auto border-white/20 hover:bg-white/10 text-white">Log In</Button></Link>
        </div>
      </div>
    </section>
  );
};

export default CtaSection;