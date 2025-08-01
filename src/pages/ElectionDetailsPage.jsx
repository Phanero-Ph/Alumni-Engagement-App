import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Loader2, User, ChevronLeft, CheckCircle, BarChart2, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import PageTransition from '@/components/animations/PageTransition';

const ElectionDetailsPage = () => {
    const { id } = useParams();
    const [election, setElection] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [voteCounts, setVoteCounts] = useState({});
    const [hasVoted, setHasVoted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [voting, setVoting] = useState(false);
    const [realTimeUpdates, setRealTimeUpdates] = useState(false);
    const [countdown, setCountdown] = useState('');
    const [winner, setWinner] = useState(null);
    const [isTie, setIsTie] = useState(false);
    const [hasEnded, setHasEnded] = useState(false);
    const [totalVotes, setTotalVotes] = useState(0);
    const { toast } = useToast();
    const { user: currentUser } = useAuth();

    // Countdown timer effect
    useEffect(() => {
        if (!election) return;

        const updateCountdown = () => {
            const now = new Date();
            const startTime = new Date(election.start_date);
            const endTime = new Date(election.end_date);
            
            if (now < startTime) {
                const timeLeft = startTime - now;
                const hours = Math.floor(timeLeft / (1000 * 60 * 60));
                const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
                setCountdown(`Voting starts in ${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            } else if (now > endTime) {
                setCountdown('Voting has ended');
            } else {
                const timeLeft = endTime - now;
                const hours = Math.floor(timeLeft / (1000 * 60 * 60));
                const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
                setCountdown(`Voting ends in ${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
            }
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);

        return () => clearInterval(interval);
    }, [election]);

    // Check if election is currently active for voting
    const isVotingActive = () => {
        if (!election) return false;
        const now = new Date();
        const startTime = new Date(election.start_date);
        const endTime = new Date(election.end_date);
        return now >= startTime && now <= endTime;
    };

    // Get election status message
    const getElectionStatus = () => {
        if (!election) return '';
        const now = new Date();
        const startTime = new Date(election.start_date);
        const endTime = new Date(election.end_date);
        
        if (now < startTime) {
            const timeUntilStart = startTime - now;
            const hours = Math.floor(timeUntilStart / (1000 * 60 * 60));
            const minutes = Math.floor((timeUntilStart % (1000 * 60 * 60)) / (1000 * 60));
            return `Voting starts in ${hours}h ${minutes}m`;
        } else if (now > endTime) {
            return 'Voting has ended';
        } else {
            const timeUntilEnd = endTime - now;
            const hours = Math.floor(timeUntilEnd / (1000 * 60 * 60));
            const minutes = Math.floor((timeUntilEnd % (1000 * 60 * 60)) / (1000 * 60));
            return `Voting ends in ${hours}h ${minutes}m`;
        }
    };

    const fetchElectionData = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`http://localhost:3002/api/elections/${id}`);
            if (!response.ok) {
                throw new Error('Failed to fetch election');
            }
            const data = await response.json();
            setElection(data.election);
            setCandidates(data.candidates || []);
            setVoteCounts(data.voteCounts || {});

            // Check if user has voted
            if (currentUser) {
                const voteStatusResponse = await fetch(`http://localhost:3002/api/elections/${id}/vote-status`, {
                    headers: {
                        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
                        'Content-Type': 'application/json'
                    }
                });
                if (voteStatusResponse.ok) {
                    const voteStatus = await voteStatusResponse.json();
                    setHasVoted(voteStatus.hasVoted);
                }
            }
        } catch (error) {
            console.error('Error fetching election:', error);
            toast({
                title: 'Error',
                description: 'Failed to load election details',
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    }, [id, currentUser, toast]);

    // Real-time vote updates
    useEffect(() => {
        if (election && election.status === 'active') {
            const token = localStorage.getItem('auth_token');
            if (!token) {
                console.error('No auth token available for SSE connection');
                return;
            }

            console.log('Setting up real-time updates for election:', id, 'Status:', election.status);
            let abortController = new AbortController();
            let pollInterval = null;
            
            const connectSSE = async () => {
                try {
                    console.log('SSE: Attempting to connect to vote updates for election:', id);
                    
                    const response = await fetch(`http://localhost:3002/api/elections/${id}/vote-updates`, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Accept': 'text/event-stream',
                            'Cache-Control': 'no-cache'
                        },
                        signal: abortController.signal
                    });

                    console.log('SSE: Response status:', response.status);
                    console.log('SSE: Response headers:', response.headers);

                    if (!response.ok) {
                        const errorText = await response.text();
                        console.error('SSE: Response error:', errorText);
                        throw new Error(`SSE connection failed: ${response.status} - ${errorText}`);
                    }

                    console.log('SSE: Connection opened successfully');
                    setRealTimeUpdates(true);

                    const reader = response.body.getReader();
                    const decoder = new TextDecoder();

                    while (true) {
                        const { done, value } = await reader.read();
                        if (done) {
                            console.log('SSE: Stream ended');
                            break;
                        }

                        const chunk = decoder.decode(value);
                        console.log('SSE: Raw chunk received:', chunk);
                        const lines = chunk.split('\n');

                        for (const line of lines) {
                            if (line.startsWith('data: ')) {
                                try {
                                    const data = JSON.parse(line.slice(6));
                                    console.log('SSE: Parsed message:', data);
                                    
                                    if (data.type === 'vote_counts') {
                                        const newVoteCounts = {};
                                        data.data.forEach(vote => {
                                            // Ensure vote_count is a number, handle both string and object cases
                                            let voteCount = 0;
                                            if (typeof vote.vote_count === 'number') {
                                                voteCount = vote.vote_count;
                                            } else if (typeof vote.vote_count === 'string') {
                                                voteCount = parseInt(vote.vote_count) || 0;
                                            } else if (vote.vote_count && typeof vote.vote_count === 'object') {
                                                // Handle case where vote_count might be an object
                                                voteCount = parseInt(vote.vote_count.toString()) || 0;
                                            }
                                            newVoteCounts[vote.candidate_id] = voteCount;
                                        });
                                        console.log('SSE: Updated vote counts:', newVoteCounts);
                                        setVoteCounts(newVoteCounts);
                                    }
                                } catch (error) {
                                    console.error('Error parsing SSE data:', error, 'Line:', line);
                                }
                            }
                        }
                    }
                } catch (error) {
                    if (error.name !== 'AbortError') {
                        console.error('SSE connection error:', error);
                        setRealTimeUpdates(false);
                        
                        // Fallback to polling
                        console.log('SSE failed, falling back to polling');
                        startPolling();
                    }
                }
            };

            const startPolling = () => {
                console.log('Starting polling fallback');
                pollInterval = setInterval(async () => {
                    try {
                        const response = await fetch(`http://localhost:3002/api/elections/${id}/candidates`, {
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        });
                        
                        if (response.ok) {
                            const data = await response.json();
                            const newVoteCounts = {};
                            data.candidates.forEach(candidate => {
                                // Ensure vote_count is a number, handle both string and object cases
                                let voteCount = 0;
                                if (typeof candidate.vote_count === 'number') {
                                    voteCount = candidate.vote_count;
                                } else if (typeof candidate.vote_count === 'string') {
                                    voteCount = parseInt(candidate.vote_count) || 0;
                                } else if (candidate.vote_count && typeof candidate.vote_count === 'object') {
                                    // Handle case where vote_count might be an object
                                    voteCount = parseInt(candidate.vote_count.toString()) || 0;
                                }
                                newVoteCounts[candidate.id] = voteCount;
                            });
                            console.log('Polling: Updated vote counts:', newVoteCounts);
                            setVoteCounts(newVoteCounts);
                        }
                    } catch (error) {
                        console.error('Polling error:', error);
                    }
                }, 5000); // Poll every 5 seconds
            };

            connectSSE();

            return () => {
                console.log('SSE: Cleaning up connection');
                abortController.abort();
                if (pollInterval) {
                    clearInterval(pollInterval);
                }
                setRealTimeUpdates(false);
            };
        } else {
            console.log('Election not active for real-time updates:', election?.status);
        }
    }, [election, id]);

    useEffect(() => {
        fetchElectionData();
    }, [fetchElectionData]);

    // Fetch election results including winner
    const fetchElectionResults = useCallback(async () => {
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`http://localhost:3002/api/elections/${id}/results`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setWinner(data.winner);
                setIsTie(data.isTie);
                setHasEnded(data.hasEnded);
                setTotalVotes(data.totalVotes);
                
                // Update vote counts from results
                const newVoteCounts = {};
                data.candidates.forEach(candidate => {
                    newVoteCounts[candidate.id] = parseInt(candidate.vote_count);
                });
                setVoteCounts(newVoteCounts);
            }
        } catch (error) {
            console.error('Error fetching election results:', error);
        }
    }, [id]);

    // Fetch election results when election data changes
    useEffect(() => {
        if (election) {
            fetchElectionResults();
        }
    }, [election, fetchElectionResults]);

    // Winner display component
    const WinnerDisplay = () => {
        if (!hasEnded || !winner) return null;

        return (
            <Card className="mb-6 border-green-200 bg-green-50 dark:bg-green-900/20">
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
                                        <div className="text-green-600 dark:text-green-400 font-semibold">
                                            Tied Winner
                                        </div>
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
                            <div className="text-green-600 dark:text-green-400 font-semibold">
                                Winner
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    };

    const handleVote = async (candidateId) => {
        if (!currentUser) {
            toast({ 
                title: "Login Required", 
                description: "You must be logged in to vote.", 
                variant: "destructive" 
            });
            return;
        }

        if (hasVoted) {
            toast({ 
                title: "Already Voted", 
                description: "You have already cast your vote in this election. Only one vote per member is allowed per election.", 
                variant: "destructive" 
            });
            return;
        }

        // Check if voting is currently active
        if (!isVotingActive()) {
            const status = getElectionStatus();
            toast({ 
                title: "Voting Not Available", 
                description: status, 
                variant: "destructive" 
            });
            return;
        }

        // Confirm vote before proceeding
        const confirmed = window.confirm(
            `Are you sure you want to vote for this candidate? You can only vote once per election and cannot change your vote later.`
        );
        
        if (!confirmed) {
            return;
        }

        setVoting(true);
        try {
            const token = localStorage.getItem('auth_token');
            const response = await fetch(`http://localhost:3002/api/elections/${id}/vote`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ candidate_id: candidateId })
            });

            const responseData = await response.json();

            if (!response.ok) {
                // Check if user has already voted
                if (responseData.hasVoted) {
                    setHasVoted(true);
                    toast({ 
                        title: "Already Voted", 
                        description: responseData.error, 
                        variant: "destructive" 
                    });
                } else {
                    throw new Error(responseData.error || 'Failed to cast vote');
                }
                return;
            }

            toast({ 
                title: "Vote Cast Successfully!", 
                description: "Your vote has been recorded. You can only vote once per election.", 
                variant: "default"
            });
            setHasVoted(true);
            
            // Refresh vote counts
            fetchElectionData();
        } catch (error) {
            console.error('Vote error:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to cast vote',
                variant: 'destructive'
            });
        } finally {
            setVoting(false);
        }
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
                        <div className="flex items-center gap-4 mt-2">
                            {realTimeUpdates && (
                                <div className="flex items-center gap-2 text-green-600">
                                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                    <span className="text-sm">Live updates enabled</span>
                                </div>
                            )}
                            <div className={`flex items-center gap-2 text-sm ${
                                isVotingActive() ? 'text-green-600' : 
                                new Date() < new Date(election.start_date) ? 'text-blue-600' : 'text-red-600'
                            }`}>
                                <Clock className="h-4 w-4" />
                                <span className="font-mono">{countdown}</span>
                            </div>
                        </div>
                        
                        {/* Voting Status Summary */}
                        {currentUser && (
                            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-md">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        <span className="text-sm font-medium">Your Voting Status:</span>
                                    </div>
                                    <div className={`flex items-center gap-2 text-sm ${
                                        hasVoted ? 'text-green-600' : 'text-gray-600'
                                    }`}>
                                        {hasVoted ? (
                                            <>
                                                <CheckCircle className="h-4 w-4" />
                                                <span>Vote Cast - One vote per election allowed</span>
                                            </>
                                        ) : (
                                            <>
                                                <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                                <span>Not Voted Yet</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                {!hasVoted && isVotingActive() && (
                                    <p className="text-xs text-gray-500 mt-1">
                                        You can vote for only ONE candidate in this election. Your vote cannot be changed once submitted. All active users (including admins) can vote.
                                    </p>
                                )}
                            </div>
                        )}
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {isElectionActive ? 'Ends' : 'Ended'} on: {new Date(election.end_date).toLocaleString()}
                        </p>
                    </CardContent>
                </Card>

                {/* Winner Display */}
                <WinnerDisplay />

                <div className="space-y-8">
                    {candidates.length > 0 ? (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Candidates
                                    {totalVotes > 0 && (
                                        <span className="text-sm text-gray-500 font-normal">
                                            • {totalVotes} total votes
                                        </span>
                                    )}
                                </CardTitle>
                                <CardDescription>
                                    {isVotingActive() ? 
                                        'Select your preferred candidate for this position' : 
                                        'Election results and vote counts'
                                    }
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {candidates.map(candidate => {
                                    const voteCount = voteCounts[candidate.id] || 0;
                                    // Ensure voteCount is always a number
                                    const safeVoteCount = typeof voteCount === 'number' ? voteCount : 
                                                        typeof voteCount === 'string' ? parseInt(voteCount) || 0 : 0;
                                    const percentage = totalVotes > 0 ? (safeVoteCount / totalVotes) * 100 : 0;
                                    
                                    return (
                                        <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                            <div className="flex items-center space-x-4">
                                                <Avatar className="h-16 w-16">
                                                    <AvatarImage src={candidate.profile_picture_url} />
                                                    <AvatarFallback>
                                                        {candidate.first_name?.charAt(0)}{candidate.last_name?.charAt(0)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1">
                                                    <p className="font-semibold text-lg">{candidate.first_name} {candidate.last_name}</p>
                                                    <p className="text-sm text-muted-foreground">{candidate.position}</p>
                                                    {candidate.manifesto && (
                                                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{candidate.manifesto}</p>
                                                    )}
                                                    
                                                    {/* Real-time vote count display */}
                                                    <div className="mt-3 flex items-center gap-4">
                                                        <div className="flex items-center gap-2">
                                                            <BarChart2 className="h-4 w-4 text-blue-500" />
                                                            <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
                                                                {safeVoteCount}
                                                            </span>
                                                            <span className="text-sm text-muted-foreground">
                                                                vote{safeVoteCount !== 1 ? 's' : ''}
                                                            </span>
                                                        </div>
                                                        {totalVotes > 0 && (
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-sm text-muted-foreground">
                                                                    {percentage.toFixed(1)}% of total
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Progress bar for vote percentage */}
                                                    {totalVotes > 0 && (
                                                        <div className="mt-2 w-full">
                                                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                                <div 
                                                                    className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
                                                                    style={{ width: `${percentage}%` }}
                                                                ></div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            
                                            <div className="flex flex-col items-end gap-3">
                                                {/* Vote button for active elections */}
                                                {isVotingActive() && !hasVoted && (
                                                    <Button 
                                                        onClick={() => handleVote(candidate.id)} 
                                                        disabled={voting || !isVotingActive()}
                                                        variant={isVotingActive() ? 'default' : 'outline'}
                                                        className="min-w-[140px]"
                                                    >
                                                        {voting ? (
                                                            <>
                                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                                Recording...
                                                            </>
                                                        ) : !isVotingActive() ? (
                                                            new Date() < new Date(election.start_date) ? 'Coming Soon' : 'Voting Closed'
                                                        ) : (
                                                            'Vote for This Candidate'
                                                        )}
                                                    </Button>
                                                )}
                                                
                                                {/* Vote cast indicator */}
                                                {hasVoted && (
                                                    <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-md">
                                                        <CheckCircle className="h-4 w-4" />
                                                        <span className="text-sm font-medium">Vote Cast</span>
                                                    </div>
                                                )}
                                                
                                                {/* Winner indicator for ended elections */}
                                                {hasEnded && winner && (
                                                    <div className={`flex items-center gap-2 px-3 py-2 rounded-md ${
                                                        (isTie && winner.some(w => w.id === candidate.id)) || 
                                                        (!isTie && winner.id === candidate.id) 
                                                            ? 'text-green-600 bg-green-50 dark:bg-green-900/20' 
                                                            : 'text-gray-500 bg-gray-50 dark:bg-gray-800'
                                                    }`}>
                                                        {((isTie && winner.some(w => w.id === candidate.id)) || 
                                                          (!isTie && winner.id === candidate.id)) ? (
                                                            <>
                                                                <CheckCircle className="h-4 w-4" />
                                                                <span className="text-sm font-medium">
                                                                    {isTie ? 'Tied Winner' : 'Winner'}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="h-4 w-4 rounded-full border-2 border-gray-300"></div>
                                                                <span className="text-sm">Runner-up</span>
                                                            </>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </CardContent>
                        </Card>
                    ) : (
                        <Card>
                            <CardContent className="py-8 text-center">
                                <p className="text-muted-foreground">No candidates have been added to this election yet.</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </PageTransition>
    );
};

export default ElectionDetailsPage;