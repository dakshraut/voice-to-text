import React from 'react';
import { formatTime } from '../utils/helpers';

function RecordingControls({
  isRecording,
  onStartRecording,
  onStopRecording,
  onCancelRecording,
  status
}) {
  const isProcessing = status === 'processing' || status === 'transcribing';

  return (
    <div className="recording-controls">
      <button
        className="btn btn-success"
        onClick={onStartRecording}
        disabled={isRecording || isProcessing}
      >
        ⏺️ Start Recording
      </button>

      {isRecording && (
        <>
          <button
            className="btn btn-danger"
            onClick={onStopRecording}
            disabled={isProcessing}
          >
            ⏹️ Stop Recording
          </button>

          <button
            className="btn btn-secondary"
            onClick={onCancelRecording}
            disabled={isProcessing}
          >
            ✕ Cancel
          </button>
        </>
      )}

      {isProcessing && (
        <button className="btn btn-secondary" disabled>
          ⏳ Processing...
        </button>
      )}
    </div>
  );
}

export default RecordingControls;
