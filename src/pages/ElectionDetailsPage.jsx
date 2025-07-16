import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2, User, ChevronLeft, CheckCircle, BarChart2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import PageTransition from '@/components/animations/PageTransition';
import { fetchData, saveData, STORAGE_KEYS } from '@/lib/storage';

const ElectionDetailsPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [election, setElection] = useState(null);
    const [allAlumni, setAllAlumni] = useState([]);
    const [votes, setVotes] = useState({});
    const [results, setResults] = useState({});
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    const fetchElectionData = useCallback(() => {
        setLoading(true);
        const elections = fetchData(STORAGE_KEYS.ELECTIONS) || [];
        const currentElection = elections.find(e => e.id === id);
        
        if (!currentElection) {
            setLoading(false);
            return;
        }
        setElection(currentElection);

        const alumniData = fetchData(STORAGE_KEYS.ALUMNI) || [];
        setAllAlumni(alumniData);

        if (user) {
            const allVotes = fetchData(STORAGE_KEYS.ELECTION_VOTES) || {};
            const userVotesForElection = allVotes[id]?.[user.id] || {};
            setVotes(userVotesForElection);
        }

        if (currentElection.status === 'completed') {
            const allVotesData = fetchData(STORAGE_KEYS.ELECTION_VOTES) || {};
            const electionVotes = allVotesData[id] || {};
            const voteCounts = {};
            // Aggregate votes
            Object.values(electionVotes).forEach(userVote => {
                Object.entries(userVote).forEach(([positionId, candidateId]) => {
                    if (!voteCounts[positionId]) voteCounts[positionId] = {};
                    voteCounts[positionId][candidateId] = (voteCounts[positionId][candidateId] || 0) + 1;
                });
            });
            setResults(voteCounts);
        }

        setLoading(false);
    }, [id, user]);

    useEffect(() => {
        fetchElectionData();
    }, [fetchElectionData]);

    const getCandidateDetails = (alumniId) => {
        return allAlumni.find(a => a.id === alumniId) || { first_name: 'Unknown', surname: 'User' };
    };

    const handleVote = (positionId, candidateId) => {
        if (!user) {
            toast({ title: "Login Required", description: "You must be logged in to vote.", variant: "destructive" });
            return;
        }
        if (votes[positionId]) {
            toast({ title: "Already Voted", description: "You have already cast your vote for this position.", variant: "destructive" });
            return;
        }

        const allVotes = fetchData(STORAGE_KEYS.ELECTION_VOTES) || {};
        if (!allVotes[id]) allVotes[id] = {};
        if (!allVotes[id][user.id]) allVotes[id][user.id] = {};
        
        allVotes[id][user.id][positionId] = candidateId;
        
        saveData(STORAGE_KEYS.ELECTION_VOTES, allVotes);
        
        setVotes(prev => ({ ...prev, [positionId]: candidateId }));
        toast({ title: "Vote Cast!", description: "Your vote has been recorded successfully." });
    };

    if (loading) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;
    }

    if (!election) {
        return <div className="text-center py-10">Election not found.</div>;
    }
    
    const isElectionActive = election.status === 'active';

    return (
        <PageTransition>
            <div className="container mx-auto py-8">
                <Link to="/elections" className="flex items-center text-sm text-gray-500 hover:text-primary mb-4">
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back to Elections
                </Link>
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle className="text-3xl">{election.title}</CardTitle>
                        <CardDescription>{election.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {isElectionActive ? 'Ends' : 'Ended'} on: {new Date(election.end_date).toLocaleString()}
                        </p>
                    </CardContent>
                </Card>

                <div className="space-y-8">
                    {(election.positions || []).map(position => (
                        <Card key={position.id}>
                            <CardHeader>
                                <CardTitle>{position.title}</CardTitle>
                                {position.description && <CardDescription>{position.description}</CardDescription>}
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {(position.candidates || []).map(candidate => {
                                    const candidateDetails = getCandidateDetails(candidate.alumni_id);
                                    return (
                                    <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="flex items-center space-x-4">
                                            <Avatar className="h-16 w-16">
                                                <AvatarImage src={candidateDetails.profile_picture_url} />
                                                <AvatarFallback><User /></AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-semibold">{candidateDetails.first_name} {candidateDetails.surname}</p>
                                                <p className="text-sm text-muted-foreground">{candidate.bio}</p>
                                            </div>
                                        </div>
                                        {isElectionActive && (
                                            <Button onClick={() => handleVote(position.id, candidate.id)} disabled={!!votes[position.id]}>
                                                {votes[position.id] === candidate.id ? <><CheckCircle className="mr-2 h-4 w-4" /> Voted</> : 'Vote'}
                                            </Button>
                                        )}
                                        {!isElectionActive && results[position.id] && (
                                             <div className="flex items-center space-x-2">
                                                <BarChart2 className="h-5 w-5 text-gray-400" />
                                                <span className="font-bold text-lg">{results[position.id][candidate.id] || 0}</span>
                                                <span className="text-sm text-muted-foreground">votes</span>
                                            </div>
                                        )}
                                    </div>
                                )})}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </PageTransition>
    );
};

export default ElectionDetailsPage;