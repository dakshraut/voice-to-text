import React, { useState, useEffect } from 'react';

function CommandNotification({ message, type = 'success', autoClose = true }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!autoClose) return;

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, [autoClose]);

  if (!isVisible) return null;

  return (
    <div className={`command-notification ${type}`}>
      <span>{message}</span>
    </div>
  );
}

export default CommandNotification;
