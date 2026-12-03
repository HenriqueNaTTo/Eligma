use base64::{engine::general_purpose::STANDARD, Engine as _};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::Manager;

const MAX_TEXT_FILE: u64 = 64 * 1024 * 1024;
const MAX_ASSET: u64 = 16 * 1024 * 1024;
const MAX_RECENT: usize = 8;
const MAX_BACKUPS: usize = 12;

#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
struct RecentFile {
    path: String,
    name: String,
    opened_at: u64,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct BackupFile {
    label: String,
    created_at: u64,
    document: serde_json::Value,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct BackupRow {
    id: String,
    label: String,
    created_at: u64,
    size: u64,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct ImportedAsset {
    name: String,
    mime: String,
    size: u64,
    data_base64: String,
}

fn now_ms() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|value| value.as_millis() as u64)
        .unwrap_or(0)
}

fn app_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|error| format!("pasta de dados indisponível: {error}"))?;
    fs::create_dir_all(&dir).map_err(|error| format!("não foi possível criar a pasta de dados: {error}"))?;
    Ok(dir)
}

fn backups_dir(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app_dir(app)?.join("backups");
    fs::create_dir_all(&dir).map_err(|error| format!("não foi possível criar a pasta de backups: {error}"))?;
    Ok(dir)
}

fn allowed_project_extension(path: &Path) -> bool {
    matches!(
        path.extension().and_then(|value| value.to_str()).map(|value| value.to_ascii_lowercase()).as_deref(),
        Some("eligma") | Some("json")
    )
}

fn write_atomic(path: &Path, bytes: &[u8]) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|error| format!("não foi possível criar a pasta: {error}"))?;
    }
    let temp = path.with_extension(format!(
        "{}.tmp",
        path.extension().and_then(|value| value.to_str()).unwrap_or("tmp")
    ));
    fs::write(&temp, bytes).map_err(|error| format!("não foi possível gravar o arquivo: {error}"))?;
    if path.exists() {
        let _ = fs::remove_file(path);
    }
    fs::rename(&temp, path).map_err(|error| format!("não foi possível concluir a gravação: {error}"))
}

fn image_mime(extension: &str) -> Option<&'static str> {
    match extension {
        "png" => Some("image/png"),
        "jpg" | "jpeg" => Some("image/jpeg"),
        "webp" => Some("image/webp"),
        "gif" => Some("image/gif"),
        "svg" => Some("image/svg+xml"),
        _ => None,
    }
}

#[tauri::command]
fn project_read(path: String) -> Result<String, String> {
    let file = PathBuf::from(&path);
    if !allowed_project_extension(&file) {
        return Err("extensão de projeto não permitida".to_string());
    }
    let metadata = fs::metadata(&file).map_err(|error| format!("não foi possível abrir o projeto: {error}"))?;
    if metadata.len() > MAX_TEXT_FILE {
        return Err("o projeto é grande demais para ser aberto".to_string());
    }
    fs::read_to_string(&file).map_err(|error| format!("não foi possível ler o projeto: {error}"))
}

#[tauri::command]
fn project_write(path: String, data: String) -> Result<(), String> {
    let file = PathBuf::from(&path);
    if !allowed_project_extension(&file) {
        return Err("extensão de projeto não permitida".to_string());
    }
    if data.len() as u64 > MAX_TEXT_FILE {
        return Err("o projeto é grande demais para ser salvo".to_string());
    }
    write_atomic(&file, data.as_bytes())
}

#[tauri::command]
fn file_write(path: String, data: String) -> Result<(), String> {
    if data.len() as u64 > MAX_TEXT_FILE {
        return Err("arquivo grande demais".to_string());
    }
    write_atomic(Path::new(&path), data.as_bytes())
}

#[tauri::command]
fn file_write_binary(path: String, data_base64: String) -> Result<(), String> {
    let bytes = STANDARD
        .decode(data_base64.as_bytes())
        .map_err(|error| format!("conteúdo binário inválido: {error}"))?;
    if bytes.len() as u64 > MAX_TEXT_FILE {
        return Err("arquivo grande demais".to_string());
    }
    write_atomic(Path::new(&path), &bytes)
}

#[tauri::command]
fn asset_import(path: String) -> Result<ImportedAsset, String> {
    let file = PathBuf::from(&path);
    let extension = file
        .extension()
        .and_then(|value| value.to_str())
        .unwrap_or("")
        .to_ascii_lowercase();
    let mime = image_mime(&extension).ok_or_else(|| "formato de imagem não suportado".to_string())?;
    let metadata = fs::metadata(&file).map_err(|error| format!("não foi possível abrir a imagem: {error}"))?;
    if metadata.len() > MAX_ASSET {
        return Err("a imagem é grande demais (limite de 16 MB)".to_string());
    }
    let bytes = fs::read(&file).map_err(|error| format!("não foi possível ler a imagem: {error}"))?;
    let name = file
        .file_name()
        .and_then(|value| value.to_str())
        .unwrap_or("imagem")
        .to_string();
    Ok(ImportedAsset {
        name,
        mime: mime.to_string(),
        size: metadata.len(),
        data_base64: STANDARD.encode(bytes),
    })
}

