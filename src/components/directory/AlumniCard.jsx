import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Briefcase, GraduationCap, Mail, Linkedin, Twitter, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useChatStore } from '@/stores/chatStore';
import { useCurrentUser } from '@/hooks/useCurrentUser';

const AlumniCard = ({ person }) => {
  const { startConversation } = useChatStore();
  const { currentUser } = useCurrentUser();

  const handleMessageClick = () => {
    if (currentUser && currentUser.id !== person.id) {
      startConversation(person);
    }
  };

  return (
    <motion.div
      key={person.id}
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className="card-hover"
    >
      <Card className="overflow-hidden h-full flex flex-col">
        <CardContent className="p-0 flex-grow flex flex-col">
          <div className="p-6 flex-grow">
            <div className="flex items-start mb-4">
              <Avatar className="h-16 w-16 mr-4 flex-shrink-0">
                <AvatarImage src={person.avatar || undefined} alt={person.name} />
                <AvatarFallback>{person.name ? person.name.charAt(0) : '?'}</AvatarFallback>
              </Avatar>
              <div className="flex-grow">
                <h3 className="text-lg font-semibold">{person.name}</h3>
                <div className="flex items-center text-sm text-gray-500 mt-1">
                  <GraduationCap className="h-4 w-4 mr-1 flex-shrink-0" />
                  <span>Class of {person.graduationYear || 'N/A'}</span>
                </div>
                {person.position && person.company && (
                   <div className="flex items-center text-sm text-gray-500 mt-1">
                    <Briefcase className="h-4 w-4 mr-1 flex-shrink-0" />
                    <span>{person.position} at {person.company}</span>
                  </div>
                )}
                 {person.location && (
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <MapPin className="h-4 w-4 mr-1 flex-shrink-0" />
                    <span>{person.location}</span>
                  </div>
                 )}
              </div>
            </div>

            {person.bio && (
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">{person.bio}</p>
            )}

            {person.skills && Array.isArray(person.skills) && person.skills.length > 0 && (
              <div className="mb-4">
                <div className="flex flex-wrap gap-2">
                  {person.skills.slice(0, 3).map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {skill}
                    </span>
                  ))}
                  {person.skills.length > 3 && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      +{person.skills.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-auto p-6 pt-4 border-t border-gray-100 flex justify-between items-center">
            <div className="flex space-x-2">
              {person.email && (
                 <a
                   href={`mailto:${person.email}`}
                   className="text-gray-400 hover:text-gray-600"
                   aria-label={`Email ${person.name}`}
                 >
                   <Mail className="h-5 w-5" />
                 </a>
              )}
              {person.linkedin && (
                <a
                  href={person.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-blue-600"
                  aria-label={`${person.name}'s LinkedIn Profile`}
                >
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
              {person.twitter && (
                <a
                  href={person.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-blue-400"
                  aria-label={`${person.name}'s Twitter Profile`}
                >
                  <Twitter className="h-5 w-5" />
                </a>
              )}
            </div>
            <div className="flex items-center gap-2">
              {currentUser && currentUser.id !== person.id && (
                <Button variant="outline" size="sm" onClick={handleMessageClick}>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Message
                </Button>
              )}
              <Link to={`/profile/${person.id}`}>
                <Button variant="outline" size="sm">
                  View Profile
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AlumniCard;