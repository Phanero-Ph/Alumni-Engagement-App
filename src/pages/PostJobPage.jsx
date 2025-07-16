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
      ...formData,
      id: `job_${Date.now()}`,
      requirements: formData.requirements.split('\n').filter(req => req.trim()),
      postedDate: new Date().toISOString(),
      posterId: currentUser.id,
      posterName: currentUser.name,
    };

    try {
      await saveData(STORAGE_KEYS.JOBS, newJob);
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
              <label className="block text-sm font-medium mb-2">Application Link (Optional)</label>
              <Input
                name="applicationLink"
                type="url"
                value={formData.applicationLink}
                onChange={handleChange}
                placeholder="Enter application URL"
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