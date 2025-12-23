# Database Architecture & System Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    VOICE-TO-TEXT APP                        │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                      REACT FRONTEND                          │
│                    (src/App.jsx)                             │
│                                                              │
│  ┌─────────────────┐         ┌──────────────────┐           │
│  │   Recording     │         │  Transcription   │           │
│  │   Controls      │         │    Display       │           │
│  └────────┬────────┘         └────────┬─────────┘           │
│           │                           │                     │
│           └───────────────┬───────────┘                     │
│                           │                                 │
│                      ┌────▼──────────┐                     │
│                      │  Auto-save to │                     │
│                      │   Database    │                     │
│                      └────┬──────────┘                     │
└───────────────────────────┼──────────────────────────────────┘
                            │
                ┌───────────▼──────────────┐
                │ databaseService.js       │
                │ (Frontend API Wrapper)   │
                │                          │
                │ - saveTranscription()    │
                │ - getTranscriptions()    │
                │ - searchTranscriptions() │
                │ - saveVoiceCommand()     │
                │ - getVoiceCommands()     │
                └───────────┬──────────────┘
                            │
                     TAURI BRIDGE
                            │
┌───────────────────────────▼──────────────────────────────────┐
│                   TAURI BACKEND (Rust)                       │
│              (src-tauri/src/main.rs)                         │
│                                                              │
│  8 Tauri Commands (invoked from frontend)                   │
│  ┌─────────────────────────────────────┐                   │
│  │ save_transcription()                │                   │
│  │ get_transcriptions()                │                   │
│  │ delete_transcription()              │                   │
│  │ search_transcriptions()             │                   │
│  │ save_voice_command()                │                   │
│  │ get_voice_commands()                │                   │
│  │ delete_voice_command()              │                   │
│  │ update_voice_command()              │                   │
│  └──────────────────┬──────────────────┘                   │
└─────────────────────┼──────────────────────────────────────┘
                      │
                  ┌───▼──────────┐
                  │  Database    │
                  │  Module      │
                  │  (db.rs)     │
                  └───┬──────────┘
                      │
                 ┌────▼─────────────┐
                 │  SQLite Database │
                 │                  │
                 │  Two Tables:     │
                 │  ┌────────────┐  │
                 │  │transcripts │  │
                 │  │(id, text,  │  │
                 │  │timestamp,  │  │
                 │  │duration)   │  │
                 │  └────────────┘  │
                 │  ┌────────────┐  │
                 │  │commands    │  │
                 │  │(id, name,  │  │
                 │  │trigger,    │  │
                 │  │action...)  │  │
                 │  └────────────┘  │
                 │                  │
                 │ Location:        │
                 │ ~/.../app-data/  │
                 │ voice_to_text.db │
                 └──────────────────┘
```

## Data Flow Diagram

### Transcription Flow
```
┌─────────────────┐
│  User Records   │
│   Audio Voice   │
└────────┬────────┘
         │
    ┌────▼─────────────────────┐
    │  Stop Recording Button    │
    │  Triggered                │
    └────┬─────────────────────┘
         │
    ┌────▼──────────────────────────┐
    │ Audio → Deepgram API          │
    │ (External Transcription)      │
    └────┬──────────────────────────┘
         │
    ┌────▼────────────────────────┐
    │ Save to Database             │
    │ saveTranscription(text,      │
    │    duration)                 │
    └────┬───────────────────────┘
         │
    ┌────▼────────────────────────┐
    │ Store in SQLite              │
    │ - ID (auto)                  │
    │ - Text                       │
    │ - Timestamp                  │
    │ - Duration                   │
    └────┬───────────────────────┘
         │
    ┌────▼────────────────────────┐
    │ Update UI with History       │
    │ (Newest on top)              │
    └────────────────────────────┘
```

### Voice Command Flow
```
┌──────────────────┐
│ User Creates New │
│ Voice Command    │
└────────┬─────────┘
         │
    ┌────▼────────────────────┐
    │ Save to Database         │
    │ saveVoiceCommand(cmd)    │
    └────┬───────────────────┘
         │
    ┌────▼──────────────────┐
    │ Store in SQLite       │
    │ voice_commands table  │
    └────┬──────────────────┘
         │
    ┌────▼──────────────────┐
    │ On Next Recording:     │
    │ Command is available   │
    │ for voice detection    │
    └────────────────────────┘
```

### Initialization Flow
```
┌──────────────────┐
│  App Starts      │
└────────┬─────────┘
         │
    ┌────▼────────────────────────────┐
    │ Initialize Database              │
    │ (Rust Backend)                   │
    │ - Create DB file if missing      │
    │ - Create schema if needed        │
    └────┬───────────────────────────┘
         │
    ┌────▼────────────────────────────┐
    │ Load Transcription History       │
    │ getTranscriptions(50, 0)         │
    └────┬───────────────────────────┘
         │
    ┌────▼────────────────────────────┐
    │ Load Voice Commands              │
    │ getVoiceCommands()               │
    └────┬───────────────────────────┘
         │
    ┌────▼────────────────────────────┐
    │ UI Ready with Data Loaded        │
    │ Show History & Commands          │
    └──────────────────────────────────┘
