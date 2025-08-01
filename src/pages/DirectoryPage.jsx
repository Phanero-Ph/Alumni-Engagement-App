import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Search, Filter, Loader2, XCircle, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCurrentUserFromStorage } from "@/lib/storage";
import { usersAPI } from "@/lib/api";
import AlumniCard from "@/components/directory/AlumniCard";
import DirectoryFilters from "@/components/directory/DirectoryFilters";
import useAlumniFilter from "@/hooks/useAlumniFilter";
import { motion, AnimatePresence } from "framer-motion";

const DirectoryPageHeader = ({ onSearch, searchTerm, onToggleFilters, showFilters, isLoading }) => (
  <div className="mb-8">
    <h1 className="text-4xl font-bold tracking-tight mb-3 text-gray-900 dark:text-gray-50 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-500">
      Alumni Directory
    </h1>
    <p className="text-lg text-gray-600 dark:text-gray-400">
      Connect with fellow alumni. Discover professionals in your field, find mentors, or reconnect with old friends.
    </p>
    <div className="mt-6 p-6 bg-white dark:bg-slate-800 shadow-xl rounded-xl border border-gray-200 dark:border-slate-700">
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-grow">
          <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 dark:text-slate-500" />
          <Input
            type="text"
            placeholder="Search by name, company, skills..."
            className="pl-12 pr-4 py-3 w-full text-base bg-gray-50 dark:bg-slate-700 border-gray-300 dark:border-slate-600 focus:ring-primary dark:focus:ring-offset-slate-800 rounded-lg shadow-sm"
            value={searchTerm}
            onChange={onSearch}
            disabled={isLoading}
          />
        </div>
        <Button
          variant="outline"
          onClick={onToggleFilters}
          className="md:w-auto w-full text-base py-3 px-6 border-gray-300 dark:border-slate-600 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg shadow-sm flex items-center justify-center"
          disabled={isLoading}
          aria-expanded={showFilters}
        >
          <ListFilter className="mr-2 h-5 w-5" />
          Filters {showFilters ? <XCircle className="ml-2 h-5 w-5" /> : null}
        </Button>
      </div>
    </div>
  </div>
);

