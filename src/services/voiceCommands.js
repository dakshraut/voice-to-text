// Default voice commands
export const DEFAULT_COMMANDS = [
  {
    id: 'save-transcription',
    trigger: ['save that', 'save it', 'save text', 'keep it', 'save this'],
    action: 'save',
    description: 'Saves the current transcription to history',
    enabled: true,
  },
  {
    id: 'copy-clipboard',
    trigger: ['copy to clipboard', 'copy that', 'copy it', 'copy text', 'copy this'],
    action: 'copy',
    description: 'Copies transcription to clipboard',
    enabled: true,
  },
  {
    id: 'new-line',
    trigger: ['new line', 'next line', 'line break', 'new paragraph line'],
    action: 'newline',
    description: 'Adds a new line to transcription',
    enabled: true,
  },
  {
    id: 'new-paragraph',
    trigger: ['new paragraph', 'paragraph break', 'new section', 'start paragraph'],
    action: 'paragraph',
    description: 'Adds a paragraph break',
    enabled: true,
  },
  {
    id: 'stop-recording',
    trigger: ['stop recording', 'stop the recording', 'end recording', 'finish recording'],
    action: 'stop',
    description: 'Stops the current recording',
    enabled: true,
  },
  {
    id: 'clear-text',
    trigger: ['clear text', 'clear all', 'delete all', 'clear it', 'clear everything'],
    action: 'clear',
    description: 'Clears the current transcription',
    enabled: true,
  },
  {
    id: 'undo',
    trigger: ['undo', 'undo that', 'remove that', 'delete that', 'undo last'],
    action: 'undo',
    description: 'Removes the last added text',
    enabled: true,
  },
];

/**
 * Detects voice commands in transcribed text
 * @param {string} text - The transcribed text to check
 * @param {Array} commands - Array of command objects
 * @returns {Object|null} The matched command or null if no match
 */
export const detectCommand = (text, commands = DEFAULT_COMMANDS) => {
  if (!text) return null;

  const lowerText = text.toLowerCase().trim();

  for (const command of commands) {
    if (!command.enabled) continue;

    for (const trigger of command.trigger) {
      const lowerTrigger = trigger.toLowerCase();
      
      // Check for exact match first (highest priority)
      if (lowerText === lowerTrigger) {
        return {
          command,
          matchedTrigger: trigger,
          confidence: 1.0,
        };
      }

      // For multi-word triggers, check for exact phrase with word boundaries
      if (lowerTrigger.includes(' ')) {
        const regex = new RegExp(`\\b${escapeRegExp(lowerTrigger)}\\b`, 'i');
        if (regex.test(lowerText)) {
          return {
            command,
            matchedTrigger: trigger,
            confidence: 0.95,
          };
        }
      }

      // For single-word triggers, be more strict - require word boundaries
      // This prevents "stop" from matching "stopwatch"
      if (!lowerTrigger.includes(' ')) {
        const regex = new RegExp(`\\b${escapeRegExp(lowerTrigger)}\\b`, 'i');
        if (regex.test(lowerText)) {
          return {
            command,
            matchedTrigger: trigger,
            confidence: 0.9,
          };
        }
      }
    }
  }

  return null;
};

/**
 * Helper function to escape regex special characters
 */
const escapeRegExp = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Detects all commands in text (in case multiple commands are present)
 * @param {string} text - The transcribed text
 * @param {Array} commands - Array of command objects
 * @returns {Array} Array of matched commands
 */
export const detectAllCommands = (text, commands = DEFAULT_COMMANDS) => {
  if (!text) return [];

  const matches = [];
  const lowerText = text.toLowerCase();

  for (const command of commands) {
    if (!command.enabled) continue;

    for (const trigger of command.trigger) {
      const lowerTrigger = trigger.toLowerCase();
      
      // Check for exact match
      if (lowerText === lowerTrigger) {
        matches.push({
          command,
          matchedTrigger: trigger,
          confidence: 1.0,
        });
        break;
      }

      // For multi-word triggers, check with word boundaries
      if (lowerTrigger.includes(' ')) {
        const regex = new RegExp(`\\b${escapeRegExp(lowerTrigger)}\\b`, 'i');
        if (regex.test(lowerText)) {
          matches.push({
            command,
            matchedTrigger: trigger,
            confidence: 0.95,
          });
          break;
        }
      }

      // For single-word triggers with word boundaries
      if (!lowerTrigger.includes(' ')) {
        const regex = new RegExp(`\\b${escapeRegExp(lowerTrigger)}\\b`, 'i');
        if (regex.test(lowerText)) {
          matches.push({
            command,
            matchedTrigger: trigger,
            confidence: 0.9,
          });
          break;
        }
      }
    }
  }

  return matches;
};

/**
 * Removes command triggers from text
 * @param {string} text - The original text
 * @param {string} trigger - The trigger phrase to remove
 * @returns {string} Cleaned text
 */
export const removeCommandFromText = (text, trigger) => {
  const regex = new RegExp(trigger, 'gi');
  return text.replace(regex, '').trim();
};

/**
 * Adds a custom command
 * @param {string} name - Command name
 * @param {Array} triggers - Array of trigger phrases
 * @param {string} action - Action to execute
 * @returns {Object} The new command object
 */
export const createCustomCommand = (name, triggers, action) => {
  return {
    id: `custom-${Date.now()}`,
    name,
    trigger: Array.isArray(triggers) ? triggers : [triggers],
    action,
    description: `Custom command: ${name}`,
    enabled: true,
    isCustom: true,
  };
};

