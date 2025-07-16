import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { X, Plus, Trash2 } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const CreateSurveyForm = ({ onSave, onCancel, survey }) => {
  const [title, setTitle] = useState(survey?.title || '');
  const [description, setDescription] = useState(survey?.description || '');
  const [questions, setQuestions] = useState(survey?.questions || [{ id: uuidv4(), text: '', type: 'text', options: [] }]);
  const { toast } = useToast();

  const handleAddQuestion = () => {
    setQuestions([...questions, { id: uuidv4(), text: '', type: 'text', options: [] }]);
  };

  const handleRemoveQuestion = (id) => {
    if (questions.length > 1) {
      setQuestions(questions.filter(q => q.id !== id));
    } else {
      toast({
        title: "Cannot remove",
        description: "A survey must have at least one question.",
        variant: "destructive",
      });
    }
  };

  const handleQuestionChange = (id, field, value) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const handleOptionChange = (questionId, optionIndex, value) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        const newOptions = [...q.options];
        newOptions[optionIndex] = value;
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };

  const handleAddOption = (questionId) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        return { ...q, options: [...q.options, ''] };
      }
      return q;
    }));
  };

  const handleRemoveOption = (questionId, optionIndex) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId) {
        const newOptions = q.options.filter((_, i) => i !== optionIndex);
        return { ...q, options: newOptions };
      }
      return q;
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    if (questions.some(q => !q.text.trim())) {
      toast({ title: "All questions must have text", variant: "destructive" });
      return;
    }
    onSave({ id: survey?.id || uuidv4(), title, description, questions, createdAt: survey?.createdAt || new Date().toISOString() });
  };

  return (
    <Card className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-800 shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-gray-800 dark:text-gray-100">{survey ? 'Edit Survey' : 'Create New Survey'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="survey-title" className="font-semibold text-gray-700 dark:text-gray-300">Survey Title</label>
            <Input id="survey-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Annual Alumni Feedback" required />
          </div>
          <div className="space-y-2">
            <label htmlFor="survey-description" className="font-semibold text-gray-700 dark:text-gray-300">Description</label>
            <Textarea id="survey-description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="A brief description of the survey's purpose" />
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Questions</h3>
            {questions.map((q, index) => (
              <Card key={q.id} className="p-4 bg-gray-50 dark:bg-slate-700/50">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-semibold text-gray-600 dark:text-gray-400">Question {index + 1}</p>
                  <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveQuestion(q.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <Input 
                    value={q.text} 
                    onChange={(e) => handleQuestionChange(q.id, 'text', e.target.value)} 
                    placeholder="e.g., What was your favorite event this year?" 
                    required 
                  />
                  <Select onValueChange={(value) => handleQuestionChange(q.id, 'type', value)} defaultValue={q.type}>
                    <SelectTrigger>
                      <SelectValue placeholder="Question Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Short Text</SelectItem>
                      <SelectItem value="textarea">Long Text (Textarea)</SelectItem>
                      <SelectItem value="radio">Multiple Choice (Single Answer)</SelectItem>
                      <SelectItem value="checkbox">Checkboxes (Multiple Answers)</SelectItem>
                      <SelectItem value="rating">Rating (1-5)</SelectItem>
                    </SelectContent>
                  </Select>
                  {(q.type === 'radio' || q.type === 'checkbox') && (
                    <div className="pl-4 mt-2 space-y-2">
                      {q.options.map((opt, optIndex) => (
                        <div key={optIndex} className="flex items-center gap-2">
                          <Input value={opt} onChange={(e) => handleOptionChange(q.id, optIndex, e.target.value)} placeholder={`Option ${optIndex + 1}`} />
                          <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveOption(q.id, optIndex)} className="text-red-500 hover:text-red-700">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" size="sm" onClick={() => handleAddOption(q.id)}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Option
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
            <Button type="button" onClick={handleAddQuestion} variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Question
            </Button>
          </div>

          <div className="flex justify-end gap-4 pt-4">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="submit">{survey ? 'Save Changes' : 'Create Survey'}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CreateSurveyForm;