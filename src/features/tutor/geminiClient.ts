// Thin frontend wrapper around the Rust `ai_chat` command. The Gemini API key
// lives only in Rust — this never sees it.
import { invoke } from "@tauri-apps/api/core";

export interface ChatMessage {
  role: string; // "user" | "model"
  content: string;
}

/**
 * Send the conversation history + a context snapshot to the backend, which
 * forwards it to Gemini and returns the assistant's reply text.
 */
export async function chat(
  messages: ChatMessage[],
  context: unknown,
): Promise<string> {
  return invoke<string>("ai_chat", { messages, context });
}
