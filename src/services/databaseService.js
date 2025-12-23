import { invoke } from '@tauri-apps/api/tauri';

/**
 * Database service for interacting with SQLite through Tauri
 */

// Transcription methods
export async function saveTranscription(text, duration) {
  try {
    const id = await invoke('save_transcription', {
      text,
      duration: duration || 0,
    });
    return { success: true, id };
  } catch (error) {
    console.error('Error saving transcription:', error);
    return { success: false, error: error.toString() };
  }
}

export async function getTranscriptions(limit = 50, offset = 0) {
  try {
    const transcriptions = await invoke('get_transcriptions', {
      limit,
      offset,
    });
    return { success: true, data: transcriptions };
  } catch (error) {
    console.error('Error getting transcriptions:', error);
    return { success: false, error: error.toString() };
  }
}

export async function deleteTranscription(id) {
  try {
    await invoke('delete_transcription', { id });
    return { success: true };
  } catch (error) {
    console.error('Error deleting transcription:', error);
    return { success: false, error: error.toString() };
  }
}

export async function searchTranscriptions(query) {
  try {
    const results = await invoke('search_transcriptions', { query });
    return { success: true, data: results };
  } catch (error) {
    console.error('Error searching transcriptions:', error);
    return { success: false, error: error.toString() };
  }
}

// Voice Command methods
export async function saveVoiceCommand(command) {
  try {
    await invoke('save_voice_command', {
      command: {
        id: command.id,
        name: command.name || command.id,
        trigger: JSON.stringify(command.trigger),
        action: command.action,
        description: command.description || '',
        enabled: command.enabled !== false,
        is_custom: command.isCustom || false,
        created_at: command.created_at || new Date().toISOString(),
      },
    });
    return { success: true };
  } catch (error) {
    console.error('Error saving voice command:', error);
    return { success: false, error: error.toString() };
  }
}

export async function getVoiceCommands() {
  try {
    const commands = await invoke('get_voice_commands');
    // Parse trigger from JSON string
    return {
      success: true,
      data: commands.map(cmd => ({
        ...cmd,
        trigger: JSON.parse(cmd.trigger),
        isCustom: cmd.is_custom,
      })),
    };
  } catch (error) {
    console.error('Error getting voice commands:', error);
    return { success: false, error: error.toString() };
  }
}

export async function deleteVoiceCommand(id) {
  try {
    await invoke('delete_voice_command', { id });
    return { success: true };
  } catch (error) {
    console.error('Error deleting voice command:', error);
    return { success: false, error: error.toString() };
  }
}

export async function updateVoiceCommand(id, enabled) {
  try {
    await invoke('update_voice_command', { id, enabled });
    return { success: true };
  } catch (error) {
    console.error('Error updating voice command:', error);
    return { success: false, error: error.toString() };
  }
}

/**
 * Batch save all voice commands
 * @param {Array} commands - Array of command objects
 */
export async function saveAllVoiceCommands(commands) {
  try {
    const results = await Promise.all(
      commands.map(cmd => saveVoiceCommand(cmd))
    );
    
    const allSuccess = results.every(r => r.success);
    return {
      success: allSuccess,
      results,
    };
  } catch (error) {
    console.error('Error batch saving voice commands:', error);
    return { success: false, error: error.toString() };
  }
}
