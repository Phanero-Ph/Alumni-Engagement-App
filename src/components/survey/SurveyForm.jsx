import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Star } from 'lucide-react';

const SurveyForm = ({ survey, onSubmit }) => {
  const [answers, setAnswers] = useState({});
  const { toast } = useToast();

  // Parse questions if they come as a JSON string from the database
  const questions = typeof survey.questions === 'string' 
    ? JSON.parse(survey.questions) 
    : survey.questions;

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleCheckboxChange = (questionId, option, checked) => {
    const currentAnswers = answers[questionId] || [];
    let newAnswers;
    if (checked) {
      newAnswers = [...currentAnswers, option];
    } else {
      newAnswers = currentAnswers.filter(ans => ans !== option);
    }
    handleAnswerChange(questionId, newAnswers);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Simple validation
    for (const question of questions) {
      if (!answers[question.id] || (Array.isArray(answers[question.id]) && answers[question.id].length === 0)) {
        toast({
          title: "Incomplete Survey",
          description: `Please answer question: "${question.text}"`,
          variant: "destructive"
        });
        return;
      }
    }

    onSubmit(answers);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto bg-white dark:bg-slate-800 shadow-xl">
      <CardHeader>
        <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">{survey.title}</CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-300">{survey.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-8">
          {questions.map((q, index) => (
            <div key={q.id} className="space-y-3 p-4 border-l-4 border-primary/50 bg-gray-50 dark:bg-slate-700/30 rounded-r-lg">
              <Label className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                {index + 1}. {q.text}
              </Label>
              
              {q.type === 'text' && <Input onChange={(e) => handleAnswerChange(q.id, e.target.value)} />}
              
              {q.type === 'textarea' && <Textarea onChange={(e) => handleAnswerChange(q.id, e.target.value)} />}
              
              {q.type === 'radio' && (
                <RadioGroup onValueChange={(value) => handleAnswerChange(q.id, value)}>
                  <div className="space-y-2">
                    {q.options.map((opt, i) => (
                      <div key={i} className="flex items-center space-x-2">
                        <RadioGroupItem value={opt} id={`${q.id}-${i}`} />
                        <Label htmlFor={`${q.id}-${i}`}>{opt}</Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              )}
              
              {q.type === 'checkbox' && (
                <div className="space-y-2">
                  {q.options.map((opt, i) => (
                    <div key={i} className="flex items-center space-x-2">
                      <Checkbox id={`${q.id}-${i}`} onCheckedChange={(checked) => handleCheckboxChange(q.id, opt, checked)} />
                      <Label htmlFor={`${q.id}-${i}`}>{opt}</Label>
                    </div>
                  ))}
                </div>
              )}

              {q.type === 'rating' && (
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <Star
                      key={star}
                      className={`cursor-pointer h-8 w-8 transition-colors ${
                        (answers[q.id] || 0) >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 dark:text-gray-600'
                      }`}
                      onClick={() => handleAnswerChange(q.id, star)}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
          <CardFooter className="p-0 pt-6">
            <Button type="submit" className="w-full">Submit Survey</Button>
          </CardFooter>
        </form>
      </CardContent>
    </Card>
  );
};

export default SurveyForm;