import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { saveData, STORAGE_KEYS, getCurrentUserFromStorage } from "@/lib/storage";
import { useToast } from "@/components/ui/use-toast";

const PostJobPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const currentUser = getCurrentUserFromStorage();

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    location: "",
    description: "",
    requirements: "",
    applicationLink: "",
    salary_range: "",
    contact_email: "",
    application_deadline: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      toast({
        title: "Authentication Required",
        description: "Please log in to post a job.",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    const newJob = {
      title: formData.title,
      company: formData.company,
      location: formData.location,
      description: formData.description,
      requirements: formData.requirements.split('\n').filter(req => req.trim()),
      application_link: formData.applicationLink,
      salary_range: formData.salary_range,
      contact_email: formData.contact_email,
      application_deadline: formData.application_deadline,
      posted_by: currentUser.id,
    };

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('http://localhost:3002/api/jobs', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newJob),
      });
      if (!response.ok) throw new Error('Failed to post job');
      toast({
        title: "Success",
        description: "Job posted successfully!",
      });
      navigate("/jobs");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to post job. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Post a Job</h1>
        <p className="text-gray-600">
          Share a job opportunity with the alumni community.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Job Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Job Title</label>
              <Input
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter job title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Company</label>
              <Input
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Enter company name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Input
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Enter job location or 'Remote'"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the job role and responsibilities"
                required
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Requirements (one per line)</label>
              <Textarea
                name="requirements"
                value={formData.requirements}
                onChange={handleChange}
                placeholder="Enter job requirements (one per line)"
                required
                rows={4}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Salary Range</label>
              <Input
                name="salary_range"
                value={formData.salary_range}
                onChange={handleChange}
                placeholder="e.g. $50,000 - $70,000 or Negotiable"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Contact Email</label>
              <Input
                name="contact_email"
                type="email"
                value={formData.contact_email}
                onChange={handleChange}
                placeholder="Enter contact email for applicants"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Application Link (Optional)</label>
              <Input
                name="applicationLink"
                type="url"
                value={formData.applicationLink}
                onChange={handleChange}
                placeholder="Enter application URL"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Application Deadline</label>
              <Input
                name="application_deadline"
                type="date"
                value={formData.application_deadline}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                placeholder="Select application deadline"
              />
            </div>

            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/jobs")}
              >
                Cancel
              </Button>
              <Button type="submit">Post Job</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PostJobPage;