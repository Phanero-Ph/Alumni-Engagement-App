import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Briefcase, MapPin, Calendar, Search, Filter, ExternalLink, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchData, STORAGE_KEYS } from "@/lib/storage";
import { usePermissions, PERMISSIONS } from "@/lib/permissions";
import { useToast } from "@/components/ui/use-toast";


const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [locationFilter, setLocationFilter] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const canManageJobs = hasPermission(PERMISSIONS.MANAGE_JOBS);

  // Helper function to parse requirements safely
  const parseRequirements = (requirements) => {
    if (!requirements) return [];
    if (Array.isArray(requirements)) return requirements;
    if (typeof requirements === 'string') {
      try {
        // Handle PostgreSQL array format: {"item1","item2","item3"}
        if (requirements.startsWith('{') && requirements.endsWith('}')) {
          // Remove the curly braces and split by comma
          const content = requirements.slice(1, -1);
          const items = content.split(',').map(item => {
            // Remove quotes and trim
            return item.replace(/^"/, '').replace(/"$/, '').trim();
          }).filter(item => item.length > 0);
          return items;
        }
        
        // Try to parse as JSON first
        const parsed = JSON.parse(requirements);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        // If not JSON, split by newlines
        return requirements.split('\n').filter(req => req.trim());
      }
    }
    return [];
  };

  useEffect(() => {
      const loadJobs = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch('http://localhost:3002/api/jobs');
        if (!response.ok) throw new Error('Failed to fetch jobs');
        const data = await response.json();
        setJobs(Array.isArray(data.jobs) ? data.jobs : []);
      } catch (err) {
        console.error("Failed to fetch jobs data:", err);
        setError("Failed to load job opportunities. Please try again later.");
        setJobs([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadJobs();
  }, []);

  useEffect(() => {
     let results = jobs;

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      results = results.filter(
        (job) =>
          job.title.toLowerCase().includes(term) ||
          job.company.toLowerCase().includes(term) ||
          job.description.toLowerCase().includes(term) ||
          (parseRequirements(job.requirements).some((req) => req.toLowerCase().includes(term)))
      );
    }

    if (locationFilter) {
      results = results.filter(
        (job) => job.location?.toLowerCase().includes(locationFilter.toLowerCase())
      );
    }

    setFilteredJobs(results);
  }, [searchTerm, locationFilter, jobs]);

  const resetFilters = () => {
    setSearchTerm("");
    setLocationFilter("");
  };

  const locations = useMemo(() => [...new Set(jobs.map((job) => job.location).filter(Boolean))].sort(), [jobs]);

  const formatDate = (dateString) => {
    if (!dateString) return 'Date N/A';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-gradient-to-br from-green-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-800 dark:to-teal-900/30 min-h-screen">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-gray-100 mb-2">Alumni Job Board</h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Explore career opportunities shared by fellow alumni or post a job opening at your company.
        </p>
      </div>

      <div className="mb-8 p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
            <Input
              type="text"
              placeholder="Search jobs by title, company, or skills..."
              className="pl-10 h-12 text-base dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={isLoading}
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="md:w-auto w-full h-12 text-base dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-700"
              disabled={isLoading}
            >
              <Filter className="mr-2 h-5 w-5" />
              Filters {showFilters ? '(Hide)' : '(Show)'}
            </Button>
            <Link to="/jobs/post" className="md:w-auto w-full">
              <Button className="w-full h-12 text-base bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white" disabled={isLoading}>
                <Plus className="mr-2 h-5 w-5" />
                Post a Job
              </Button>
            </Link>
          </div>
        </div>

        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-md mb-4 border dark:border-slate-600"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Location
                </label>
                <Select
                  value={locationFilter}
                  onValueChange={(value) => setLocationFilter(value === 'all' ? '' : value)}
                  disabled={isLoading || locations.length === 0}
                >
                  <SelectTrigger className="h-11 dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200">
                    <SelectValue placeholder="All Locations" />
                  </SelectTrigger>
                  <SelectContent className="dark:bg-slate-700 dark:border-slate-600 dark:text-gray-200">
                    <SelectItem value="all">All Locations</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="ghost" onClick={resetFilters} size="sm" disabled={isLoading} className="dark:text-gray-300 dark:hover:bg-slate-700">
                Reset Filters
              </Button>
            </div>
          </motion.div>
        )}
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <span className="ml-4 text-xl text-gray-700 dark:text-gray-300">Loading Jobs...</span>
        </div>
      )}

      {error && !isLoading && (
        <div className="text-center py-12 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-medium mb-2">Error Loading Jobs</h3>
          <p>{error}</p>
           <Button onClick={() => window.location.reload()} className="mt-4 bg-red-600 hover:bg-red-700 text-white">Retry</Button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <div className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Showing {filteredJobs.length} of {jobs.length} job opportunities
          </div>

          {filteredJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredJobs.map((job) => (
                <motion.div
                  key={job.id}
                  whileHover={{ y: -5, boxShadow: "0 10px 20px rgba(0,0,0,0.1)" }}
                  transition={{ type: "spring", stiffness: 300 }}
                  className="card-hover"
                >
                  <Card className="h-full flex flex-col bg-white dark:bg-slate-800 shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-lg overflow-hidden">
                    <CardHeader className="pb-3 border-b dark:border-slate-700">
                      <CardTitle className="text-xl font-semibold text-gray-800 dark:text-gray-100">{job.title || 'Untitled Job'}</CardTitle>
                      <CardDescription className="space-y-1 pt-1">
                        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
                          <Briefcase className="mr-2 h-4 w-4 flex-shrink-0 text-primary" />
                          {job.company || 'Company N/A'}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
                          <MapPin className="mr-2 h-4 w-4 flex-shrink-0 text-primary" />
                          {job.location || 'Location N/A'}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground dark:text-gray-400">
                          <Calendar className="mr-2 h-4 w-4 flex-shrink-0 text-primary" />
                          Posted on {formatDate(job.postedDate)}
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow pt-4">
                      <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-4">{job.description || 'No description.'}</p>
                      {parseRequirements(job.requirements).length > 0 && (
                        <div className="mt-3">
                          <h4 className="text-sm font-medium mb-2 text-gray-700 dark:text-gray-200">Requirements:</h4>
                          <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-300 space-y-1">
                            {parseRequirements(job.requirements).slice(0, 3).map((req, index) => (
                              <li key={index}>{req}</li>
                            ))}
                            {parseRequirements(job.requirements).length > 3 && (
                              <li>+{parseRequirements(job.requirements).length - 3} more requirements</li>
                            )}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="flex justify-between items-center mt-auto pt-4 border-t dark:border-slate-700">
                      <Link to={`/jobs/${job.id}`}>
                        <Button variant="outline" className="dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-700">View Details</Button>
                      </Link>
                       {job.applicationLink && (
                         <a href={job.applicationLink} target="_blank" rel="noopener noreferrer">
                           <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white">
                             Apply <ExternalLink className="ml-2 h-4 w-4" />
                           </Button>
                         </a>
                       )}
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          ) : (
             <div className="text-center py-12">
              <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">No job opportunities found</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                Try adjusting your search or filter criteria, or post a job opportunity yourself.
              </p>
              <div className="flex justify-center gap-4">
                {(searchTerm || locationFilter) && (
                  <Button variant="outline" onClick={resetFilters} className="dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-700">
                    Reset Filters
                  </Button>
                )}
                <Link to="/jobs/post">
                  <Button className="bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white">Post a Job</Button>
                </Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default JobsPage;