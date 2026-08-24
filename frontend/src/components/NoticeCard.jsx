import React from 'react';
import { FiCalendar, FiUser } from 'react-icons/fi';

const NoticeCard = ({ notice }) => {
  return (
    <div className={`glass-card flex-col gap-2 ${notice.isImportant ? 'notice-important' : ''}`}>
      <div className="flex justify-between items-start mb-2">
        <h3 style={{ margin: 0, color: notice.isImportant ? 'var(--warning)' : 'var(--text-glass)' }}>
          {notice.title}
        </h3>
        {notice.isImportant && <span className="badge badge-high">Important</span>}
      </div>
      <p style={{ margin: '8px 0', lineHeight: '1.5', opacity: 0.9, whiteSpace: 'pre-wrap' }}>
        {notice.content}
      </p>
      <div className="flex gap-4 mt-4" style={{ fontSize: '0.8rem', opacity: 0.7 }}>
        <span className="flex items-center gap-1"><FiUser /> {notice.createdBy?.name || 'Admin'}</span>
        <span className="flex items-center gap-1"><FiCalendar /> {new Date(notice.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
};

export default NoticeCard;
