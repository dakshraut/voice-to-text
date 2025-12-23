// DATABASE USAGE EXAMPLES
// This file contains practical examples for using the database API

import {
  saveTranscription,
  getTranscriptions,
  searchTranscriptions,
  deleteTranscription,
  saveVoiceCommand,
  getVoiceCommands,
  deleteVoiceCommand,
  updateVoiceCommand,
  saveAllVoiceCommands,
} from './src/services/databaseService';

// ============================================
// TRANSCRIPTION EXAMPLES
// ============================================

// Example 1: Save a transcription
async function exampleSaveTranscription() {
  const result = await saveTranscription(
    "This is my transcribed text",
    45 // duration in seconds
  );
  
  if (result.success) {
    console.log(`Transcription saved with ID: ${result.id}`);
  } else {
    console.error('Failed to save:', result.error);
  }
}

// Example 2: Get all transcriptions with pagination
async function exampleGetTranscriptions() {
  // Get first 50 transcriptions
  const result = await getTranscriptions(50, 0);
  
  if (result.success) {
    result.data.forEach(transcription => {
      console.log(`${transcription.created_at}: ${transcription.text}`);
      console.log(`Duration: ${transcription.duration}s\n`);
    });
  }
}

// Example 3: Get with pagination (load more)
async function examplePagination() {
  // Page 1: items 0-49
  const page1 = await getTranscriptions(50, 0);
  
  // Page 2: items 50-99
  const page2 = await getTranscriptions(50, 50);
  
  // Page 3: items 100-149
  const page3 = await getTranscriptions(50, 100);
  
  console.log(`Page 1: ${page1.data.length} items`);
  console.log(`Page 2: ${page2.data.length} items`);
  console.log(`Page 3: ${page3.data.length} items`);
}

// Example 4: Search transcriptions
async function exampleSearchTranscriptions() {
  const query = "meeting notes";
  const result = await searchTranscriptions(query);
  
  if (result.success) {
    console.log(`Found ${result.data.length} transcriptions matching "${query}"`);
    result.data.forEach(t => {
      console.log(`- ${t.created_at}: ${t.text}`);
    });
  }
}

// Example 5: Delete a transcription
async function exampleDeleteTranscription() {
  const transcriptionId = 42; // ID from database
  const result = await deleteTranscription(transcriptionId);
  
  if (result.success) {
    console.log('Transcription deleted');
  }
}

// Example 6: Search and delete matching transcriptions
async function exampleSearchAndDelete() {
  // Find all transcriptions with a specific phrase
  const result = await searchTranscriptions("delete me");
  
  if (result.success) {
    // Delete each matching transcription
    for (const transcription of result.data) {
      await deleteTranscription(transcription.id);
    }
    console.log(`Deleted ${result.data.length} transcriptions`);
  }
}

// ============================================
// VOICE COMMAND EXAMPLES
// ============================================

// Example 7: Save a custom voice command
async function exampleSaveCommand() {
  const customCommand = {
    id: 'say-hello',
    name: 'Say Hello',
    trigger: ['say hello', 'greet me', 'hello world'],
    action: 'custom',
    description: 'A custom greeting command',
    enabled: true,
    isCustom: true,
    created_at: new Date().toISOString(),
  };
  
  const result = await saveVoiceCommand(customCommand);
  if (result.success) {
    console.log('Command saved successfully');
  }
}

// Example 8: Get all voice commands
async function exampleGetAllCommands() {
  const result = await getVoiceCommands();
  
  if (result.success) {
    result.data.forEach(cmd => {
      console.log(`${cmd.name} (${cmd.id})`);
      console.log(`  Triggers: ${cmd.trigger.join(', ')}`);
      console.log(`  Action: ${cmd.action}`);
      console.log(`  Enabled: ${cmd.enabled}`);
      console.log(`  Custom: ${cmd.isCustom}\n`);
    });
  }
}

// Example 9: Get only custom commands
async function exampleGetCustomCommands() {
  const result = await getVoiceCommands();
  
  if (result.success) {
    const customOnly = result.data.filter(cmd => cmd.isCustom);
    customOnly.forEach(cmd => {
      console.log(`${cmd.name}: ${cmd.trigger.join(' or ')}`);
    });
  }
}

// Example 10: Toggle a command's enabled status
async function exampleToggleCommand() {
  const commandId = 'save-transcription';
  
  // Get current status
  const result = await getVoiceCommands();
  const command = result.data.find(c => c.id === commandId);
  
  if (command) {
    // Toggle it
    await updateVoiceCommand(commandId, !command.enabled);
    console.log(`Command "${command.name}" is now ${!command.enabled ? 'enabled' : 'disabled'}`);
  }
}

