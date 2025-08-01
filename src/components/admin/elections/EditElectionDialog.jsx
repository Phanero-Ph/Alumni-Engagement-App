import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, PlusCircle, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { fetchData, saveData, STORAGE_KEYS } from '@/lib/storage';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CardDescription } from '@/components/ui/card';

const EditElectionDialog = ({ isOpen, onClose, election, onSave }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [status, setStatus] = useState('draft');
    const [positions, setPositions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [allAlumni, setAllAlumni] = useState([]);
    const { toast } = useToast();

    useEffect(() => {
        console.log('EditElectionDialog - useEffect called, election:', election); // Debug log
        
        // Debug function to check all users
        const debugAllUsers = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await fetch('http://localhost:3002/api/users/debug/all-users', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('DEBUG - All users in database:', data);
                }
            } catch (error) {
                console.error('Debug error:', error);
            }
        };
        
        // Call debug function
        debugAllUsers();
        
        // Fetch alumni from database
        const fetchAlumni = async () => {
            try {
                const token = localStorage.getItem('auth_token');
                const response = await fetch('http://localhost:3002/api/users/alumni/candidates', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    const alumniData = data.users || [];
                    console.log('Raw alumni data from API:', alumniData); // Debug log
                    console.log('Number of alumni fetched:', alumniData.length); // Debug log
                    
                    const processedAlumni = alumniData.map(a => ({ 
                        id: a.id, 
                        name: `${a.first_name || ''} ${a.last_name || ''}`.trim() || 'Unknown User',
                        profile_picture: a.profile_picture || null,
                        email: a.email || ''
                    }));
                    
                    console.log('Processed alumni data:', processedAlumni); // Debug log
                    setAllAlumni(processedAlumni);
                } else {
                    console.error('Failed to fetch alumni:', response.status, response.statusText);
                }
            } catch (error) {
                console.error('Error fetching alumni:', error);
                toast({
                    title: 'Error',
                    description: 'Failed to load alumni data',
                    variant: 'destructive'
                });
            }
        };

        fetchAlumni();

        if (election) {
            setTitle(election.title);
            setDescription(election.description || '');
            setStartDate(election.start_date ? new Date(election.start_date).toISOString().slice(0, 16) : '');
            setEndDate(election.end_date ? new Date(election.end_date).toISOString().slice(0, 16) : '');
            setStatus(election.status);
            setPositions(election.positions || []);
        } else {
            setTitle('');
            setDescription('');
            setStartDate('');
            setEndDate('');
            setStatus('active');
            setPositions([]);
        }
    }, [election, toast]);

    const handlePositionChange = (index, field, value) => {
        const newPositions = [...positions];
        newPositions[index][field] = value;
        setPositions(newPositions);
    };

    const addPosition = () => {
        setPositions([...positions, { id: uuidv4(), title: '', description: '', candidates: [] }]);
    };

    const removePosition = (index) => {
        const newPositions = positions.filter((_, i) => i !== index);
        setPositions(newPositions);
    };

    const handleCandidateChange = (posIndex, candIndex, field, value) => {
        console.log('handleCandidateChange called:', { posIndex, candIndex, field, value }); // Debug log
        const newPositions = [...positions];
        newPositions[posIndex].candidates[candIndex][field] = value;
        console.log('Updated positions:', newPositions); // Debug log
        setPositions(newPositions);
    };

    const addCandidate = (posIndex) => {
        const newPositions = [...positions];
        if(!newPositions[posIndex].candidates) {
            newPositions[posIndex].candidates = [];
        }
        newPositions[posIndex].candidates.push({ 
            id: uuidv4(), 
            alumni_id: '', 
            bio: '', 
            manifesto: '' 
        });
        console.log('Added new candidate:', newPositions[posIndex].candidates);
        setPositions(newPositions);
    };

    const removeCandidate = (posIndex, candIndex) => {
        const newPositions = [...positions];
        newPositions[posIndex].candidates = newPositions[posIndex].candidates.filter((_, i) => i !== candIndex);
        setPositions(newPositions);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        console.log('EditElectionDialog - handleSubmit called'); // Debug log
        setLoading(true);

        try {
            const token = localStorage.getItem('auth_token');
            if (!token) {
                throw new Error('Authentication token not found');
            }
        
        const electionData = {
            title,
            description,
            start_date: startDate,
            end_date: endDate,
                status
        };

            let response;
        if (election) {
                // Update existing election
                response = await fetch(`http://localhost:3002/api/elections/${election.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(electionData)
                });
        } else {
                // Create new election
                response = await fetch('http://localhost:3002/api/elections', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(electionData)
                });
            }

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to save election');
            }

            const result = await response.json();
            console.log('EditElectionDialog - Save result:', result);

            // Add candidates for each position
            if (positions.length > 0) {
                for (const position of positions) {
                    if (position.candidates && position.candidates.length > 0) {
                        for (const candidate of position.candidates) {
                            if (candidate.alumni_id) {
                                const candidateResponse = await fetch(`http://localhost:3002/api/elections/${result.election.id}/candidates`, {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${token}`
                                    },
                                    body: JSON.stringify({
                                        user_id: parseInt(candidate.alumni_id),
                                        position: position.title,
                                        manifesto: candidate.manifesto || ''
                                    })
                                });
                                
                                if (!candidateResponse.ok) {
                                    console.error('Failed to add candidate:', await candidateResponse.text());
                                }
                            }
                        }
                    }
                }
            }
        
        toast({
            title: 'Election Saved',
            description: `Successfully ${election ? 'updated' : 'created'} election.`,
        });
        
        } catch (error) {
            console.error('Save election error:', error);
            toast({
                title: 'Error',
                description: error.message || 'Failed to save election',
                variant: 'destructive'
            });
        } finally {
        setLoading(false);
        onSave();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>{election ? 'Edit Election' : 'Create New Election'}</DialogTitle>
                    <DialogDescription>Fill in the details for the election and manage positions and candidates.</DialogDescription>
                </DialogHeader>
                <div className="flex-grow overflow-y-auto pr-6 -mr-6">
                <form onSubmit={handleSubmit} id="election-form">
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Title</Label>
                            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="start-date">Start Date</Label>
                                <Input id="start-date" type="datetime-local" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="end-date">End Date</Label>
                                <Input id="end-date" type="datetime-local" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                             <Select value={status} onValueChange={setStatus}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="draft">Draft</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="completed">Completed</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="mt-6">
                        <h3 className="text-lg font-semibold mb-2">Positions</h3>
                        <div className="space-y-4">
                            {positions.map((pos, posIndex) => (
                                <div key={pos.id} className="p-4 border rounded-md bg-slate-50 dark:bg-slate-800">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="font-medium">Position {posIndex + 1}</h4>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => removePosition(posIndex)} className="text-red-500 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor={`pos-title-${posIndex}`}>Position Title</Label>
                                        <Input id={`pos-title-${posIndex}`} value={pos.title} onChange={(e) => handlePositionChange(posIndex, 'title', e.target.value)} />
                                        
                                        <div className="mt-4">
                                            <h5 className="font-medium mb-2 text-sm">Candidates</h5>
                                            <div className="space-y-2">
                                            {(pos.candidates || []).map((cand, candIndex) => {
                                                const selectedAlumni = allAlumni.find(al => al.id === parseInt(cand.alumni_id));
                                                console.log('Candidate data:', cand, 'Selected alumni:', selectedAlumni, 'All alumni count:', allAlumni.length);
                                                return (
                                                <div key={cand.id} className="p-3 border rounded-md bg-gray-50 dark:bg-gray-800">
                                                    <div className="flex items-center gap-3 mb-2">
                                                        {selectedAlumni ? (
                                                            <>
                                                                <Avatar className="h-10 w-10">
                                                                    <AvatarImage src={selectedAlumni.profile_picture} />
                                                                    <AvatarFallback>
                                                                        {selectedAlumni.name.split(' ').map(n => n.charAt(0)).join('')}
                                                                    </AvatarFallback>
                                                                </Avatar>
                                                                <div className="flex-1">
                                                                    <div className="font-medium text-sm">{selectedAlumni.name}</div>
                                                                    <div className="text-xs text-gray-500">{selectedAlumni.email}</div>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <div className="text-sm text-gray-500">No candidate selected</div>
                                                        )}
                                                        <Button type="button" variant="outline" size="icon" onClick={() => removeCandidate(posIndex, candIndex)} className="text-red-500 border-red-500 hover:bg-red-50">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    <Select 
                                                        value={cand.alumni_id ? cand.alumni_id.toString() : ""} 
                                                        onValueChange={(val) => handleCandidateChange(posIndex, candIndex, 'alumni_id', val)}
                                                    >
                                                        <SelectTrigger className="w-full">
                                                            {selectedAlumni ? (
                                                                <div className="flex items-center gap-2 w-full">
                                                                    <Avatar className="h-6 w-6">
                                                                        <AvatarImage src={selectedAlumni.profile_picture} />
                                                                        <AvatarFallback>
                                                                            {selectedAlumni.name.split(' ').map(n => n.charAt(0)).join('')}
                                                                        </AvatarFallback>
                                                                    </Avatar>
                                                                    <span className="font-medium flex-1 text-left">{selectedAlumni.name}</span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-gray-500">Select Alumni</span>
                                                            )}
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {allAlumni.map(al => (
                                                                <SelectItem key={al.id} value={al.id.toString()}>
                                                                    <div className="flex items-center gap-2">
                                                                        <Avatar className="h-6 w-6">
                                                                            <AvatarImage src={al.profile_picture} />
                                                                            <AvatarFallback>
                                                                                {al.name.split(' ').map(n => n.charAt(0)).join('')}
                                                                            </AvatarFallback>
                                                                        </Avatar>
                                                                        <span>{al.name}</span>
                                                                    </div>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            )})}
                                            </div>
                                            <Button type="button" variant="outline" size="sm" onClick={() => addCandidate(posIndex)} className="mt-2">
                                                <PlusCircle className="mr-2 h-4 w-4" /> Add Candidate
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button type="button" variant="secondary" onClick={addPosition} className="mt-4">
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Position
                        </Button>
                    </div>
                </form>
                </div>
                <DialogFooter className="pt-4 border-t">
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" form="election-form" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {election ? 'Save Changes' : 'Create Election'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default EditElectionDialog;