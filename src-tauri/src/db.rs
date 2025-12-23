use rusqlite::{Connection, Result as SqlResult, params};
use chrono::Local;
use std::path::PathBuf;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transcription {
    pub id: i32,
    pub text: String,
    pub created_at: String,
    pub duration: i32,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct VoiceCommand {
    pub id: String,
    pub name: String,
    pub trigger: String, // JSON array as string
    pub action: String,
    pub description: String,
    pub enabled: bool,
    pub is_custom: bool,
    pub created_at: String,
}

pub struct Database {
    conn: Connection,
}

impl Database {
    pub fn new() -> SqlResult<Self> {
        // Get the application data directory
        let app_data_dir = if let Some(data_dir) = dirs::data_dir() {
            data_dir.join("voice-to-text")
        } else {
            PathBuf::from("./data")
        };

        // Create directory if it doesn't exist
        std::fs::create_dir_all(&app_data_dir).ok();

        let db_path = app_data_dir.join("voice_to_text.db");
        let conn = Connection::open(&db_path)?;

        let db = Database { conn };
        db.init_schema()?;
        Ok(db)
    }

    fn init_schema(&self) -> SqlResult<()> {
        // Create transcriptions table
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS transcriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                created_at TEXT NOT NULL,
                duration INTEGER NOT NULL
            )",
            [],
        )?;

        // Create voice_commands table
        self.conn.execute(
            "CREATE TABLE IF NOT EXISTS voice_commands (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                trigger TEXT NOT NULL,
                action TEXT NOT NULL,
                description TEXT,
                enabled INTEGER NOT NULL DEFAULT 1,
                is_custom INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            )",
            [],
        )?;

        // Create indexes for better query performance
        self.conn.execute(
            "CREATE INDEX IF NOT EXISTS idx_transcriptions_created_at ON transcriptions(created_at DESC)",
            [],
        )?;

        Ok(())
    }

    // Transcription methods
    pub fn save_transcription(&self, text: &str, duration: i32) -> SqlResult<i32> {
        let now = Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
        
        self.conn.execute(
            "INSERT INTO transcriptions (text, created_at, duration) VALUES (?1, ?2, ?3)",
            params![text, now, duration],
        )?;

        Ok(self.conn.last_insert_rowid() as i32)
    }

    pub fn get_transcriptions(&self, limit: i32, offset: i32) -> SqlResult<Vec<Transcription>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, text, created_at, duration FROM transcriptions ORDER BY created_at DESC LIMIT ?1 OFFSET ?2"
        )?;

        let transcriptions = stmt.query_map(params![limit, offset], |row| {
            Ok(Transcription {
                id: row.get(0)?,
                text: row.get(1)?,
                created_at: row.get(2)?,
                duration: row.get(3)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

        Ok(transcriptions)
    }

    pub fn delete_transcription(&self, id: i32) -> SqlResult<()> {
        self.conn.execute(
            "DELETE FROM transcriptions WHERE id = ?1",
            params![id],
        )?;
        Ok(())
    }

    pub fn search_transcriptions(&self, query: &str) -> SqlResult<Vec<Transcription>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, text, created_at, duration FROM transcriptions WHERE text LIKE ?1 ORDER BY created_at DESC"
        )?;

        let search_pattern = format!("%{}%", query);
        let transcriptions = stmt.query_map(params![search_pattern], |row| {
            Ok(Transcription {
                id: row.get(0)?,
                text: row.get(1)?,
                created_at: row.get(2)?,
                duration: row.get(3)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

        Ok(transcriptions)
    }

    // Voice Command methods
    pub fn save_command(&self, cmd: &VoiceCommand) -> SqlResult<()> {
        self.conn.execute(
            "INSERT OR REPLACE INTO voice_commands (id, name, trigger, action, description, enabled, is_custom, created_at)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![
                &cmd.id,
                &cmd.name,
                &cmd.trigger,
                &cmd.action,
                &cmd.description,
                cmd.enabled as i32,
                cmd.is_custom as i32,
                &cmd.created_at,
            ],
        )?;
        Ok(())
    }

    pub fn get_commands(&self) -> SqlResult<Vec<VoiceCommand>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, name, trigger, action, description, enabled, is_custom, created_at FROM voice_commands"
        )?;

        let commands = stmt.query_map([], |row| {
            Ok(VoiceCommand {
                id: row.get(0)?,
                name: row.get(1)?,
                trigger: row.get(2)?,
                action: row.get(3)?,
                description: row.get(4)?,
                enabled: row.get::<_, i32>(5)? != 0,
                is_custom: row.get::<_, i32>(6)? != 0,
                created_at: row.get(7)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

        Ok(commands)
    }

    pub fn delete_command(&self, id: &str) -> SqlResult<()> {
        self.conn.execute(
            "DELETE FROM voice_commands WHERE id = ?1",
            params![id],
        )?;
        Ok(())
    }

    pub fn update_command(&self, id: &str, enabled: bool) -> SqlResult<()> {
        self.conn.execute(
            "UPDATE voice_commands SET enabled = ?1 WHERE id = ?2",
            params![enabled as i32, id],
        )?;
        Ok(())
    }
}
