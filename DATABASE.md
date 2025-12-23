# Database Integration Guide

## Overview

Your Voice-to-Text application now has **SQLite database** integration that persists:
- **Transcriptions**: All recorded voice transcriptions with timestamps and duration
- **Voice Commands**: Custom voice commands and settings

## Features Added

### 1. **Persistent Transcription Storage**
- All transcriptions are automatically saved to the database
- Retrieve full transcription history with pagination
- Search transcriptions by text content
- Delete specific transcriptions
- Preserve recording duration metadata

### 2. **Voice Command Database**
- Save custom voice commands persistently
- Toggle command enabled/disabled status
- Delete commands from database
- Auto-sync with localStorage as fallback

### 3. **SQLite Backend (Rust)**
- Database file stored in user's app data directory (`~/.local/share/voice-to-text/` on Linux, `AppData/voice-to-text/` on Windows)
- Optimized queries with indexes for performance
- Automatic schema initialization

## Database Schema

### `transcriptions` Table
```sql
CREATE TABLE transcriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    duration INTEGER NOT NULL
)
```

### `voice_commands` Table
```sql
CREATE TABLE voice_commands (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    trigger TEXT NOT NULL,        -- JSON array stored as string
    action TEXT NOT NULL,
    description TEXT,
    enabled INTEGER NOT NULL DEFAULT 1,
    is_custom INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
)
```

## Usage Examples

### Frontend API (JavaScript)

#### Save a Transcription
```javascript
import { saveTranscription } from './services/databaseService';

const result = await saveTranscription("Hello world", 45); // duration in seconds
if (result.success) {
  console.log('Saved with ID:', result.id);
}
```

#### Retrieve Transcriptions
```javascript
import { getTranscriptions } from './services/databaseService';

const result = await getTranscriptions(50, 0); // limit, offset
if (result.success) {
  console.log('Transcriptions:', result.data);
}
```

#### Search Transcriptions
```javascript
import { searchTranscriptions } from './services/databaseService';

const result = await searchTranscriptions("keyword");
if (result.success) {
  result.data.forEach(t => console.log(t.text));
}
```

#### Save Voice Command
```javascript
import { saveVoiceCommand } from './services/databaseService';

const command = {
  id: 'my-command',
  name: 'My Custom Command',
  trigger: ['say this', 'or this'],
  action: 'custom',
  description: 'Does something cool',
  enabled: true,
  isCustom: true,
  created_at: new Date().toISOString(),
};

const result = await saveVoiceCommand(command);
```

#### Get All Voice Commands
```javascript
import { getVoiceCommands } from './services/databaseService';

const result = await getVoiceCommands();
if (result.success) {
  result.data.forEach(cmd => console.log(cmd.name));
}
```

### Rust Backend Commands

All database operations are exposed as Tauri commands:

- `save_transcription(text: String, duration: i32) -> i32` - Returns transcription ID
- `get_transcriptions(limit: i32, offset: i32) -> Vec<Transcription>`
- `delete_transcription(id: i32)`
- `search_transcriptions(query: String) -> Vec<Transcription>`
- `save_voice_command(command: VoiceCommand)`
- `get_voice_commands() -> Vec<VoiceCommand>`
- `delete_voice_command(id: String)`
- `update_voice_command(id: String, enabled: bool)`

## Files Modified/Created

### New Files
- `src-tauri/src/db.rs` - Database module with SQLite implementation
- `src/services/databaseService.js` - Frontend JavaScript API wrapper

### Modified Files
- `src-tauri/src/main.rs` - Added Tauri command handlers
- `src-tauri/Cargo.toml` - Added SQLite dependencies
- `src/App.jsx` - Integrated database initialization and transcription saving
- `src/services/voiceCommands.js` - Added database functions for commands

## Installation & Setup

### 1. Install Dependencies
The Cargo.toml has been updated with required dependencies:
- `rusqlite` - SQLite library
- `chrono` - Date/time handling
- `dirs` - Cross-platform data directory

Run in `src-tauri/`:
```bash
cargo build
```

### 2. Run the Application
```bash
npm run tauri:dev
```

The database will be automatically created on first run.

## Database Location

- **Windows**: `C:\Users\[YourUsername]\AppData\Local\voice-to-text\voice_to_text.db`
- **macOS**: `~/Library/Application Support/voice-to-text/voice_to_text.db`
- **Linux**: `~/.local/share/voice-to-text/voice_to_text.db`

## Error Handling

All database operations include error handling:
- Database unavailable → Falls back to localStorage
- Query errors → Logged to console with meaningful messages
- Transactions are safe with proper error propagation

```javascript
const result = await saveTranscription("text", 30);
if (result.success) {
  // Handle success
} else {
  console.error('Database error:', result.error);
}
```

## Future Enhancements

Consider adding:
1. **Data Export** - Export transcriptions to CSV/JSON
2. **Backup/Restore** - Backup database to cloud
3. **Encryption** - Encrypt sensitive transcription data
4. **Analytics** - Track usage patterns
5. **Tagging** - Add tags/categories to transcriptions
6. **Voice Notes** - Associate audio files with transcriptions
7. **Sync** - Cloud synchronization across devices

## Troubleshooting

### Database File Not Found
The database file is created automatically in the system app data directory. Check that your user has write permissions.

### Import Errors in Frontend
Ensure `@tauri-apps/api` is installed:
```bash
npm install @tauri-apps/api
```

### Rust Compilation Errors
Update Cargo and ensure you're using Rust 1.56+:
```bash
rustup update
cargo update
```

## Performance Tips

1. **Use pagination** - Always use limit/offset for large result sets
2. **Search indexes** - Searches are optimized with database indexes
3. **Batch operations** - Use `saveAllVoiceCommands()` for multiple commands
4. **Connection pooling** - The database maintains a single connection per app instance

## Security Notes

- Database is stored locally on the user's machine
- No automatic uploads or external network calls
- Transcription content is only stored locally
- Consider adding encryption for sensitive transcriptions

---

For more information, check the implementation in:
- Backend: [src-tauri/src/db.rs](../src-tauri/src/db.rs)
- Frontend: [src/services/databaseService.js](../src/services/databaseService.js)
