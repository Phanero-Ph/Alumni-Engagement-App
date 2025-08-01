
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
    Plus, 
    Edit, 
    Trash2, 
    Eye, 
    BarChart2, 
    CheckCircle, 
    Trophy,
    Users,
    Calendar,
    Clock
} from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import EditElectionDialog from './EditElectionDialog';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const AdminElectionsTab = () => {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedElection, setSelectedElection] = useState(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [resultsDialogOpen, setResultsDialogOpen] = useState(false);
    const [selectedElectionResults, setSelectedElectionResults] = useState(null);
    const [realTimeVoteCounts, setRealTimeVoteCounts] = useState({});
    const { toast } = useToast();
    const { user } = useAuth();

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch('http://localhost:3002/api/elections', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setElections(data.elections);
            }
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

    const fetchElectionResults = async (electionId) => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`http://localhost:3002/api/elections/${electionId}/results`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setSelectedElectionResults(data);
            }
        } catch (error) {
            console.error('Error fetching election results:', error);
            toast({
                title: 'Error',
                description: 'Failed to load election results',
                variant: 'destructive'
            });
        }
    };

    const handleViewResults = async (election) => {
        setSelectedElection(election);
        await fetchElectionResults(election.id);
        setResultsDialogOpen(true);
    };

    const handleDeleteElection = async (electionId) => {
        if (!confirm('Are you sure you want to delete this election? This action cannot be undone.')) {
            return;
        }

        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`http://localhost:3002/api/elections/${electionId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                toast({
                    title: 'Success',
                    description: 'Election deleted successfully',
                    variant: 'default'
                });
                fetchElections();
            } else {
                throw new Error('Failed to delete election');
            }
        } catch (error) {
            console.error('Error deleting election:', error);
            toast({
                title: 'Error',
                description: 'Failed to delete election',
                variant: 'destructive'
            });
        }
    };

    const getElectionStatus = (election) => {
        const now = new Date();
        const startTime = new Date(election.start_date);
        const endTime = new Date(election.end_date);

        if (now < startTime) {
            return { status: 'upcoming', label: 'Upcoming', color: 'bg-blue-100 text-blue-800' };
        } else if (now > endTime) {
            return { status: 'ended', label: 'Ended', color: 'bg-gray-100 text-gray-800' };
        } else {
            return { status: 'active', label: 'Active', color: 'bg-green-100 text-green-800' };
        }
    };

    const ElectionResultsDialog = () => {
        if (!selectedElectionResults) return null;

        const { election, candidates, winner, isTie, hasEnded, totalVotes } = selectedElectionResults;

        return (
            <Dialog open={resultsDialogOpen} onOpenChange={setResultsDialogOpen}>
                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Trophy className="h-5 w-5 text-yellow-500" />
                            Election Results: {election.title}
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-6">
                        {/* Election Summary */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Election Summary</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4 text-gray-500" />
                                        <div>
                                            <p className="text-sm font-medium">Start Date</p>
                                            <p className="text-sm text-gray-600">
                                                {new Date(election.start_date).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="h-4 w-4 text-gray-500" />
                                        <div>
                                            <p className="text-sm font-medium">End Date</p>
                                            <p className="text-sm text-gray-600">
                                                {new Date(election.end_date).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="h-4 w-4 text-gray-500" />
                                        <div>
                                            <p className="text-sm font-medium">Total Votes</p>
                                            <p className="text-sm text-gray-600">{totalVotes}</p>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Winner Announcement */}
                        {hasEnded && winner && (
                            <Card className="border-green-200 bg-green-50 dark:bg-green-900/20">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
                                        <CheckCircle className="h-5 w-5" />
                                        {isTie ? 'Election Results - Tie' : 'Election Winner'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {isTie ? (
                                        <div>
                                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                                                The election ended in a tie with {winner.length} candidates receiving {winner[0]?.vote_count} votes each.
                                            </p>
                                            <div className="space-y-2">
                                                {winner.map((candidate, index) => (
                                                    <div key={candidate.id} className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border">
                                                        <Avatar className="h-10 w-10">
                                                            <AvatarImage src={candidate.profile_picture} />
                                                            <AvatarFallback>
                                                                {candidate.first_name?.charAt(0)}{candidate.last_name?.charAt(0)}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="flex-1">
                                                            <div className="font-semibold">
                                                                {candidate.first_name} {candidate.last_name}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {candidate.vote_count} votes
                                                            </div>
                                                        </div>
                                                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                                                            Tied Winner
                                                        </Badge>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-12 w-12">
                                                <AvatarImage src={winner.profile_picture} />
                                                <AvatarFallback>
                                                    {winner.first_name?.charAt(0)}{winner.last_name?.charAt(0)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <div className="text-xl font-bold text-green-700 dark:text-green-300">
                                                    {winner.first_name} {winner.last_name}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-300">
                                                    {winner.vote_count} votes • {((winner.vote_count / totalVotes) * 100).toFixed(1)}% of total votes
                                                </div>
                                            </div>
                                            <Badge variant="secondary" className="bg-green-100 text-green-700">
                                                Winner
                                            </Badge>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        )}

                        {/* Detailed Results */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart2 className="h-5 w-5" />
                                    Detailed Results
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {candidates.map((candidate) => {
                                        const voteCount = parseInt(candidate.vote_count);
                                        const percentage = totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;
                                        const isWinner = winner && (
                                            (isTie && winner.some(w => w.id === candidate.id)) || 
                                            (!isTie && winner.id === candidate.id)
                                        );

                                        return (
                                            <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg">
                                                <div className="flex items-center gap-4">
                                                    <Avatar className="h-12 w-12">
                                                        <AvatarImage src={candidate.profile_picture} />
                                                        <AvatarFallback>
                                                            {candidate.first_name?.charAt(0)}{candidate.last_name?.charAt(0)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-semibold text-lg">
                                                                {candidate.first_name} {candidate.last_name}
                                                            </span>
                                                            {isWinner && (
                                                                <Badge variant="secondary" className="bg-green-100 text-green-700">
                                                                    {isTie ? 'Tied Winner' : 'Winner'}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-4 mt-2">
                                                            <div className="flex items-center gap-2">
                                                                <BarChart2 className="h-4 w-4 text-blue-500" />
                                                                <span className="font-bold text-lg text-blue-600">
                                                                    {voteCount}
                                                                </span>
                                                                <span className="text-sm text-gray-500">
                                                                    vote{voteCount !== 1 ? 's' : ''}
                                                                </span>
                                                            </div>
                                                            <span className="text-sm text-gray-500">
                                                                {percentage.toFixed(1)}% of total
                                                            </span>
                                                        </div>
                                                        {/* Progress bar */}
                                                        <div className="mt-2 w-full">
                                                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                                <div 
                                                                    className={`h-2 rounded-full transition-all duration-500 ease-out ${
                                                                        isWinner ? 'bg-green-500' : 'bg-blue-500'
                                                                    }`}
                                                                    style={{ width: `${percentage}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </DialogContent>
            </Dialog>
        );
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Elections Management</h2>
                <Button onClick={() => setIsEditDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Election
                </Button>
            </div>

            <div className="grid gap-4">
                {elections.map((election) => {
                    const status = getElectionStatus(election);
                    
                    return (
                        <Card key={election.id}>
                            <CardContent className="p-6">
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-xl font-semibold">{election.title}</h3>
                                            <Badge className={status.color}>{status.label}</Badge>
                                        </div>
                                        <p className="text-gray-600 mb-4">{election.description}</p>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span>Start: {new Date(election.start_date).toLocaleDateString()}</span>
                                            <span>End: {new Date(election.end_date).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleViewResults(election)}
                                        >
                                            <Eye className="mr-2 h-4 w-4" />
                                            View Results
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setSelectedElection(election);
                                                setIsEditDialogOpen(true);
                                            }}
                                        >
                                            <Edit className="mr-2 h-4 w-4" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDeleteElection(election.id)}
                                            className="text-red-600 hover:text-red-700"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            {elections.length === 0 && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <p className="text-gray-500">No elections created yet.</p>
                    </CardContent>
                </Card>
            )}

            <EditElectionDialog
                isOpen={isEditDialogOpen}
                onClose={() => {
                    setIsEditDialogOpen(false);
                    setSelectedElection(null);
                }}
                election={selectedElection}
                onSave={() => {
                    fetchElections();
                    setIsEditDialogOpen(false);
                    setSelectedElection(null);
                }}
            />

            <ElectionResultsDialog />
        </div>
    );
};

export default AdminElectionsTab;
