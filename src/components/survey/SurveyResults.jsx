import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const SurveyResults = ({ survey, responses }) => {
  if (!survey || !responses) return <p>No results to display.</p>;

  // Parse questions if they come as a JSON string from the database
  const questions = typeof survey.questions === 'string' 
    ? JSON.parse(survey.questions) 
    : survey.questions;

  const getResultsForQuestion = (question) => {
    const questionResponses = responses.map(r => r.answers[question.id]).filter(Boolean);
    
    if (question.type === 'text' || question.type === 'textarea') {
      return (
        <ul className="list-disc pl-5 space-y-2">
          {questionResponses.map((answer, index) => (
            <li key={index} className="bg-gray-100 dark:bg-slate-700 p-2 rounded">{answer}</li>
          ))}
        </ul>
      );
    }

    if (question.type === 'radio' || question.type === 'checkbox') {
      const counts = {};
      question.options.forEach(opt => counts[opt] = 0);
      
      questionResponses.flat().forEach(answer => {
        if (counts[answer] !== undefined) {
          counts[answer]++;
        }
      });
      
      const chartData = Object.entries(counts).map(([name, value]) => ({ name, count: value }));

      return (
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="var(--primary)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      );
    }
    
    if (question.type === 'rating') {
      const counts = { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
      questionResponses.forEach(answer => {
        if(counts[answer] !== undefined) counts[answer]++;
      });

      const average = questionResponses.reduce((sum, val) => sum + val, 0) / questionResponses.length;
      
      const chartData = Object.entries(counts).map(([name, value]) => ({ name: `${name} Star`, count: value }));

      return (
        <div>
          <p className="font-semibold mb-2">Average Rating: {average.toFixed(2)} / 5</p>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false}/>
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="var(--primary)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      );
    }

    return <p>Results for this question type are not available.</p>;
  };

  return (
    <Card className="w-full max-w-4xl mx-auto bg-white dark:bg-slate-800 shadow-xl">
      <CardHeader>
        <CardTitle className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">{survey.title} - Results</CardTitle>
        <CardDescription className="text-gray-600 dark:text-gray-300">Total Responses: {responses.length}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {questions.map((q, index) => (
          <div key={q.id} className="p-4 border-t border-gray-200 dark:border-slate-700">
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">{index + 1}. {q.text}</h3>
            {getResultsForQuestion(q)}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default SurveyResults;