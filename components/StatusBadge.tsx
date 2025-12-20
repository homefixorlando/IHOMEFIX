import React from 'react';
import { ServiceStatus } from '../types';

const StatusBadge: React.FC<{ status: ServiceStatus }> = ({ status }) => {
  let colorClass = '';
  
  switch (status) {
    case ServiceStatus.PENDING:
      colorClass = 'bg-gray-100 text-gray-800 border-gray-200';
      break;
    case ServiceStatus.DISPATCHED:
      colorClass = 'bg-blue-100 text-blue-800 border-blue-200';
      break;
    case ServiceStatus.IN_PROGRESS:
      colorClass = 'bg-brand-yellow/20 text-yellow-800 border-yellow-200'; // Customized yellow
      break;
    case ServiceStatus.COMPLETED:
      colorClass = 'bg-green-100 text-green-800 border-green-200';
      break;
    case ServiceStatus.CANCELED:
      colorClass = 'bg-red-100 text-red-800 border-red-200';
      break;
  }

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}>
      {status}
    </span>
  );
};

export default StatusBadge;