fn read_recent(app: &tauri::AppHandle) -> Result<Vec<RecentFile>, String> {
    let path = app_dir(app)?.join("recent.json");
    if !path.exists() {
        return Ok(vec![]);
    }
    let raw = fs::read_to_string(&path).map_err(|error| format!("não foi possível ler os recentes: {error}"))?;
    Ok(serde_json::from_str(&raw).unwrap_or_default())
}

#[tauri::command]
fn recent_add(app: tauri::AppHandle, path: String, name: String) -> Result<(), String> {
    let mut entries = read_recent(&app)?;
    entries.retain(|entry| entry.path != path);
    entries.insert(
        0,
        RecentFile {
            path: path.clone(),
            name,
            opened_at: now_ms(),
        },
    );
    entries.truncate(MAX_RECENT);
    let raw = serde_json::to_string(&entries).map_err(|error| format!("recentes inválidos: {error}"))?;
    write_atomic(&app_dir(&app)?.join("recent.json"), raw.as_bytes())
}

#[tauri::command]
fn recent_list(app: tauri::AppHandle) -> Result<Vec<RecentFile>, String> {
    read_recent(&app)
}

fn backup_id_valid(id: &str) -> bool {
    !id.is_empty()
        && id.len() <= 64
        && id
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || character == '_' || character == '-')
}

#[tauri::command]
fn backup_create(
    app: tauri::AppHandle,
    label: String,
    data_json: String,
    keep: usize,
) -> Result<BackupRow, String> {
    if data_json.len() as u64 > MAX_TEXT_FILE {
        return Err("documento grande demais para backup".to_string());
    }
    let document: serde_json::Value =
        serde_json::from_str(&data_json).map_err(|error| format!("documento inválido: {error}"))?;
    let created_at = now_ms();
    let id = format!("backup_{created_at}");
    let file = BackupFile {
        label: label.chars().take(120).collect(),
        created_at,
        document,
    };
    let raw = serde_json::to_string(&file).map_err(|error| format!("backup inválido: {error}"))?;
    let dir = backups_dir(&app)?;
    let path = dir.join(format!("{id}.json"));
    write_atomic(&path, raw.as_bytes())?;

    let limit = keep.clamp(1, MAX_BACKUPS);
    if let Ok(entries) = fs::read_dir(&dir) {
        let mut files: Vec<(u64, PathBuf)> = entries
            .flatten()
            .filter_map(|entry| {
                let path = entry.path();
                let modified = entry
                    .metadata()
                    .ok()
                    .and_then(|metadata| metadata.modified().ok())
                    .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
                    .map(|duration| duration.as_millis() as u64)
                    .unwrap_or(0);
                if path.extension().and_then(|value| value.to_str()) == Some("json") {
                    Some((modified, path))
                } else {
                    None
                }
            })
            .collect();
        files.sort_by(|a, b| b.0.cmp(&a.0));
        for (_, path) in files.into_iter().skip(limit) {
            let _ = fs::remove_file(path);
        }
    }

    let size = fs::metadata(&path).map(|metadata| metadata.len()).unwrap_or(0);
    Ok(BackupRow {
        id,
        label: file.label,
        created_at,
        size,
    })
}

#[tauri::command]
fn backup_list(app: tauri::AppHandle) -> Result<Vec<BackupRow>, String> {
    let dir = backups_dir(&app)?;
    let mut rows: Vec<BackupRow> = vec![];
    let entries = match fs::read_dir(&dir) {
        Ok(entries) => entries,
        Err(_) => return Ok(rows),
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|value| value.to_str()) != Some("json") {
            continue;
        }
        let Some(id) = path.file_stem().and_then(|value| value.to_str()) else {
            continue;
        };
        let Ok(raw) = fs::read_to_string(&path) else {
            continue;
        };
        let Ok(file) = serde_json::from_str::<BackupFile>(&raw) else {
            continue;
        };
        rows.push(BackupRow {
            id: id.to_string(),
            label: file.label,
            created_at: file.created_at,
            size: fs::metadata(&path).map(|metadata| metadata.len()).unwrap_or(0),
        });
    }
    rows.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    Ok(rows)
}

#[tauri::command]
fn backup_read(app: tauri::AppHandle, id: String) -> Result<String, String> {
    if !backup_id_valid(&id) {
        return Err("backup inválido".to_string());
    }
    let path = backups_dir(&app)?.join(format!("{id}.json"));
    let raw = fs::read_to_string(&path).map_err(|error| format!("não foi possível ler o backup: {error}"))?;
    let file: BackupFile =
        serde_json::from_str(&raw).map_err(|error| format!("backup corrompido: {error}"))?;
    serde_json::to_string(&file.document).map_err(|error| format!("backup inválido: {error}"))
}

#[tauri::command]
fn backup_delete(app: tauri::AppHandle, id: String) -> Result<(), String> {
    if !backup_id_valid(&id) {
        return Err("backup inválido".to_string());
    }
    let path = backups_dir(&app)?.join(format!("{id}.json"));
    if path.exists() {
        fs::remove_file(&path).map_err(|error| format!("não foi possível excluir o backup: {error}"))?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            project_read,
            project_write,
            file_write,
            file_write_binary,
            asset_import,
            recent_add,
            recent_list,
            backup_create,
            backup_list,
            backup_read,
            backup_delete
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Eligma");
}
