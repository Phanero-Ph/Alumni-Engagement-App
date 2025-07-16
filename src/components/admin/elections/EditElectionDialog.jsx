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
        const alumniData = fetchData(STORAGE_KEYS.ALUMNI) || [];
        setAllAlumni(alumniData.map(a => ({ id: a.id, name: `${a.first_name} ${a.surname}` })));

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
            setStatus('draft');
            setPositions([]);
        }
    }, [election]);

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
        const newPositions = [...positions];
        newPositions[posIndex].candidates[candIndex][field] = value;
        setPositions(newPositions);
    };

    const addCandidate = (posIndex) => {
        const newPositions = [...positions];
        if(!newPositions[posIndex].candidates) {
            newPositions[posIndex].candidates = [];
        }
        newPositions[posIndex].candidates.push({ id: uuidv4(), alumni_id: '', bio: '', manifesto: '' });
        setPositions(newPositions);
    };

    const removeCandidate = (posIndex, candIndex) => {
        const newPositions = [...positions];
        newPositions[posIndex].candidates = newPositions[posIndex].candidates.filter((_, i) => i !== candIndex);
        setPositions(newPositions);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);

        const elections = fetchData(STORAGE_KEYS.ELECTIONS) || [];
        
        const electionData = {
            id: election?.id || uuidv4(),
            title,
            description,
            start_date: startDate,
            end_date: endDate,
            status,
            positions,
            created_at: election?.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
        };

        let updatedElections;
        if (election) {
            updatedElections = elections.map(e => e.id === election.id ? electionData : e);
        } else {
            updatedElections = [...elections, electionData];
        }

        saveData(STORAGE_KEYS.ELECTIONS, updatedElections);
        
        toast({
            title: 'Election Saved',
            description: `Successfully ${election ? 'updated' : 'created'} election.`,
        });
        
        setLoading(false);
        onSave();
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
                                            {(pos.candidates || []).map((cand, candIndex) => (
                                                <div key={cand.id} className="flex items-center gap-2">
                                                    <Select onValueChange={(val) => handleCandidateChange(posIndex, candIndex, 'alumni_id', val)} defaultValue={cand.alumni_id}>
                                                        <SelectTrigger><SelectValue placeholder="Select Alumni" /></SelectTrigger>
                                                        <SelectContent>
                                                            {allAlumni.map(al => <SelectItem key={al.id} value={al.id}>{al.name}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                    <Button type="button" variant="outline" size="icon" onClick={() => removeCandidate(posIndex, candIndex)} className="text-red-500 border-red-500 hover:bg-red-50">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ))}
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