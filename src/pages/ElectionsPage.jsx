import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Vote, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageTransition from '@/components/animations/PageTransition';
import { fetchData, STORAGE_KEYS } from '@/lib/storage';

const ElectionsPage = () => {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchElections = useCallback(() => {
        setLoading(true);
        const data = fetchData(STORAGE_KEYS.ELECTIONS) || [];
        setElections(data);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchElections();
    }, [fetchElections]);

    const activeElections = elections.filter(e => e.status === 'active');
    const completedElections = elections.filter(e => e.status === 'completed');

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    return (
        <PageTransition>
            <div className="container mx-auto py-8">
                <h1 className="text-4xl font-bold mb-8 text-center text-primary">Elections</h1>

                <section>
                    <h2 className="text-2xl font-semibold mb-4 flex items-center">
                        <Vote className="mr-2 h-6 w-6 text-green-500" />
                        Active Elections
                    </h2>
                    {activeElections.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {activeElections.map(election => (
                                <Card key={election.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <CardTitle>{election.title}</CardTitle>
                                        <CardDescription>{election.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground">
                                            Ends on: {new Date(election.end_date).toLocaleDateString()}
                                        </p>
                                    </CardContent>
                                    <CardFooter>
                                        <Button asChild className="w-full">
                                            <Link to={`/elections/${election.id}`}>View & Vote</Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground">No active elections at the moment.</p>
                    )}
                </section>

                <section className="mt-12">
                    <h2 className="text-2xl font-semibold mb-4 flex items-center">
                        <History className="mr-2 h-6 w-6 text-gray-500" />
                        Past Elections
                    </h2>
                    {completedElections.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {completedElections.map(election => (
                                <Card key={election.id} className="hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <CardTitle>{election.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-sm text-muted-foreground">
                                            Completed on: {new Date(election.end_date).toLocaleDateString()}
                                        </p>
                                    </CardContent>
                                    <CardFooter>
                                        <Button asChild variant="outline" className="w-full">
                                            <Link to={`/elections/${election.id}`}>View Results</Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground">No past elections to show.</p>
                    )}
                </section>
            </div>
        </PageTransition>
    );
};

export default ElectionsPage;