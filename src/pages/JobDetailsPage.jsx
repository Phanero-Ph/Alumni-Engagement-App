import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, ExternalLink } from 'lucide-react';

const JobDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
    const fetchJob = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`http://localhost:3002/api/jobs/${id}`);
        if (!response.ok) throw new Error('Job not found');
        const data = await response.json();
        setJob(data.job);
      } catch (err) {
        setError('Failed to load job details.');
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[40vh]">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <h2 className="text-2xl font-bold mb-4">Job Not Found</h2>
        <p className="mb-6 text-gray-500">{error || 'This job does not exist or could not be loaded.'}</p>
        <Button onClick={() => navigate('/jobs')} variant="outline">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Card>
        <CardHeader>
          <CardTitle className="text-3xl font-bold mb-2">{job.title}</CardTitle>
          <CardDescription>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-gray-600 dark:text-gray-300">
              <span className="font-medium">{job.company}</span>
              <span className="mx-2">|</span>
              <span>{job.location}</span>
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-1">Description</h3>
            <p className="text-gray-700 dark:text-gray-200 whitespace-pre-line">{job.description}</p>
          </div>
          {parseRequirements(job.requirements).length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-1">Requirements</h3>
              <ul className="list-disc list-inside text-gray-700 dark:text-gray-200 space-y-1">
                {parseRequirements(job.requirements).map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {job.salary_range && (
              <div>
                <span className="font-semibold">Salary Range:</span> {job.salary_range}
              </div>
            )}
            {job.contact_email && (
              <div>
                <span className="font-semibold">Contact Email:</span> <a href={`mailto:${job.contact_email}`} className="underline text-blue-600 dark:text-blue-400">{job.contact_email}</a>
              </div>
            )}
            {job.application_link && (
              <div>
                <span className="font-semibold">Application Link:</span> <a href={job.application_link} target="_blank" rel="noopener noreferrer" className="underline text-blue-600 dark:text-blue-400 inline-flex items-center">Apply <ExternalLink className="ml-1 h-4 w-4" /></a>
              </div>
            )}
            {job.status && (
              <div>
                <span className="font-semibold">Status:</span> {job.status}
              </div>
            )}
          </div>
          <div className="pt-6">
            <Button onClick={() => navigate('/jobs')} variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Jobs
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default JobDetailsPage; 