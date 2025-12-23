#![cfg_attr(all(not(debug_assertions), target_os = "windows"), windows_subsystem = "windows")]

use tauri::Manager;
use std::sync::Mutex;

mod db;
use db::{Database, Transcription, VoiceCommand};

// Database state
pub struct DbState {
    db: Mutex<Database>,
}

// Tauri commands for transcriptions
#[tauri::command]
fn save_transcription(state: tauri::State<DbState>, text: String, duration: i32) -> Result<i32, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.save_transcription(&text, duration).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_transcriptions(state: tauri::State<DbState>, limit: i32, offset: i32) -> Result<Vec<Transcription>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_transcriptions(limit, offset).map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_transcription(state: tauri::State<DbState>, id: i32) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.delete_transcription(id).map_err(|e| e.to_string())
}

#[tauri::command]
fn search_transcriptions(state: tauri::State<DbState>, query: String) -> Result<Vec<Transcription>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.search_transcriptions(&query).map_err(|e| e.to_string())
}

// Tauri commands for voice commands
#[tauri::command]
fn save_voice_command(state: tauri::State<DbState>, command: VoiceCommand) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.save_command(&command).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_voice_commands(state: tauri::State<DbState>) -> Result<Vec<VoiceCommand>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_commands().map_err(|e| e.to_string())
}

#[tauri::command]
fn delete_voice_command(state: tauri::State<DbState>, id: String) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.delete_command(&id).map_err(|e| e.to_string())
}

#[tauri::command]
fn update_voice_command(state: tauri::State<DbState>, id: String, enabled: bool) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.update_command(&id, enabled).map_err(|e| e.to_string())
}

fn main() {
  let db = Database::new().expect("Failed to initialize database");
  
  tauri::Builder::default()
    .manage(DbState {
        db: Mutex::new(db),
    })
    .invoke_handler(tauri::generate_handler![
        save_transcription,
        get_transcriptions,
        delete_transcription,
        search_transcriptions,
        save_voice_command,
        get_voice_commands,
        delete_voice_command,
        update_voice_command,
    ])
    .setup(|app| {
      #[cfg(debug_assertions)]
      {
        // Open devtools in debug mode
        app.get_window("main").map(|window| {
          window.open_devtools();
        });
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
