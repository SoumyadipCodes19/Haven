import React from 'react';

const StatusBadge = ({ type, value }) => {
  if (!value) return null;
  const className = `badge badge-${value.toLowerCase().replace('_', '-')}`;
  return <span className={className}>{value.replace('_', ' ')}</span>;
};

export default StatusBadge;