const DirectoryResults = ({ isLoading, error, filteredAlumni, alumniCount, onResetFilters, onRetryLoad, hasActiveFiltersOrSearch }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center py-20 text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
        <p className="text-xl text-gray-700 dark:text-gray-300 font-semibold">Loading Alumni Network...</p>
        <p className="text-gray-500 dark:text-gray-400">Connecting you with the community.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 p-8 rounded-lg border border-red-200 dark:border-red-700 shadow-md">
        <XCircle className="mx-auto h-12 w-12 text-red-500 dark:text-red-400 mb-4" />
        <h3 className="text-2xl font-semibold mb-3">Oops! Something went wrong.</h3>
        <p className="text-lg mb-6">{error}</p>
        <Button onClick={onRetryLoad} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 text-base">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 text-md text-gray-600 dark:text-gray-400">
        Displaying <span className="font-semibold text-primary dark:text-primary-light">{filteredAlumni.length}</span> of <span className="font-semibold text-gray-800 dark:text-gray-200">{alumniCount}</span> total alumni profiles.
      </div>

      {filteredAlumni.length > 0 ? (
        <motion.div 
          layout 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-8"
        >
          <AnimatePresence>
            {filteredAlumni.map((person, index) => (
              <motion.div
                key={person.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <AlumniCard person={person} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-800 shadow-xl rounded-lg p-10 border border-gray-200 dark:border-slate-700">
          <img  alt="No results found illustration" className="mx-auto h-40 w-40 text-gray-400 dark:text-slate-500 mb-6" src="https://images.unsplash.com/photo-1682624400764-d2c9eaeae972" />
          <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-3">
            {hasActiveFiltersOrSearch ? "No Alumni Match Your Criteria" : "No Alumni Profiles Found"}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
            {hasActiveFiltersOrSearch 
              ? "We couldn't find any alumni matching your current search and filter criteria. Try adjusting your search or filters."
              : "There are currently no alumni profiles available in the directory, or all profiles are admins."
            }
          </p>
          {hasActiveFiltersOrSearch && (
            <Button onClick={onResetFilters} variant="outline" className="border-primary text-primary hover:bg-primary/10 dark:border-primary-light dark:text-primary-light dark:hover:bg-primary-light/10 px-6 py-2 text-base">
              Reset All Filters
            </Button>
          )}
        </div>
      )}
    </>
  );
};


const DirectoryPage = () => {
  const [initialAlumniData, setInitialAlumniData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = getCurrentUserFromStorage();
    setCurrentUser(user);
  }, []);

  const {
    alumni, 
    filteredAlumni, 
    searchTerm,
    setSearchTerm,
    filters,
    handleFilterChange,
    resetFilters,
    filterOptions,
  } = useAlumniFilter(initialAlumniData); 

  const loadAlumniData = useCallback(async () => {
    if (!currentUser) return; 

    setIsLoading(true);
    setError(null);
    try {
      const response = await usersAPI.getAlumniDirectory();
      
      if (response.alumni && Array.isArray(response.alumni)) {
        // Transform the API data to match the expected format
        const transformedAlumni = response.alumni.map(user => {
          // Parse skills properly
          let skills = [];
          if (user.skills) {
            if (Array.isArray(user.skills)) {
              skills = user.skills;
            } else if (typeof user.skills === 'string') {
              try {
                const parsed = JSON.parse(user.skills);
                if (Array.isArray(parsed)) {
                  skills = parsed;
                } else if (typeof parsed === 'object') {
                  skills = Object.values(parsed);
                }
              } catch (error) {
                // Handle malformed JSON by manually parsing
                try {
                  const skillsString = user.skills.replace(/^\{|\}$/g, '');
                  const skillsArray = skillsString.split(',').map(skill => 
                    skill.trim().replace(/^"|"$/g, '') // Remove quotes
                  ).filter(skill => skill.length > 0);
                  skills = skillsArray;
                } catch (manualError) {
                  console.log('Failed to parse skills for user:', user.id, manualError);
                  skills = [];
                }
              }
            }
          }

          return {
            id: user.id,
            name: `${user.first_name || ''} ${user.last_name || ''}`.trim(),
            email: user.email,
            faculty: user.faculty || 'Not specified',
            department: user.department || 'Not specified',
            graduationYear: user.graduation_year || 'Not specified',
            matricNumber: user.matric_number || 'Not specified',
            bio: user.bio || 'No bio available',
            profilePicture: user.profile_picture || `https://source.unsplash.com/random/100x100?person=${user.id}`,
            contactInfo: user.contact_info || {},
            professionalInfo: user.professional_info || {},
            skills: skills,
            role: user.role,
            status: user.status,
            createdAt: user.created_at,
            // Add legacy fields for compatibility
            userType: user.role === 'admin' ? 'admin' : 'alumni',
            alumniStatus: user.status,
          };
        });
        setInitialAlumniData(transformedAlumni);
      } else {
        setInitialAlumniData([]);
      }
    } catch (err) {
      console.error("Failed to fetch alumni data:", err);
      setError("Failed to load alumni data. Please check your connection and try again.");
      setInitialAlumniData([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);
  
  useEffect(() => {
    loadAlumniData();
  }, [loadAlumniData]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const toggleFilters = () => {
    setShowFilters(prev => !prev);
  };

  const hasActiveFiltersOrSearch = useMemo(() => {
    return searchTerm.trim() !== '' || Object.values(filters).some(value => value !== '');
  }, [searchTerm, filters]);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center p-8">
          <h1 className="text-2xl font-semibold text-gray-700 dark:text-gray-200">Access Denied</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">Please log in to view the Alumni Directory.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-900 dark:to-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <DirectoryPageHeader 
          onSearch={handleSearchChange}
          searchTerm={searchTerm}
          onToggleFilters={toggleFilters}
          showFilters={showFilters}
          isLoading={isLoading && !initialAlumniData.length}
        />

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0, marginTop: 0, marginBottom: 0 }}
              animate={{ height: 'auto', opacity: 1, marginTop: '2rem', marginBottom: '2rem' }}
              exit={{ height: 0, opacity: 0, marginTop: 0, marginBottom: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <DirectoryFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={handleFilterChange}
                onResetFilters={() => {
                  resetFilters();
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <DirectoryResults
          isLoading={isLoading && !initialAlumniData.length}
          error={error}
          filteredAlumni={filteredAlumni} 
          alumniCount={alumni.length} 
          onResetFilters={resetFilters}
          onRetryLoad={loadAlumniData}
          hasActiveFiltersOrSearch={hasActiveFiltersOrSearch}
        />
      </div>
    </div>
  );
};

export default DirectoryPage;