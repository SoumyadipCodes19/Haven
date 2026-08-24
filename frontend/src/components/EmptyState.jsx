import React from 'react';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ message, icon: Icon = FiInbox }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-secondary">
      <Icon size={48} className="mb-4 opacity-50" />
      <p style={{ fontSize: '1.1rem' }}>{message}</p>
    </div>
  );
};

export default EmptyState;
