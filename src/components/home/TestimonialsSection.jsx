import React from "react";
import { motion } from "framer-motion";

const TestimonialCard = ({ testimonial, index }) => (
  <motion.div
    key={testimonial.id}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.2 }}
    viewport={{ once: true }}
    className="bg-white dark:bg-slate-700 p-6 rounded-xl shadow-md"
  >
    <div className="flex items-center mb-4">
      <div className="mr-4">
        <img  alt={`${testimonial.name}'s testimonial`} className="w-12 h-12 rounded-full" src="https://images.unsplash.com/photo-1512556889445-9dcc3ff1102f" />
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-gray-100">{testimonial.name}</h4>
        <p className="text-sm text-gray-500 dark:text-gray-400">Class of {testimonial.classYear}</p>
      </div>
    </div>
    <p className="text-gray-600 dark:text-gray-300 italic">"{testimonial.quote}"</p>
  </motion.div>
);

const TestimonialsSection = ({ content, testimonialsList }) => {
  if (!content?.isVisible) return null;

  return (
    <section className="py-16 bg-gray-50 dark:bg-slate-800 relative">
      {content.background && (
        <div className="absolute inset-0">
          <img
            src={content.background}
            alt="Testimonials background"
            className="w-full h-full object-cover opacity-10"
          />
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">{content.title || "What Our Alumni Say"}</h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            {content.subtitle || "Hear from members who have found value in our community."}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonialsList.map((testimonial, index) => (
            <TestimonialCard key={testimonial.id} testimonial={testimonial} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;