/**
 * Executes a voice command
 * @param {Object} command - The command object
 * @param {Object} callbacks - Object containing callback functions
 * @returns {Object} Execution result
 */
export const executeCommand = (command, callbacks = {}) => {
  const {
    onSave,
    onCopy,
    onNewLine,
    onParagraph,
    onStop,
    onClear,
    onUndo,
    onCustom,
  } = callbacks;

  const result = {
    success: false,
    message: '',
    action: command.action,
  };

  try {
    switch (command.action) {
      case 'save':
        if (onSave) {
          onSave();
          result.success = true;
          result.message = '✓ Transcription saved!';
        }
        break;

      case 'copy':
        if (onCopy) {
          onCopy();
          result.success = true;
          result.message = '✓ Copied to clipboard!';
        }
        break;

      case 'newline':
        if (onNewLine) {
          onNewLine();
          result.success = true;
          result.message = '✓ New line added';
        }
        break;

      case 'paragraph':
        if (onParagraph) {
          onParagraph();
          result.success = true;
          result.message = '✓ Paragraph added';
        }
        break;

      case 'stop':
        if (onStop) {
          onStop();
          result.success = true;
          result.message = '✓ Recording stopped';
        }
        break;

      case 'clear':
        if (onClear) {
          onClear();
          result.success = true;
          result.message = '✓ Text cleared';
        }
        break;

      case 'undo':
        if (onUndo) {
          const undoResult = onUndo();
          result.success = undoResult !== false;
          result.message = undoResult ? '✓ Undo executed' : '⚠ Nothing to undo';
        }
        break;

      case 'custom':
        if (onCustom) {
          onCustom();
          result.success = true;
          result.message = `✓ Command executed: ${command.name}`;
        }
        break;

      default:
        result.message = `⚠ Unknown action: ${command.action}`;
    }
  } catch (error) {
    result.success = false;
    result.message = `✗ Error: ${error.message}`;
  }

  return result;
};

/**
 * Validates command configuration
 * @param {Object} command - The command to validate
 * @returns {Object} Validation result
 */
export const validateCommand = (command) => {
  const errors = [];

  if (!command.trigger || !Array.isArray(command.trigger)) {
    errors.push('Trigger must be an array of phrases');
  }

  if (!command.action) {
    errors.push('Action is required');
  }

  if (!command.trigger?.every(t => typeof t === 'string' && t.trim())) {
    errors.push('All trigger phrases must be non-empty strings');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Loads commands from localStorage
 * @returns {Array} Saved commands or default commands
 */
export const loadCommandsFromStorage = () => {
  try {
    const saved = localStorage.getItem('voiceCommands');
    if (saved) {
      const commands = JSON.parse(saved);
      // Merge with default commands, keeping custom ones
      const customCommands = commands.filter(cmd => cmd.isCustom);
      return [...DEFAULT_COMMANDS, ...customCommands];
    }
  } catch (error) {
    console.error('Error loading commands from storage:', error);
  }
  return DEFAULT_COMMANDS;
};

/**
 * Saves commands to localStorage
 * @param {Array} commands - Commands to save
 */
export const saveCommandsToStorage = (commands) => {
  try {
    // Only save custom commands
    const customCommands = commands.filter(cmd => cmd.isCustom);
    localStorage.setItem('voiceCommands', JSON.stringify(customCommands));
  } catch (error) {
    console.error('Error saving commands to storage:', error);
  }
};

/**
 * Loads commands from database
 * @returns {Promise<Object>} Result object with success flag and data
 */
export const loadCommandsFromDatabase = async () => {
  try {
    const { getVoiceCommands } = await import('./databaseService.js');
    return await getVoiceCommands();
  } catch (error) {
    console.warn('Database not available, using localStorage fallback:', error);
    return {
      success: true,
      data: loadCommandsFromStorage(),
    };
  }
};

/**
 * Saves a single command to database
 * @param {Object} command - Command object to save
 * @returns {Promise<Object>} Result object with success flag
 */
export const saveCommandToDatabase = async (command) => {
  try {
    const { saveVoiceCommand } = await import('./databaseService.js');
    const result = await saveVoiceCommand({
      id: command.id,
      name: command.name,
      trigger: command.trigger,
      action: command.action,
      description: command.description,
      enabled: command.enabled,
      isCustom: command.isCustom,
      created_at: new Date().toISOString(),
    });
    return result;
  } catch (error) {
    console.warn('Failed to save command to database:', error);
    return { success: false, error: error.toString() };
  }
};

/**
 * Deletes a command from database
 * @param {string} commandId - ID of the command to delete
 * @returns {Promise<Object>} Result object with success flag
 */
export const deleteCommandFromDatabase = async (commandId) => {
  try {
    const { deleteVoiceCommand } = await import('./databaseService.js');
    return await deleteVoiceCommand(commandId);
  } catch (error) {
    console.warn('Failed to delete command from database:', error);
    return { success: false, error: error.toString() };
  }
};

/**
 * Updates a command's enabled status in database
 * @param {string} commandId - ID of the command to update
 * @param {boolean} enabled - New enabled status
 * @returns {Promise<Object>} Result object with success flag
 */
export const updateCommandInDatabase = async (commandId, enabled) => {
  try {
    const { updateVoiceCommand } = await import('./databaseService.js');
    return await updateVoiceCommand(commandId, enabled);
  } catch (error) {
    console.warn('Failed to update command in database:', error);
    return { success: false, error: error.toString() };
  }
};
