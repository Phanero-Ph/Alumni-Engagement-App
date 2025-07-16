import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const RegistrationCard = ({ children }) => {
  return (
    <Card className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-md shadow-2xl rounded-xl overflow-hidden">
      <CardHeader className="text-center p-8 bg-gradient-to-r from-blue-600 to-purple-600">
        <CardTitle className="text-3xl font-bold text-white">Join Our Alumni Network</CardTitle>
        <CardDescription className="text-blue-100 mt-2">
          Create your account to connect and grow.
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 sm:p-8">
        {children}
      </CardContent>
    </Card>
  );
};

export default RegistrationCard;