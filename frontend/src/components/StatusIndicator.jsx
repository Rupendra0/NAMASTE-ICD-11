import React from 'react';
import { Wifi, WifiOff, Database, Server, Activity } from 'lucide-react';

const StatusIndicator = ({ 
  backendStatus = 'checking', 
  databaseStatus = 'unknown',
  lastHealthCheck = null,
  className = ''
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'connected': return 'text-green-600';
      case 'disconnected':
      case 'error': return 'text-red-600';
      case 'checking':
      case 'connecting': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBg = (status) => {
    switch (status) {
      case 'connected': return 'bg-green-100';
      case 'disconnected':
      case 'error': return 'bg-red-100';
      case 'checking':
      case 'connecting': return 'bg-yellow-100';
      default: return 'bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'connected': return <Wifi className="h-4 w-4" />;
      case 'disconnected':
      case 'error': return <WifiOff className="h-4 w-4" />;
      case 'checking':
      case 'connecting': return <Activity className="h-4 w-4 animate-pulse" />;
      default: return <Server className="h-4 w-4" />;
    }
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {/* Backend Status */}
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-full ${getStatusBg(backendStatus)}`}>
          <div className={getStatusColor(backendStatus)}>
            {getStatusIcon(backendStatus)}
          </div>
        </div>
        <div>
          <div className="text-sm font-medium text-gray-900">Backend</div>
          <div className={`text-xs ${getStatusColor(backendStatus)}`}>
            {backendStatus === 'connected' ? 'Online' : 
             backendStatus === 'error' ? 'Offline' : 
             backendStatus === 'checking' ? 'Checking...' : 'Unknown'}
          </div>
        </div>
      </div>

      {/* Database Status */}
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-full ${getStatusBg(databaseStatus)}`}>
          <Database className={`h-4 w-4 ${getStatusColor(databaseStatus)}`} />
        </div>
        <div>
          <div className="text-sm font-medium text-gray-900">Database</div>
          <div className={`text-xs ${getStatusColor(databaseStatus)}`}>
            {databaseStatus === 'connected' ? 'MongoDB' : 
             databaseStatus === 'error' ? 'Offline' : 'Unknown'}
          </div>
        </div>
      </div>

      {/* Last Check Time */}
      {lastHealthCheck && (
        <div className="text-xs text-gray-500">
          Last check: {new Date(lastHealthCheck).toLocaleTimeString()}
        </div>
      )}
    </div>
  );
};

export default StatusIndicator;