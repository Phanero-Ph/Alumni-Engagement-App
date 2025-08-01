import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

const emptyJob = {
  title: '',
  company: '',
  location: '',
  description: '',
  requirements: '',
  application_link: '',
  salary_range: '',
  contact_email: '',
  application_deadline: '',
};

const AdminJobsTab = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [formData, setFormData] = useState(emptyJob);
  const [deletingJobId, setDeletingJobId] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3002/api/jobs');
      const data = await response.json();
      setJobs(Array.isArray(data.jobs) ? data.jobs : []);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to load jobs', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingJob(null);
    setFormData(emptyJob);
    setShowDialog(true);
  };

  const handleOpenEdit = (job) => {
    setEditingJob(job);
    setFormData({ 
      ...job, 
      requirements: Array.isArray(job.requirements) ? job.requirements.join('\n') : job.requirements || '', 
      application_link: job.application_link || '',
      application_deadline: job.application_deadline || ''
    });
    setShowDialog(true);
  };

  const handleCloseDialog = () => {
    setShowDialog(false);
    setEditingJob(null);
    setFormData(emptyJob);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const jobPayload = {
      ...formData,
      requirements: formData.requirements.split('\n').filter((req) => req.trim()),
      application_link: formData.application_link,
      application_deadline: formData.application_deadline,
    };
    
    const token = localStorage.getItem('auth_token');
    const headers = { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
    
    try {
      let response;
      if (editingJob) {
        response = await fetch(`http://localhost:3002/api/jobs/${editingJob.id}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(jobPayload),
        });
      } else {
        response = await fetch('http://localhost:3002/api/jobs', {
          method: 'POST',
          headers,
          body: JSON.stringify(jobPayload),
        });
      }
      if (!response.ok) throw new Error('Failed to save job');
      toast({ title: 'Success', description: `Job ${editingJob ? 'updated' : 'created'} successfully!` });
      handleCloseDialog();
      fetchJobs();
    } catch (error) {
      toast({ title: 'Error', description: error.message || 'Failed to save job', variant: 'destructive' });
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`http://localhost:3002/api/jobs/${jobId}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) throw new Error('Failed to delete job');
      toast({ title: 'Success', description: 'Job deleted successfully!' });
      fetchJobs();
    } catch (error) {
      toast({ title: 'Error', description: error.message || 'Failed to delete job', variant: 'destructive' });
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <CardTitle>Jobs Management</CardTitle>
        <Button onClick={handleOpenCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Job
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Salary Range</TableHead>
                <TableHead>Contact Email</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7}>Loading...</TableCell>
                </TableRow>
              ) : jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7}>No jobs found.</TableCell>
                </TableRow>
              ) : (
                jobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell>{job.title}</TableCell>
                    <TableCell>{job.company}</TableCell>
                    <TableCell>{job.location}</TableCell>
                    <TableCell>{job.salary_range}</TableCell>
                    <TableCell>{job.contact_email}</TableCell>
                    <TableCell className="max-w-xs truncate">{job.description}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEdit(job)} title="Edit Job">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(job.id)} title="Delete Job">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingJob ? 'Edit Job' : 'Create Job'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input name="title" value={formData.title} onChange={handleChange} placeholder="Job Title" required />
            <Input name="company" value={formData.company} onChange={handleChange} placeholder="Company" required />
            <Input name="location" value={formData.location} onChange={handleChange} placeholder="Location" required />
            <Input name="salary_range" value={formData.salary_range} onChange={handleChange} placeholder="Salary Range" />
            <Input name="contact_email" value={formData.contact_email} onChange={handleChange} placeholder="Contact Email" type="email" required />
            <Input name="application_link" value={formData.application_link} onChange={handleChange} placeholder="Application Link (optional)" />
            <div>
              <label className="block text-sm font-medium mb-2">Application Deadline</label>
              <Input 
                name="application_deadline" 
                value={formData.application_deadline} 
                onChange={handleChange} 
                placeholder="Select application deadline" 
                type="date" 
                min={new Date().toISOString().split('T')[0]} 
              />
            </div>
            <Textarea name="description" value={formData.description} onChange={handleChange} placeholder="Description" rows={3} required />
            <Textarea name="requirements" value={formData.requirements} onChange={handleChange} placeholder="Requirements (one per line)" rows={3} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>Cancel</Button>
              <Button type="submit">{editingJob ? 'Update' : 'Create'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default AdminJobsTab; 