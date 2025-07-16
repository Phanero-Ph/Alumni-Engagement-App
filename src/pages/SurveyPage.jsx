import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { fetchData, saveData, STORAGE_KEYS, getCurrentUserFromStorage } from '@/lib/storage';
import { Plus, Trash2, Edit, BarChart2, CheckCircle, ListOrdered } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import CreateSurveyForm from '@/components/survey/CreateSurveyForm';
import SurveyForm from '@/components/survey/SurveyForm';
import SurveyResults from '@/components/survey/SurveyResults';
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
  const [view, setView] = useState('list'); // 'list', 'create', 'edit', 'take', 'results'
  const [currentSurvey, setCurrentSurvey] = useState(null);
  const [user, setUser] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadedUser = getCurrentUserFromStorage();
    setUser(loadedUser);
    setSurveys(fetchData(STORAGE_KEYS.SURVEYS) || []);
    setResponses(fetchData(STORAGE_KEYS.SURVEY_RESPONSES) || []);
  }, []);

  const isAdmin = useMemo(() => user?.role === 'admin' || user?.userType === 'admin', [user]);

  const userHasTakenSurvey = (surveyId) => {
    if (!user) return true; // Prevent non-logged-in users from taking
    return responses.some(r => r.surveyId === surveyId && r.userId === user.id);
  };

  const handleSaveSurvey = (surveyData) => {
    const newSurveys = [...surveys];
    const existingIndex = newSurveys.findIndex(s => s.id === surveyData.id);

    if (existingIndex !== -1) {
      newSurveys[existingIndex] = { ...newSurveys[existingIndex], ...surveyData };
    } else {
      newSurveys.push(surveyData);
    }

    saveData(STORAGE_KEYS.SURVEYS, newSurveys);
    setSurveys(newSurveys);
    toast({ title: `Survey ${existingIndex !== -1 ? 'updated' : 'created'} successfully!` });
    setView('list');
    setCurrentSurvey(null);
  };

  const handleDeleteSurvey = (surveyId) => {
    const newSurveys = surveys.filter(s => s.id !== surveyId);
    setSurveys(newSurveys);
    saveData(STORAGE_KEYS.SURVEYS, newSurveys);

    const newResponses = responses.filter(r => r.surveyId !== surveyId);
    setResponses(newResponses);
    saveData(STORAGE_KEYS.SURVEY_RESPONSES, newResponses);

    toast({ title: 'Survey deleted', description: 'The survey and all its responses have been removed.' });
  };

  const handleTakeSurvey = (survey) => {
    if(userHasTakenSurvey(survey.id)) {
      toast({ title: "Already responded", description: "You have already completed this survey." });
      return;
    }
    setCurrentSurvey(survey);
    setView('take');
  };

  const handleSubmitSurvey = (answers) => {
    const newResponse = {
      surveyId: currentSurvey.id,
      userId: user.id,
      submittedAt: new Date().toISOString(),
      answers,
    };
    const newResponses = [...responses, newResponse];
    saveData(STORAGE_KEYS.SURVEY_RESPONSES, newResponses);
    setResponses(newResponses);
    toast({ title: 'Thank you!', description: 'Your survey response has been submitted.' });
    setView('list');
    setCurrentSurvey(null);
  };

  const getSurveyResponses = (surveyId) => responses.filter(r => r.surveyId === surveyId);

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
                            <Button variant="ghost" size="icon" onClick={() => { setCurrentSurvey(survey); setView('results'); }}>
                              <BarChart2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => { setCurrentSurvey(survey); setView('edit'); }}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="destructive" size="icon">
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