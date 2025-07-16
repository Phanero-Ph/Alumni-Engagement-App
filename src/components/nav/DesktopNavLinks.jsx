
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Gift } from 'lucide-react';

const DesktopNavLinks = ({ navLinks, isActive, giveButtonConfig }) => {
  const getLinkClass = (path) => 
    `inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-300
    ${isActive(path) 
      ? 'border-primary text-primary dark:border-primary-light dark:text-primary-light' 
      : 'border-transparent text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600 hover:text-gray-800 dark:hover:text-gray-100'}`;

  const giveButtonStyle = giveButtonConfig?.color 
    ? { backgroundColor: giveButtonConfig.color, color: 'white' } 
    : {};

  const giveButtonHoverStyle = giveButtonConfig?.color
    ? { filter: 'brightness(90%)' }
    : {};

  return (
    <div className="hidden md:ml-6 md:flex md:space-x-8 md:items-center">
      {navLinks.map((link) => {
        if (!link.path) return null;
        return (
          <Link key={link.id || link.path} to={link.path} className={getLinkClass(link.path)}>
            {link.name}
          </Link>
        );
      })}
      {giveButtonConfig && giveButtonConfig.isVisible && giveButtonConfig.url && (
        <Button
          asChild
          size="sm"
          className="ml-4 text-white font-semibold shadow-md transition-all duration-300 transform hover:scale-105"
          style={giveButtonStyle}
          onMouseEnter={(e) => e.currentTarget.style.filter = giveButtonHoverStyle.filter}
          onMouseLeave={(e) => e.currentTarget.style.filter = 'none'}
        >
          <a href={giveButtonConfig.url} target="_blank" rel="noopener noreferrer">
            <Gift className="mr-2 h-4 w-4" />
            {giveButtonConfig.text || "Give"}
          </a>
        </Button>
      )}
    </div>
  );
};

export default DesktopNavLinks;
