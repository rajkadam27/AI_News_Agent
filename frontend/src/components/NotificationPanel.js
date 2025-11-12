import React from 'react';
import NewsGrid from './NewsGrid';

const NotificationPanel = ({ notifications, newsHistory }) => {
  // This component is now simplified since NewsGrid handles the display
  return <NewsGrid news={notifications} title="Recent Notifications" />;
};

export default NotificationPanel;