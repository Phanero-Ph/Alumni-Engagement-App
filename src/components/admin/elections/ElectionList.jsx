
import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ElectionList = ({ elections, onEdit, onDelete }) => {
    const navigate = useNavigate();

    const getStatusBadge = (status) => {
        switch (status) {
            case 'draft':
                return <Badge variant="secondary">Draft</Badge>;
            case 'active':
                return <Badge className="bg-green-500 text-white">Active</Badge>;
            case 'completed':
                return <Badge variant="outline">Completed</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {elections.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center h-24">
                                No elections found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        elections.map((election) => (
                            <TableRow key={election.id}>
                                <TableCell className="font-medium">{election.title}</TableCell>
                                <TableCell>{getStatusBadge(election.status)}</TableCell>
                                <TableCell>{new Date(election.start_date).toLocaleDateString()}</TableCell>
                                <TableCell>{new Date(election.end_date).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="icon" onClick={() => navigate(`/elections/${election.id}`)}>
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" onClick={() => onEdit(election)}>
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => onDelete(election.id)}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default ElectionList;
