import React, { useState } from 'react';
import { createCustomCommand, validateCommand } from '../services/voiceCommands';

function CustomCommands({ commands, onAddCommand, onRemoveCommand, onToggleCommand }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    triggers: '',
    action: 'custom',
  });
  const [error, setError] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };

  const handleAddCommand = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setError('Command name is required');
      return;
    }

    if (!formData.triggers.trim()) {
      setError('At least one trigger phrase is required');
      return;
    }

    const triggers = formData.triggers
      .split(',')
      .map(t => t.trim())
      .filter(t => t);

    const newCommand = createCustomCommand(formData.name, triggers, formData.action);
    const validation = validateCommand(newCommand);

    if (!validation.isValid) {
      setError(validation.errors.join(', '));
      return;
    }

    onAddCommand(newCommand);
    setFormData({ name: '', triggers: '', action: 'custom' });
    setIsFormOpen(false);
  };

  const customCommands = commands.filter(cmd => cmd.isCustom);

  return (
    <div className="custom-commands">
      <div className="custom-commands-header">
        <h3>⚙️ Voice Commands Manager</h3>
        <div className="custom-commands-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowHelp(!showHelp)}
            title="Show usage tips"
          >
            {showHelp ? '✕ Hide Tips' : '? Tips'}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setIsFormOpen(!isFormOpen)}
          >
            {isFormOpen ? '✕ Cancel' : '+ Add Command'}
          </button>
        </div>
      </div>

      {showHelp && (
        <div className="command-help">
          <h4>💡 How Voice Commands Work</h4>
          <ul>
            <li><strong>Multi-word triggers are best:</strong> "save that" works better than just "save"</li>
            <li><strong>Be specific:</strong> Commands like "stop recording" instead of "stop"</li>
            <li><strong>Use common phrases:</strong> "copy to clipboard" instead of "clipboard copy"</li>
            <li><strong>Word boundaries matter:</strong> "stop" won't match "stopwatch"</li>
            <li><strong>Add multiple triggers:</strong> Different ways to say the same command</li>
            <li><strong>Enable/disable as needed:</strong> Toggle commands you don't use often</li>
          </ul>
        </div>
      )}

      {isFormOpen && (
        <form className="command-form" onSubmit={handleAddCommand}>
          <div className="form-group">
            <label>Command Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., Open Settings"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Trigger Phrases (comma-separated)</label>
            <input
              type="text"
              name="triggers"
              value={formData.triggers}
              onChange={handleInputChange}
              placeholder="e.g., open settings, show settings, configure"
              className="form-input"
            />
            <small className="form-hint">Tip: Use multi-word phrases for better accuracy</small>
          </div>

          <div className="form-group">
            <label>Action</label>
            <input
              type="text"
              name="action"
              value={formData.action}
              onChange={handleInputChange}
              placeholder="e.g., open-settings"
              className="form-input"
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <button type="submit" className="btn btn-success">
            ✓ Create Command
          </button>
        </form>
      )}

      <div className="commands-list">
        <h4>Default Commands</h4>
        {commands
          .filter(cmd => !cmd.isCustom)
          .map(cmd => (
            <div key={cmd.id} className="command-item">
              <div className="command-info">
                <div className="command-name">{cmd.description}</div>
                <div className="command-triggers">
                  {cmd.trigger.slice(0, 2).join(', ')}
                  {cmd.trigger.length > 2 && ` +${cmd.trigger.length - 2} more`}
                </div>
              </div>
              <div className="command-actions">
                <label className="command-toggle">
                  <input
                    type="checkbox"
                    checked={cmd.enabled}
                    onChange={() => onToggleCommand(cmd.id)}
                  />
                  <span></span>
                </label>
              </div>
            </div>
          ))}

        {customCommands.length > 0 && (
          <>
            <h4 style={{ marginTop: '1.5rem' }}>Custom Commands</h4>
            {customCommands.map(cmd => (
              <div key={cmd.id} className="command-item custom">
                <div className="command-info">
                  <div className="command-name">{cmd.name}</div>
                  <div className="command-triggers">
                    {cmd.trigger.slice(0, 2).join(', ')}
                    {cmd.trigger.length > 2 && ` +${cmd.trigger.length - 2} more`}
                  </div>
                </div>
                <div className="command-actions">
                  <label className="command-toggle">
                    <input
                      type="checkbox"
                      checked={cmd.enabled}
                      onChange={() => onToggleCommand(cmd.id)}
                    />
                    <span></span>
                  </label>
                  <button
                    className="btn-icon"
                    onClick={() => onRemoveCommand(cmd.id)}
                    title="Delete command"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export default CustomCommands;
