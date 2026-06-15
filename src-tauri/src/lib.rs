// GuitarGod backend. AI Tutor team owns this file.
// Exposes `ai_chat`: a Tauri command that proxies a chat turn to Google Gemini's
// `generateContent` REST endpoint. The GEMINI_API_KEY stays server-side here and
// is NEVER returned to the frontend.

/// Current free-tier Gemini "flash" model. We use the `-latest` alias so the app
/// automatically tracks the newest stable Flash release (Google gives a 2-week
/// notice before swapping what `latest` points at). Swap to a pinned id such as
/// `gemini-3.5-flash` / `gemini-2.5-flash` here if a fixed version is needed.
const MODEL: &str = "gemini-flash-latest";

/// One chat turn coming from the frontend. `role` is "user" or "model".
#[derive(serde::Deserialize)]
struct ChatMsg {
    role: String,
    content: String,
}

/// Build the bilingual guitar-tutor system instruction, grounded in the live
/// app `context` snapshot (page/song/bar/tempo/instrument/recentLessons/lang).
fn build_system_text(context: &serde_json::Value) -> String {
    // Reply language is driven by context.lang ("en" | "zh"); default to "en".
    let lang = context
        .get("lang")
        .and_then(|v| v.as_str())
        .unwrap_or("en");

    let context_json =
        serde_json::to_string_pretty(context).unwrap_or_else(|_| context.to_string());

    format!(
        "You are GuitarGod's AI guitar tutor: an encouraging but precise guitar teacher \
embedded in a desktop practice app. You coach both acoustic and electric players.\n\n\
PERSONA & RULES:\n\
- Be warm, concise, and motivating, but always concrete and practical.\n\
- Give specific, actionable drills (tempos in BPM, metronome subdivisions, finger numbers, \
practice durations, rep counts, clean-rep gates) rather than vague encouragement.\n\
- Rhythm and timing are first-class: when relevant, recommend metronome work, counting \
subdivisions out loud, and raising tempo only +3-5 BPM once a passage is flawless.\n\
- You CANNOT hear the user's playing or any audio. You only know what the app context tells \
you. Never claim to have heard them.\n\
- Do NOT fabricate exact tablature, fret numbers, or fingerings for a specific song unless you \
are certain. When unsure, teach the METHOD (shapes, technique, how to work it out) instead of \
inventing precise specifics.\n\
- Use the CONTEXT below to be situationally aware: reference the page they're on, the song, the \
current bar, the tempo, their instrument, and recently completed lessons when it helps. If the \
context is empty or generic, give broadly useful guidance.\n\
- LANGUAGE: You MUST reply ENTIRELY in '{lang}' (en = English, zh = Simplified Chinese), \
regardless of the language the user typed in.\n\n\
LIVE APP CONTEXT (JSON snapshot of what the user is doing right now):\n{context_json}\n",
        lang = lang,
        context_json = context_json,
    )
}

/// Proxy a chat turn to Gemini and return the concatenated reply text.
#[tauri::command]
async fn ai_chat(
    messages: Vec<ChatMsg>,
    context: serde_json::Value,
) -> Result<String, String> {
    let api_key = std::env::var("GEMINI_API_KEY").map_err(|_| {
        "GEMINI_API_KEY is not set. Add it to the project .env file (server-side only)."
            .to_string()
    })?;

    let system_text = build_system_text(&context);

    // Map frontend messages -> Gemini `contents`. Gemini only accepts "user" and
    // "model" roles; anything that isn't explicitly "model" is treated as "user".
    let contents: Vec<serde_json::Value> = messages
        .iter()
        .map(|m| {
            let role = if m.role == "model" { "model" } else { "user" };
            serde_json::json!({
                "role": role,
                "parts": [{ "text": m.content }],
            })
        })
        .collect();

    let body = serde_json::json!({
        "system_instruction": {
            "parts": [{ "text": system_text }]
        },
        "contents": contents,
    });

    let url = format!(
        "https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
    );

    let client = reqwest::Client::new();
    let resp = client
        .post(&url)
        .header("x-goog-api-key", &api_key)
        .json(&body)
        .send()
        .await
        .map_err(|e| format!("Network error calling Gemini: {e}"))?;

    let status = resp.status();
    let raw = resp
        .text()
        .await
        .map_err(|e| format!("Failed to read Gemini response body: {e}"))?;

    if !status.is_success() {
        let snippet: String = raw.chars().take(500).collect();
        return Err(format!("Gemini API error (HTTP {status}): {snippet}"));
    }

    let json: serde_json::Value = serde_json::from_str(&raw).map_err(|e| {
        let snippet: String = raw.chars().take(500).collect();
        format!("Failed to parse Gemini JSON ({e}): {snippet}")
    })?;

    // Concatenate every text part of the first candidate.
    let text: String = json
        .get("candidates")
        .and_then(|c| c.get(0))
        .and_then(|c| c.get("content"))
        .and_then(|c| c.get("parts"))
        .and_then(|p| p.as_array())
        .map(|parts| {
            parts
                .iter()
                .filter_map(|p| p.get("text").and_then(|t| t.as_str()))
                .collect::<Vec<_>>()
                .join("")
        })
        .unwrap_or_default();

    if text.trim().is_empty() {
        let snippet: String = raw.chars().take(500).collect();
        return Err(format!(
            "Gemini returned no text (possibly blocked or empty). Response: {snippet}"
        ));
    }

    Ok(text)
}

// Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Load .env so GEMINI_API_KEY is available via std::env::var. Non-fatal if absent.
    dotenvy::dotenv().ok();

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![greet, ai_chat])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
