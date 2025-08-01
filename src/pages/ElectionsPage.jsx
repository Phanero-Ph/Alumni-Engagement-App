import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Calendar, Clock, Users, Vote } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const ElectionsPage = () => {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
  const { toast } = useToast();

    useEffect(() => {
        fetchElections();
  }, []);

  const fetchElections = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3002/api/elections');
      if (!response.ok) {
        throw new Error('Failed to fetch elections');
      }
      const data = await response.json();
      setElections(data.elections || []);
    } catch (error) {
      console.error('Error fetching elections:', error);
      toast({
        title: 'Error',
        description: 'Failed to load elections',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'draft':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'draft':
        return 'Draft';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

  // Check if election is currently open for voting
  const isElectionOpenForVoting = (election) => {
    const now = new Date();
    const startTime = new Date(election.start_date);
    const endTime = new Date(election.end_date);
    return now >= startTime && now <= endTime && election.status === 'active';
  };

  // Get voting status message
  const getVotingStatus = (election) => {
    const now = new Date();
    const startTime = new Date(election.start_date);
    const endTime = new Date(election.end_date);
    
    if (election.status !== 'active') {
      return election.status === 'completed' ? 'View Results' : 'Coming Soon';
    }
    
    if (now < startTime) {
      const timeUntilStart = startTime - now;
      const hours = Math.floor(timeUntilStart / (1000 * 60 * 60));
      const minutes = Math.floor((timeUntilStart % (1000 * 60 * 60)) / (1000 * 60));
      return `Starts in ${hours}h ${minutes}m`;
    } else if (now > endTime) {
      return 'Voting Closed';
    } else {
      const timeUntilEnd = endTime - now;
      const hours = Math.floor(timeUntilEnd / (1000 * 60 * 60));
      const minutes = Math.floor((timeUntilEnd % (1000 * 60 * 60)) / (1000 * 60));
      return `Ends in ${hours}h ${minutes}m`;
    }
  };

    if (loading) {
        return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
            </div>
        );
    }
    
    return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Elections
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Participate in alumni association elections and make your voice heard.
        </p>
      </div>

      {elections.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Vote className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Elections Available
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              There are currently no active elections. Check back later for upcoming elections.
                                        </p>
                                    </CardContent>
                                </Card>
      ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {elections.map((election, index) => (
            <motion.div
              key={election.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full hover:shadow-lg transition-shadow">
                                    <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg">{election.title}</CardTitle>
                    <Badge className={getStatusColor(election.status)}>
                      {getStatusText(election.status)}
                    </Badge>
                  </div>
                  {election.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {election.description}
                    </p>
                  )}
                                    </CardHeader>
                                    <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Starts: {formatDate(election.start_date)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>Ends: {formatDate(election.end_date)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Users className="h-4 w-4 mr-2" />
                      <span>Voting Period</span>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t">
                    <Button 
                      asChild
                      className="w-full" 
                      variant={isElectionOpenForVoting(election) ? 'default' : 'outline'}
                      disabled={!isElectionOpenForVoting(election)}
                    >
                      <Link to={`/elections/${election.id}`}>
                        {getVotingStatus(election)}
                      </Link>
                    </Button>
                  </div>
                                    </CardContent>
                                </Card>
            </motion.div>
                            ))}
                        </div>
                    )}
            </div>
    );
};

export default ElectionsPage;