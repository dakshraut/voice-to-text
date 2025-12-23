# Database Quick Start

## What's New?

Your voice-to-text app now has **persistent database storage** using SQLite!

## Key Changes

### ✅ Automatic Features
- ✨ **Transcriptions are now saved automatically** to the database
- 💾 **Voice commands persist** across app restarts
- 📊 **Complete history** of all transcriptions with timestamps
- 🔍 **Search functionality** to find past transcriptions

### 📁 Data Storage
All data is stored locally in your system's app data directory:
- **Windows**: `AppData\Local\voice-to-text\`
- **macOS**: `~/Library/Application Support/voice-to-text/`
- **Linux**: `~/.local/share/voice-to-text/`

## Building & Running

### 1. Install Dependencies
```bash
cd src-tauri
cargo build
cd ..
```

### 2. Run Development Server
```bash
npm run tauri:dev
```

### 3. Build for Production
```bash
npm run tauri:build
```

## Using the Database Features

### Automatic Transcription Saving
Every time you record and transcribe, the text is automatically saved with:
- Full transcription text
- Timestamp (date and time)
- Recording duration

### Voice Commands
Create custom voice commands and they're saved to the database automatically:
1. Click "⚙️ Voice Commands"
2. Create a new command
3. It will be saved and persist on restart

### Viewing Your History
The transcription history displays all your past recordings in reverse chronological order (newest first).

## API Reference

### JavaScript API
```javascript
import { 
  saveTranscription,
  getTranscriptions,
  searchTranscriptions,
  deleteTranscription,
  saveVoiceCommand,
  getVoiceCommands,
} from './services/databaseService';

// Save transcription
const result = await saveTranscription("Hello world", 45);

// Get transcriptions (50 per page, starting at offset 0)
const result = await getTranscriptions(50, 0);

// Search
const result = await searchTranscriptions("keyword");
```

## Fallback Behavior

If the database is temporarily unavailable, the app falls back to localStorage (browser storage) automatically. No data loss!

## Troubleshooting

**Q: I don't see my old data?**  
A: It was stored in localStorage. New transcriptions will use the database. Old data can be migrated if needed.

**Q: Can I access the database file directly?**  
A: Yes! It's a standard SQLite database. Use any SQLite client like:
- [DB Browser for SQLite](https://sqlitebrowser.org/)
- Command line: `sqlite3 voice_to_text.db`

**Q: Is my data safe?**  
A: Your data is stored only on your computer. No cloud uploads unless you manually export.

## Next Steps

- 📖 Read [DATABASE.md](./DATABASE.md) for detailed documentation
- 🔧 Customize the database schema in [src-tauri/src/db.rs](./src-tauri/src/db.rs)
- 💡 Check out the implementation in [src/services/databaseService.js](./src/services/databaseService.js)

---

**Need help?** Check DATABASE.md for complete API documentation and advanced features.