```

## File Structure Overview

```
voice-to-text/
│
├── src/
│   ├── App.jsx                          ← MODIFIED: DB integration
│   ├── services/
│   │   ├── audioService.js
│   │   ├── deepgram.js
│   │   ├── voiceCommands.js             ← MODIFIED: DB functions
│   │   └── databaseService.js           ← NEW: Frontend API wrapper
│   ├── components/
│   │   └── [existing components]
│   └── utils/
│
├── src-tauri/
│   ├── src/
│   │   ├── main.rs                      ← MODIFIED: Tauri commands
│   │   └── db.rs                        ← NEW: Database module
│   └── Cargo.toml                       ← MODIFIED: New dependencies
│
├── DATABASE.md                          ← NEW: Complete guide
├── DATABASE_QUICKSTART.md               ← NEW: Quick start
├── DATABASE_EXAMPLES.js                 ← NEW: 20 code examples
├── DATABASE_INTEGRATION_SUMMARY.md      ← NEW: This summary
└── [existing files: README.md, package.json, etc.]
```

## Technology Stack

```
┌─────────────────────────────────────┐
│     Frontend Layer                  │
│ ┌─────────────────────────────────┐ │
│ │ React.js (UI Components)        │ │
│ │ JavaScript/JSX                  │ │
│ └─────────────────────────────────┘ │
└─────────────────┬───────────────────┘
                  │
┌─────────────────▼───────────────────┐
│     Bridge Layer                    │
│ ┌─────────────────────────────────┐ │
│ │ Tauri - Desktop Framework       │ │
│ │ JavaScript ↔ Rust Communication │ │
│ └─────────────────────────────────┘ │
└─────────────────┬───────────────────┘
                  │
┌─────────────────▼───────────────────┐
│     Backend Layer                   │
│ ┌─────────────────────────────────┐ │
│ │ Rust (Tauri Backend)            │ │
│ │ Native Performance & Safety      │ │
│ └─────────────────────────────────┘ │
└─────────────────┬───────────────────┘
                  │
┌─────────────────▼───────────────────┐
│     Persistence Layer               │
│ ┌─────────────────────────────────┐ │
│ │ SQLite (rusqlite)               │ │
│ │ Local File-based Database       │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

## Database Schema

### transcriptions Table
```
┌─────────────────────────────────────┐
│          transcriptions              │
├─────────────────────────────────────┤
│ id (PK)          INTEGER PRIMARY KEY│
│ text             TEXT NOT NULL      │
│ created_at       TEXT NOT NULL      │
│ duration         INTEGER NOT NULL   │
│                                     │
│ INDEX: created_at DESC              │
└─────────────────────────────────────┘
```

### voice_commands Table
```
┌──────────────────────────────────────┐
│         voice_commands                │
├──────────────────────────────────────┤
│ id (PK)          TEXT PRIMARY KEY    │
│ name             TEXT NOT NULL       │
│ trigger          TEXT NOT NULL *     │
│ action           TEXT NOT NULL       │
│ description      TEXT                │
│ enabled          INTEGER (0/1)       │
│ is_custom        INTEGER (0/1)       │
│ created_at       TEXT NOT NULL       │
│                                      │
│ * JSON array stored as string        │
└──────────────────────────────────────┘
```

## API Call Flow

### Saving a Transcription (Step by Step)

```
1. User stops recording
   ↓
2. React: handleStopRecording()
   ↓
3. JavaScript: saveTranscription("text", 45)
   ↓
4. databaseService.js invokes Tauri command:
   invoke('save_transcription', {text, duration})
   ↓
5. Tauri Bridge transfers to Rust
   ↓
6. Rust: save_transcription_handler(state, text, duration)
   ↓
7. db.rs: Database::save_transcription()
   ↓
8. SQLite: INSERT INTO transcriptions (...)
   ↓
9. Returns: transcription ID
   ↓
10. Result flows back: Promise resolves with {success: true, id: 42}
    ↓
11. React state updates with new history item
    ↓
12. UI re-renders with new transcription visible
```

## Error Handling Flow

```
┌──────────────────┐
│ Database Error   │
│ Occurs           │
└────────┬─────────┘
         │
    ┌────▼──────────────────────┐
    │ Check result.success       │
    │ or catch exception         │
    └────┬─────────────────────┘
         │
    ┌────▼──────────────────────┐
    │ Fall Back to localStorage  │
    │ (Browser Storage)          │
    │ - No data loss             │
    │ - App continues working    │
    └────┬─────────────────────┘
         │
    ┌────▼──────────────────────┐
    │ Log error for debugging    │
    │ Show user-friendly message │
    │ Optionally retry           │
    └────────────────────────────┘
```

## Performance Characteristics

| Operation | Complexity | Time |
|-----------|-----------|------|
| Save transcription | O(1) | ~1-5ms |
| Get transcriptions (50) | O(n) limit | ~5-20ms |
| Search (indexed) | O(log n) | ~10-50ms |
| Save command | O(1) | ~1-5ms |
| Get all commands | O(n) | ~1-10ms |
| Delete | O(1) | ~1-5ms |

*Times are approximate and depend on system performance*

## Concurrency & Thread Safety

```
SQLite Locking:
┌──────────────┐
│ Write Lock   │ Only one writer at a time
│ (Exclusive)  │ Multiple readers blocked
└──────────────┘

┌──────────────┐
│ Read Lock    │ Multiple readers allowed
│ (Shared)     │ Writers blocked
└──────────────┘

Rust Mutex:
┌──────────────┐
│ DbState      │ Wrapped in Mutex
│ { db: Mutex  │ Thread-safe access
│   <Conn> }   │ One thread at a time
└──────────────┘
```

## Backup & Recovery

```
Recovery Priority:
1. SQLite Database File (Primary)
   └─ Located in app data directory
      └─ Manually backupable

2. localStorage (Fallback)
   └─ Browser storage backup
      └─ Used if database unavailable

3. In-Memory State (Session)
   └─ Current app session data
      └─ Lost on app close
```

---

**For implementation details, see:**
- Rust Code: [src-tauri/src/db.rs](./src-tauri/src/db.rs)
- Frontend API: [src/services/databaseService.js](./src/services/databaseService.js)
- Integration: [src/App.jsx](./src/App.jsx)
