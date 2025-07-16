
import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { fetchData, saveData, STORAGE_KEYS } from '@/lib/storage';
import ElectionList from '@/components/admin/elections/ElectionList';
import EditElectionDialog from '@/components/admin/elections/EditElectionDialog';

const AdminElectionsTab = () => {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedElection, setSelectedElection] = useState(null);
    const { toast } = useToast();

    const fetchElections = useCallback(() => {
        setLoading(true);
        const data = fetchData(STORAGE_KEYS.ELECTIONS) || [];
        const electionsWithDefaults = data.map(e => ({
            ...e,
            positions: e.positions || [],
        }));
        setElections(electionsWithDefaults.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchElections();
    }, [fetchElections]);

    const handleCreateNew = () => {
        setSelectedElection(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (election) => {
        setSelectedElection(election);
        setIsDialogOpen(true);
    };

    const handleSave = () => {
        setIsDialogOpen(false);
        fetchElections();
    };

    const handleDelete = (electionId) => {
        const currentElections = fetchData(STORAGE_KEYS.ELECTIONS) || [];
        const updatedElections = currentElections.filter(e => e.id !== electionId);
        saveData(STORAGE_KEYS.ELECTIONS, updatedElections);
        toast({
            title: 'Election Deleted',
            description: 'The election has been successfully deleted.',
        });
        fetchElections();
    };
    
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Manage Elections</CardTitle>
                    <CardDescription>Create, edit, and monitor all elections.</CardDescription>
                </div>
                <Button onClick={handleCreateNew}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Create New Election
                </Button>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="flex justify-center items-center py-10">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                ) : (
                    <ElectionList
                        elections={elections}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                )}
            </CardContent>
            {isDialogOpen && (
                <EditElectionDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    election={selectedElection}
                    onSave={handleSave}
                />
            )}
        </Card>
    );
};

export default AdminElectionsTab;
