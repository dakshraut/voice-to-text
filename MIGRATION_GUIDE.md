# Migration Guide: localStorage → SQLite Database

## Overview

Your app now uses SQLite for persistent storage instead of just localStorage. This guide helps you understand the transition.

## What Changed?

### Before (localStorage only)
- Transcriptions stored in browser storage only
- Limited history (browser storage quotas)
- No backup for multiple computers
- Lost if you clear browser cache

### After (SQLite + localStorage fallback)
- Transcriptions stored in system database
- Unlimited history (disk space permitting)
- Encrypted local storage
- Survives browser cache clearing
- Backup friendly (single database file)
- Access from command line tools

## Automatic Migration

Good news! **No manual action required**. The app handles everything:

1. **Old localStorage data** still works
2. **New transcriptions** automatically save to database
3. **Fallback system** uses localStorage if database unavailable
4. **Graceful degradation** - app always works

## Data Storage Locations

### Database File
The SQLite database is stored at:

**Windows:**
```
C:\Users\[YourUsername]\AppData\Local\voice-to-text\voice_to_text.db
```

**macOS:**
```
~/Library/Application Support/voice-to-text/voice_to_text.db
```

**Linux:**
```
~/.local/share/voice-to-text/voice_to_text.db
```

### localStorage (Fallback)
Still stored in your browser profile.

## Accessing Your Data

### Through the App (Easiest)
```javascript
import { getTranscriptions } from './services/databaseService';

const result = await getTranscriptions(100, 0);
result.data.forEach(t => {
  console.log(t.text);
  console.log(t.created_at);
  console.log(t.duration);
});
```

### Direct SQLite Access (Advanced)
If you want to browse the database directly:

1. **Install DB Browser for SQLite**
   - Download: [sqlitebrowser.org](https://sqlitebrowser.org/)

2. **Open the database file**
   - Navigate to the database file location (see above)
   - Open with DB Browser
   - Browse tables: `transcriptions` and `voice_commands`

3. **Command line access**
   ```bash
   sqlite3 ~/.local/share/voice-to-text/voice_to_text.db
   sqlite> SELECT * FROM transcriptions LIMIT 10;
   sqlite> SELECT * FROM voice_commands;
   ```

## Backup & Restore

### Backup Your Data

**Manual Backup:**
```bash
# Windows
copy "%APPDATA%\Local\voice-to-text\voice_to_text.db" "C:\backup\"

# macOS/Linux
cp ~/.local/share/voice-to-text/voice_to_text.db ~/backup/
```

**Automated Backup:**
Create a backup script that runs daily:

```bash
#!/bin/bash
# backup-voice-to-text.sh
SOURCE="$HOME/.local/share/voice-to-text/voice_to_text.db"
BACKUP_DIR="$HOME/Dropbox/Backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
cp "$SOURCE" "$BACKUP_DIR/voice_to_text_$TIMESTAMP.db"
```

### Restore from Backup

```bash
# Windows
copy "C:\backup\voice_to_text.db" "%APPDATA%\Local\voice-to-text\"

# macOS/Linux
cp ~/backup/voice_to_text.db ~/.local/share/voice-to-text/
```

## Export to Other Formats

### Export to CSV

```javascript
import { getTranscriptions } from './services/databaseService';

async function exportToCSV() {
  const result = await getTranscriptions(10000, 0);
  
  let csv = 'ID,Text,Created At,Duration (seconds)\n';
  result.data.forEach(t => {
    csv += `${t.id},"${t.text.replace(/"/g, '""')}","${t.created_at}",${t.duration}\n`;
  });
  
  // Save to file
  const element = document.createElement('a');
  element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
  element.setAttribute('download', 'transcriptions.csv');
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

exportToCSV();
```

### Export to JSON

```javascript
import { getTranscriptions } from './services/databaseService';

async function exportToJSON() {
  const result = await getTranscriptions(10000, 0);
  
  const json = JSON.stringify(result.data, null, 2);
  
  // Save to file
  const element = document.createElement('a');
  element.setAttribute('href', 'data:application/json;charset=utf-8,' + encodeURIComponent(json));
  element.setAttribute('download', 'transcriptions.json');
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

exportToJSON();
```

## Troubleshooting Migration

### "Database not working, using localStorage"
**Cause:** Database is temporarily unavailable  
**Solution:** Check file permissions, restart app

### "I lost my old transcriptions"
**Cause:** They might still be in localStorage  
**Solution:** Check browser developer tools → Storage → localStorage

### "Where is my database file?"
**Solution:** See "Data Storage Locations" section above

### "Can I use database on multiple computers?"
**Answer:** Not automatically. Manually sync the database file:
- Dropbox, OneDrive, Google Drive, etc.
- Or export/import using export functions above

## Performance Comparison

| Feature | localStorage | SQLite |
|---------|-------------|--------|
| Storage limit | 5-10 MB | Disk space |
| Search speed | Slow (scans all) | Fast (indexed) |
| Startup load | Slower with much data | Optimized with pagination |
| Crash safe | Yes | Yes |
| Multi-computer | Manual sync | Possible with backup |
| Export | Difficult | Easy (SQL export) |
| Backup | Browser profile | Single file |

## Database Schema Reference

### transcriptions Table
```sql
CREATE TABLE transcriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL,
    duration INTEGER NOT NULL
);

-- Search is indexed on created_at
CREATE INDEX idx_transcriptions_created_at ON transcriptions(created_at DESC);
```

### voice_commands Table
```sql
CREATE TABLE voice_commands (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    trigger TEXT NOT NULL,      -- JSON array
    action TEXT NOT NULL,
    description TEXT,
    enabled INTEGER NOT NULL DEFAULT 1,
    is_custom INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
);
```

## FAQ

**Q: Will my old localStorage data be lost?**  
A: No! It's preserved as a fallback. New data uses the database.

**Q: Can I go back to localStorage?**  
A: Yes, but not recommended. The fallback happens automatically if needed.

**Q: How often should I backup?**  
A: Daily if you use the app frequently, weekly otherwise.

**Q: Is the database encrypted?**  
A: Not by default. For sensitive data, add encryption layer (see DATABASE.md).

**Q: Can multiple instances of the app use the same database?**  
A: Yes, with SQLite locking. Avoid simultaneous writes.

**Q: What if the database file gets corrupted?**  
A: Restore from backup. Or delete the file - app will create a new one.

**Q: Can I edit the database directly?**  
A: Yes, with DB Browser for SQLite. Be careful with direct edits!

## Rollback (If Needed)

If you experience issues and need to rollback:

1. **Stop using the app**
2. **Backup your database**
   ```bash
   cp ~/.local/share/voice-to-text/voice_to_text.db ~/backup/voice_to_text_backup.db
   ```
3. **Delete the database**
   ```bash
   rm ~/.local/share/voice-to-text/voice_to_text.db
   ```
4. **Restart the app** - it will fall back to localStorage

## Further Reading

- [DATABASE.md](./DATABASE.md) - Complete API documentation
- [DATABASE_QUICKSTART.md](./DATABASE_QUICKSTART.md) - Quick start guide
- [DATABASE_EXAMPLES.js](./DATABASE_EXAMPLES.js) - Code examples
- [DATABASE_ARCHITECTURE.md](./DATABASE_ARCHITECTURE.md) - System design

---

**Need help?** Check the troubleshooting section or read DATABASE.md for more details.
