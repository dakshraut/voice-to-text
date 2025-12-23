import React, { useState, useRef, useEffect } from 'react';
import './App.css';
import Header from './components/Header';
import RecordingControls from './components/RecordingControls';
import TranscriptionDisplay from './components/TranscriptionDisplay';
import StatusIndicator from './components/StatusIndicator';
import CustomCommands from './components/CustomCommands';
import CommandNotification from './components/CommandNotification';
import { startRecording, stopRecording, cancelRecording } from './services/audioService';
import { transcribeAudio } from './services/deepgram';
import {
  detectCommand,
  executeCommand,
  loadCommandsFromStorage,
  saveCommandsToStorage,
  loadCommandsFromDatabase,
  saveCommandToDatabase,
} from './services/voiceCommands';
import { saveTranscription, getTranscriptions, searchTranscriptions } from './services/databaseService';
import { formatTime } from './utils/helpers';

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [previousTranscriptions, setPreviousTranscriptions] = useState([]);
  const [status, setStatus] = useState('ready');
  const [error, setError] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [showCommands, setShowCommands] = useState(false);
  const [commands, setCommands] = useState(loadCommandsFromStorage());
  const [commandNotification, setCommandNotification] = useState(null);
  const [textHistory, setTextHistory] = useState([]);
  const audioDataRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const [dbReady, setDbReady] = useState(false);

  // Initialize database and load transcriptions
  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Load transcriptions from database
        const result = await getTranscriptions(50, 0);
        if (result.success) {
          setPreviousTranscriptions(result.data.map(t => ({
            id: t.id,
            text: t.text,
            timestamp: t.created_at,
            duration: t.duration,
          })));
        }
        
        // Load voice commands from database
        const commandsFromDb = await loadCommandsFromDatabase();
        if (commandsFromDb.success && commandsFromDb.data.length > 0) {
          setCommands(commandsFromDb.data);
        }
        
        setDbReady(true);
      } catch (err) {
        console.error('Failed to initialize database:', err);
        setDbReady(true); // Still mark as ready, use fallback
      }
    };

    initializeApp();
    
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  const handleStartRecording = async () => {
    try {
      setError('');
      setStatus('recording');
      setRecordingTime(0);
      const audioData = await startRecording();
      audioDataRef.current = audioData;
      setIsRecording(true);

      timerIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (err) {
      setError(`Failed to start recording: ${err.message}`);
      setStatus('error');
      setIsRecording(false);
    }
  };

  const handleStopRecording = async () => {
    try {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      
      setStatus('processing');
      const audioData = await stopRecording();
      audioDataRef.current = audioData;
      setIsRecording(false);

      if (audioData) {
        setStatus('transcribing');
        let text = await transcribeAudio(audioData);
        
        // Fast path for no text
        if (!text) {
          setStatus('ready');
          return;
        }

        // Save transcription to database
        const savedResult = await saveTranscription(text, recordingTime);
        
        // Detect command (optimized)
        const detectedCommand = detectCommand(text, commands);
        
        if (detectedCommand && detectedCommand.command.action !== 'stop') {
          // Remove command from text
          const cleanedText = text.replace(detectedCommand.matchedTrigger, '').trim();
          
          // Execute command
          const result = executeCommand(detectedCommand.command, {
            onSave: () => {
              if (cleanedText) {
                setPreviousTranscriptions([
                  {
                    id: Date.now(),
                    text: cleanedText,
                    timestamp: new Date().toLocaleTimeString()
                  },
                  ...previousTranscriptions
                ]);
              }
            },
            onCopy: () => {
              if (cleanedText) navigator.clipboard.writeText(cleanedText);
            },
            onNewLine: () => {
              setTranscription(prev => prev + '\n');
            },
            onParagraph: () => {
              setTranscription(prev => prev + '\n\n');
            },
            onStop: () => {
              setStatus('ready');
            },
            onClear: () => {
              setTextHistory([transcription, ...textHistory]);
              setTranscription('');
            },
            onUndo: () => {
              if (textHistory.length > 0) {
                setTranscription(textHistory[0]);
                setTextHistory(textHistory.slice(1));
                return true;
              }
              return false;
            },
          });
          
          // Only set transcription if command doesn't clear it
          if (cleanedText && detectedCommand.command.action !== 'clear') {
            setTextHistory([transcription, ...textHistory]);
            setTranscription(cleanedText);
          }
          
          setCommandNotification({
            message: result.message,
            type: result.success ? 'success' : 'error',
          });
          
          setTimeout(() => setCommandNotification(null), 3000);
          
          // Add to history if there's text
          if (cleanedText) {
            setPreviousTranscriptions(prev => [
              {
                id: Date.now(),
                text: cleanedText,
                timestamp: new Date().toLocaleTimeString()
              },
              ...prev
            ]);
          }
        } else {
          // No command detected, just set the text
          setTranscription(text);
          
          // Add to history
          setPreviousTranscriptions(prev => [
            {
              id: Date.now(),
              text,
              timestamp: new Date().toLocaleTimeString()
            },
            ...prev
          ]);
        }
        
        setStatus('ready');
      }
    } catch (err) {
      setError(`Failed to transcribe audio: ${err.message}`);
      setStatus('error');
    }
  };

  const handleCancelRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
    }
    cancelRecording();
    setIsRecording(false);
    setRecordingTime(0);
    setStatus('ready');
  };

  const handleClearTranscription = () => {
    setTranscription('');
  };

  const handleCopyTranscription = () => {
    if (transcription) {
      navigator.clipboard.writeText(transcription);
      alert('Transcription copied to clipboard!');
    }
  };

  const handleClearHistory = () => {
    setPreviousTranscriptions([]);
  };

  const handleAddCommand = async (newCommand) => {
    const updatedCommands = [...commands, newCommand];
    setCommands(updatedCommands);
    saveCommandsToStorage(updatedCommands);
    
    // Save to database
    await saveCommandToDatabase(newCommand);
    
    setCommandNotification({
      message: `Command "${newCommand.name}" created!`,
      type: 'success',
    });
    setTimeout(() => setCommandNotification(null), 3000);
  };

  const handleRemoveCommand = (commandId) => {
    const updatedCommands = commands.filter(cmd => cmd.id !== commandId);
    setCommands(updatedCommands);
    saveCommandsToStorage(updatedCommands);
  };

  const handleToggleCommand = (commandId) => {
    const updatedCommands = commands.map(cmd =>
      cmd.id === commandId ? { ...cmd, enabled: !cmd.enabled } : cmd
    );
    setCommands(updatedCommands);
    saveCommandsToStorage(updatedCommands);
  };

  return (
    <div className="app">
      <Header />
      <main className="app-container">
        <div className="app-header-controls">
          <button
            className={`btn btn-secondary ${showCommands ? 'active' : ''}`}
            onClick={() => setShowCommands(!showCommands)}
          >
            {showCommands ? '✕ Hide Commands' : '⚙️ Voice Commands'}
          </button>
        </div>

        {showCommands && (
          <CustomCommands
            commands={commands}
            onAddCommand={handleAddCommand}
            onRemoveCommand={handleRemoveCommand}
            onToggleCommand={handleToggleCommand}
          />
        )}

        <StatusIndicator 
          status={status} 
          recordingTime={recordingTime}
          error={error}
        />
        
        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => setError('')}>×</button>
          </div>
        )}

        {commandNotification && (
          <CommandNotification
            message={commandNotification.message}
            type={commandNotification.type}
          />
        )}

        <RecordingControls
          isRecording={isRecording}
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
          onCancelRecording={handleCancelRecording}
          status={status}
        />

        <TranscriptionDisplay
          currentTranscription={transcription}
          onClear={handleClearTranscription}
          onCopy={handleCopyTranscription}
          previousTranscriptions={previousTranscriptions}
          onClearHistory={handleClearHistory}
        />
      </main>
    </div>
  );
}

export default App;
