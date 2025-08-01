import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, User } from 'lucide-react';

const AdminSurveyResponses = ({ survey, responses }) => {
  if (!responses || responses.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Responses Yet</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500">This survey hasn't received any responses yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Survey Responses</h2>
        <Badge variant="secondary">{responses.length} response{responses.length !== 1 ? 's' : ''}</Badge>
      </div>
      <div className="space-y-4">
        {responses.map((response, index) => {
          // Compose display name
          const displayName = (response.first_name || response.last_name)
            ? `${response.first_name || ''} ${response.last_name || ''}`.trim()
            : (response.email || 'Anonymous');
          return (
            <Card key={response.id} className="bg-white dark:bg-slate-800">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="font-semibold text-blue-700 dark:text-blue-300">{displayName}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <span>{new Date(response.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {survey.questions && survey.questions.map((question, qIndex) => {
                    const answer = response.answers[question.id];
                    return (
                      <div key={question.id} className="border-l-2 border-blue-200 pl-4">
                        <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">
                          {qIndex + 1}. {question.text}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400">
                          <span className="font-medium">Answer:</span> {answer || <span className="italic text-gray-400">No answer provided</span>}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AdminSurveyResponses; 