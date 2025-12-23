import React from 'react';

function TranscriptionDisplay({
  currentTranscription,
  onClear,
  onCopy,
  previousTranscriptions,
  onClearHistory
}) {
  return (
    <div className="transcription-display">
      {/* Current Transcription */}
      <div className="transcription-section">
        <h2>📝 Current Transcription</h2>
        <div className="transcription-content">
          <div
            className={`transcription-text ${
              !currentTranscription ? 'empty' : ''
            }`}
          >
            {currentTranscription || 'Your transcription will appear here...'}
          </div>
          <div className="transcription-actions">
            <button
              className="btn btn-primary btn-sm"
              onClick={onCopy}
              disabled={!currentTranscription}
            >
              📋 Copy
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={onClear}
              disabled={!currentTranscription}
            >
              🗑️ Clear
            </button>
          </div>
        </div>
      </div>

      {/* Transcription History */}
      <div className="transcription-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2>📜 History</h2>
          <button
            className="btn btn-secondary btn-sm"
            onClick={onClearHistory}
            disabled={previousTranscriptions.length === 0}
          >
            Clear All
          </button>
        </div>

        {previousTranscriptions.length === 0 ? (
          <div className="empty-state">
            No previous transcriptions yet. Start recording to begin!
          </div>
        ) : (
          <div className="transcription-history">
            {previousTranscriptions.map((item) => (
              <div key={item.id} className="history-item">
                <div className="history-item-time">
                  {item.timestamp}
                </div>
                <div className="history-item-text">{item.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TranscriptionDisplay;
