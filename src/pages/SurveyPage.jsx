import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { Plus, Trash2, Edit, BarChart2, CheckCircle, ListOrdered, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CreateSurveyForm from '@/components/survey/CreateSurveyForm';
import SurveyForm from '@/components/survey/SurveyForm';
import SurveyResults from '@/components/survey/SurveyResults';
import AdminSurveyResponses from '@/components/survey/AdminSurveyResponses';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const SurveyPage = () => {
  const [surveys, setSurveys] = useState([]);
  const [responses, setResponses] = useState([]);
  const [view, setView] = useState('list'); // 'list', 'create', 'edit', 'take', 'results', 'admin-responses'
  const [currentSurvey, setCurrentSurvey] = useState(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    fetchSurveys();
  }, []);

  useEffect(() => {
    if (surveys.length > 0) {
      fetchResponses();
    }
  }, [surveys]);

  const fetchSurveys = async () => {
    try {
      const response = await fetch('http://localhost:3002/api/surveys');
      const data = await response.json();
      setSurveys(data.surveys || []);
    } catch (error) {
      console.error('Error fetching surveys:', error);
      toast({ title: 'Error', description: 'Failed to load surveys', variant: 'destructive' });
      setSurveys([]);
    }
  };

  const fetchResponses = async () => {
    try {
      // Fetch responses from backend for all surveys
      const allResponses = [];
      
      for (const survey of surveys) {
        try {
          const response = await fetch(`http://localhost:3002/api/surveys/${survey.id}/responses`);
          if (response.ok) {
            const data = await response.json();
            allResponses.push(...data.responses);
          }
        } catch (error) {
          console.error(`Error fetching responses for survey ${survey.id}:`, error);
        }
      }
      
      setResponses(allResponses);
    } catch (error) {
      console.error('Error fetching responses:', error);
      setResponses([]);
    }
  };

  const isAdmin = useMemo(() => {
    const adminStatus = user?.role === 'admin' || user?.userType === 'admin';
    console.log('SurveyPage - User:', user);
    console.log('SurveyPage - isAdmin:', adminStatus);
    return adminStatus;
  }, [user]);

  const userHasTakenSurvey = (surveyId) => {
    if (!user) return true; // Prevent non-logged-in users from taking
    return responses.some(r => r.survey_id === surveyId && r.user_id === user.id);
  };

  const handleSaveSurvey = async (surveyData) => {
    try {
      console.log('Survey data received:', surveyData);
      
      if (surveyData.id && surveyData.id.toString().startsWith('survey_')) {
        // This is an edit of an existing survey
        const response = await fetch(`http://localhost:3002/api/surveys/${surveyData.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: surveyData.title,
            description: surveyData.description,
            questions: surveyData.questions,
            is_active: true
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to update survey');
        }
      } else {
        // This is a new survey - remove the id field
        const { id, createdAt, ...surveyPayload } = surveyData;
                  const response = await fetch('http://localhost:3002/api/surveys', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: surveyPayload.title,
            description: surveyPayload.description,
            questions: surveyPayload.questions,
            created_by: user?.id || 1
          })
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create survey');
        }
      }
      
      toast({ title: `Survey ${surveyData.id ? 'updated' : 'created'} successfully!` });
      fetchSurveys(); // Refresh the surveys list
      setView('list');
      setCurrentSurvey(null);
    } catch (error) {
      console.error('Error saving survey:', error);
      toast({ title: 'Error', description: error.message || 'Failed to save survey', variant: 'destructive' });
    }
  };

  const handleDeleteSurvey = async (surveyId) => {
    try {
      const response = await fetch(`http://localhost:3002/api/surveys/${surveyId}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Failed to delete survey');
      
      toast({ title: 'Survey deleted', description: 'The survey and all its responses have been removed.' });
      fetchSurveys(); // Refresh the surveys list
    } catch (error) {
      console.error('Error deleting survey:', error);
      toast({ title: 'Error', description: 'Failed to delete survey', variant: 'destructive' });
    }
  };

  const handleTakeSurvey = (survey) => {
    if(userHasTakenSurvey(survey.id)) {
      toast({ title: "Already responded", description: "You have already completed this survey." });
      return;
    }
    setCurrentSurvey(survey);
    setView('take');
  };

  const handleViewAdminResponses = (survey) => {
    setCurrentSurvey(survey);
    setView('admin-responses');
  };

  const handleSubmitSurvey = async (answers) => {
    try {
      console.log('Submitting survey answers:', answers);
      
      const response = await fetch(`http://localhost:3002/api/surveys/${currentSurvey.id}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.id || 1,
          answers: answers
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to submit survey');
      }
      
      const responseData = await response.json();
      console.log('Survey response submitted:', responseData);
      
      // Refresh responses from backend
      await fetchResponses();
      
      toast({ title: 'Thank you!', description: 'Your survey response has been submitted.' });
      setView('list');
      setCurrentSurvey(null);
    } catch (error) {
      console.error('Error submitting survey:', error);
      toast({ title: 'Error', description: error.message || 'Failed to submit survey', variant: 'destructive' });
    }
  };

  const getSurveyResponses = (surveyId) => responses.filter(r => r.survey_id === surveyId);

  const renderContent = () => {
    switch(view) {
      case 'create':
        return <CreateSurveyForm onSave={handleSaveSurvey} onCancel={() => setView('list')} />;
      case 'edit':
        return <CreateSurveyForm onSave={handleSaveSurvey} onCancel={() => setView('list')} survey={currentSurvey} />;
      case 'take':
        return <SurveyForm survey={currentSurvey} onSubmit={handleSubmitSurvey} />;
      case 'results':
        return <SurveyResults survey={currentSurvey} responses={getSurveyResponses(currentSurvey.id)} />;
      case 'admin-responses':
        return <AdminSurveyResponses survey={currentSurvey} responses={getSurveyResponses(currentSurvey.id)} />;
      default:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Surveys</h1>
                <p className="text-gray-500 dark:text-gray-400">Participate in surveys or manage them if you're an admin.</p>
              </div>
              {isAdmin && <Button onClick={() => setView('create')}><Plus className="mr-2 h-4 w-4" /> Create Survey</Button>}
            </div>
            {surveys.length === 0 ? (
              <Card className="text-center py-12">
                <CardHeader>
                  <ListOrdered className="mx-auto h-12 w-12 text-gray-400" />
                  <CardTitle>No Surveys Yet</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-500 dark:text-gray-400">There are no active surveys at the moment. Check back later!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence>
                {surveys.map((survey) => (
                  <motion.div
                    key={survey.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                  >
                    <Card className="flex flex-col h-full bg-white dark:bg-slate-800 hover:shadow-xl transition-shadow">
                      <CardHeader>
                        <CardTitle>{survey.title}</CardTitle>
                        <CardDescription>{survey.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="flex-grow">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {survey.questions.length} questions
                        </p>
                      </CardContent>
                      <CardFooter className="flex flex-col sm:flex-row justify-between gap-2">
                        {userHasTakenSurvey(survey.id) ? (
                          <div className="flex items-center text-green-600 dark:text-green-400">
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Completed
                          </div>
                        ) : (
                          <Button onClick={() => handleTakeSurvey(survey)}>Take Survey</Button>
                        )}

                        {isAdmin && (
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleViewAdminResponses(survey)} title="View Responses">
                              <User className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { setCurrentSurvey(survey); setView('results'); }} title="View Results">
                              <BarChart2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { setCurrentSurvey(survey); setView('edit'); }} title="Edit Survey">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon" title="Delete Survey">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will permanently delete the survey and all its responses. This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteSurvey(survey.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        )}
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="container mx-auto py-8">
      {view !== 'list' && (
        <Button variant="outline" onClick={() => { setView('list'); setCurrentSurvey(null); }} className="mb-6">
          &larr; Back to Surveys
        </Button>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default SurveyPage;