// Example 11: Delete a voice command
async function exampleDeleteCommand() {
  const result = await deleteVoiceCommand('my-old-command');
  if (result.success) {
    console.log('Command deleted');
  }
}

// Example 12: Disable all custom commands
async function exampleDisableAllCustom() {
  const result = await getVoiceCommands();
  
  if (result.success) {
    const customCommands = result.data.filter(cmd => cmd.isCustom);
    
    for (const cmd of customCommands) {
      await updateVoiceCommand(cmd.id, false);
    }
    console.log(`Disabled ${customCommands.length} custom commands`);
  }
}

// Example 13: Batch save multiple commands
async function exampleBatchSaveCommands() {
  const commands = [
    {
      id: 'cmd-1',
      name: 'Command 1',
      trigger: ['trigger one'],
      action: 'custom',
      enabled: true,
      isCustom: true,
      created_at: new Date().toISOString(),
    },
    {
      id: 'cmd-2',
      name: 'Command 2',
      trigger: ['trigger two'],
      action: 'custom',
      enabled: true,
      isCustom: true,
      created_at: new Date().toISOString(),
    },
  ];
  
  const result = await saveAllVoiceCommands(commands);
  console.log(`Saved ${result.results.length} commands`);
}

// ============================================
// ADVANCED EXAMPLES
// ============================================

// Example 14: Export transcriptions to JSON
async function exampleExportTranscriptions() {
  const result = await getTranscriptions(1000, 0); // Get up to 1000
  
  if (result.success) {
    const json = JSON.stringify(result.data, null, 2);
    // Save to file or send to server
    console.log(json);
  }
}

// Example 15: Get statistics about transcriptions
async function exampleGetStatistics() {
  const result = await getTranscriptions(1000, 0);
  
  if (result.success) {
    const totalDuration = result.data.reduce((sum, t) => sum + t.duration, 0);
    const avgDuration = totalDuration / result.data.length;
    const totalChars = result.data.reduce((sum, t) => sum + t.text.length, 0);
    
    console.log(`Total transcriptions: ${result.data.length}`);
    console.log(`Total recorded time: ${totalDuration}s (${(totalDuration / 60).toFixed(1)} min)`);
    console.log(`Average duration: ${avgDuration.toFixed(1)}s`);
    console.log(`Total characters: ${totalChars}`);
  }
}

// Example 16: Find recently modified commands
async function exampleRecentCommands() {
  const result = await getVoiceCommands();
  
  if (result.success) {
    // Sort by created date, newest first
    const sorted = result.data.sort((a, b) => 
      new Date(b.created_at) - new Date(a.created_at)
    );
    
    // Get last 5
    const recent = sorted.slice(0, 5);
    recent.forEach(cmd => {
      console.log(`${cmd.name} - Created: ${cmd.created_at}`);
    });
  }
}

// Example 17: Backup and restore commands
async function exampleBackupCommands() {
  // Backup: export to JSON
  const result = await getVoiceCommands();
  if (result.success) {
    const backup = JSON.stringify(result.data, null, 2);
    console.log('Backup:', backup);
    // Save this to a file
  }
}

async function exampleRestoreCommands(backupJson) {
  // Restore: import from JSON
  const commands = JSON.parse(backupJson);
  await saveAllVoiceCommands(commands);
  console.log('Commands restored');
}

// ============================================
// ERROR HANDLING EXAMPLES
// ============================================

// Example 18: Proper error handling
async function exampleErrorHandling() {
  try {
    const result = await saveTranscription("test", 10);
    
    if (!result.success) {
      console.error('Database error:', result.error);
      // Fall back to localStorage or show error to user
    } else {
      console.log('Success:', result.id);
    }
  } catch (err) {
    console.error('Unexpected error:', err);
  }
}

// Example 19: Retry logic
async function exampleRetryLogic() {
  const maxRetries = 3;
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const result = await saveTranscription("test", 10);
      if (result.success) {
        console.log('Success on attempt', i + 1);
        return result;
      }
    } catch (err) {
      lastError = err;
      console.log(`Attempt ${i + 1} failed, retrying...`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1s
    }
  }
  
  console.error('Failed after', maxRetries, 'attempts:', lastError);
}

// Example 20: Validate before saving
async function exampleValidation() {
  const text = "My transcription";
  const duration = 45;
  
  // Validate
  if (!text || text.trim().length === 0) {
    console.error('Transcription text cannot be empty');
    return;
  }
  
  if (duration < 0) {
    console.error('Duration cannot be negative');
    return;
  }
  
  // Safe to save
  const result = await saveTranscription(text, duration);
  if (result.success) {
    console.log('Validated and saved');
  }
}
