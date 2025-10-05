import React from 'react';

interface StatusMessageProps {
  message: string;
  type: 'info' | 'success' | 'error';
}

const StatusMessage: React.FC<StatusMessageProps> = ({ message, type }) => {
  if (!message) return null;

  const getStatusStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-emerald-100 text-emerald-700';
      case 'error':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-blue-100 text-blue-700';
    }
  };

  return (
    <div className={`mx-auto mt-3 w-[95%] rounded-xl px-4 py-2 text-sm ${getStatusStyles()}`}>
      {message}
    </div>
  );
};

export default StatusMessage;
