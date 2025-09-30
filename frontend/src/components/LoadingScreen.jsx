import React from 'react';
import { Loader2, Heart } from 'lucide-react';

const LoadingScreen = ({ message = "Loading NAMASTE-ICD11 Service..." }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <div className="flex items-center justify-center mb-6">
          <Heart className="h-12 w-12 text-blue-600 animate-pulse" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">NAMASTE-ICD11</h1>
        <div className="flex items-center justify-center gap-2 mb-4">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
          <span className="text-gray-600">{message}</span>
        </div>
        <div className="w-64 bg-gray-200 rounded-full h-2 mx-auto">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full animate-pulse" style={{width: '75%'}}></div>
        </div>
        <p className="text-sm text-gray-500 mt-4">
          Initializing AI-powered terminology service...
        </p>
      </div>
    </div>
  );
};

export default LoadingScreen;