import React from 'react';
import { formatTime } from '../utils/helpers';

function StatusIndicator({ status, recordingTime, error }) {
  const getStatusText = () => {
    switch (status) {
      case 'recording':
        return 'Recording in progress';
      case 'processing':
        return 'Processing audio';
      case 'transcribing':
        return 'Transcribing with Deepgram';
      case 'error':
        return 'Error occurred';
      default:
        return 'Ready to record';
    }
  };

  return (
    <div className={`status-indicator ${status}`}>
      <div className={`status-dot ${status}`}></div>
      <div className="status-text">
        <strong>{getStatusText()}</strong>
        {status === 'recording' && (
          <span>{formatTime(recordingTime)}</span>
        )}
      </div>
    </div>
  );
}

export default StatusIndicator;
