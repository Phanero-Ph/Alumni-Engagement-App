import React from 'react';
import { Loader2 } from 'lucide-react';

const SuspenseFallback = () => (
  <div className="flex-grow flex items-center justify-center min-h-[calc(100vh-200px)]"> {/* Adjust min-h as needed */}
    <Loader2 className="h-12 w-12 text-primary animate-spin" />
  </div>
);

export default SuspenseFallback;