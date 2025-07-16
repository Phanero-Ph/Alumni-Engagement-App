import React from "react";
import { motion } from "framer-motion";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Mail, Phone } from "lucide-react";

const StaffCard = ({ staff, index }) => (
  <motion.div
    key={staff.id}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay: index * 0.1 }}
    viewport={{ once: true }}
    className="bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300 border-gray-200 dark:border-slate-700"
  >
    <div className="p-6">
      <div className="flex items-center mb-6">
        <Avatar className="h-16 w-16 mr-4">
          <AvatarImage src={staff.imageUrl?.startsWith('data:image') || staff.imageUrl?.startsWith('http') ? staff.imageUrl : undefined} alt={`${staff.name}'s profile picture`} />
          <AvatarFallback>{staff.name?.split(' ').map(n => n[0]).join('') || 'SN'}</AvatarFallback>
        </Avatar>
        <div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{staff.name}</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">{staff.role}</p>
        </div>
      </div>
      <p className="text-gray-600 dark:text-gray-300 mb-6">{staff.description}</p>
      <div className="space-y-2">
        <a
          href={`mailto:${staff.email}`}
          className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-light transition-colors"
        >
          <Mail className="h-4 w-4 mr-2" />
          {staff.email}
        </a>
        <a
          href={`tel:${staff.phone}`}
          className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary-light transition-colors"
        >
          <Phone className="h-4 w-4 mr-2" />
          {staff.phone}
        </a>
      </div>
    </div>
  </motion.div>
);

const StaffSection = ({ content, staffMembers }) => {
  if (!content?.isVisible) return null;

  return (
    <section className="py-16 bg-white dark:bg-slate-900 relative">
      {content.background && (
        <div className="absolute inset-0">
          <img
            src={content.background}
            alt="Staff background"
            className="w-full h-full object-cover opacity-10"
          />
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-gray-100">{content.title || "Meet Our Alumni Staff"}</h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            {content.subtitle || "Dedicated professionals working to support and enhance your alumni experience."}
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {staffMembers.map((staff, index) => (
            <StaffCard key={staff.id} staff={staff} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default StaffSection;