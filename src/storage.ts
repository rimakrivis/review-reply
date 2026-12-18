import { normalizeProfile } from "./profiles";
import type { Profile, Settings } from "./types";

const KEY = "settings";

export const DEFAULT_MODEL = "gpt-6-luna";

export const MODEL_OPTIONS: { id: string; note: string }[] = [
  { id: "gpt-6-luna", note: "cheapest, good default" },
  { id: "gpt-5.4-mini", note: "about 8x the price" },
  { id: "gpt-6.1-terra", note: "strongest here, about 10x the price" },
];

/**
 * Models this extension used to offer that OpenAI has switched off, or will on 2027-01-14
 * (developers.openai.com/api/docs/deprecations). A saved choice moves to the default by itself.
 */
const RETIRED_MODELS = new Set(["gpt-4o-mini", "gpt-4.1-nano", "gpt-4.1-mini", "gpt-5-nano", "gpt-5-mini"]);

export function defaultSettings(): Settings {
  return { apiKey: "", model: DEFAULT_MODEL, activeProfileId: "", profiles: [], showLauncher: true };
}

/** Settings as saved, with defaults for anything an older version didn't save. */
export function withDefaults(saved: Partial<Settings> | undefined): Settings {
  const s = { ...defaultSettings(), ...saved };
  if (RETIRED_MODELS.has(s.model)) s.model = DEFAULT_MODEL;
  return { ...s, profiles: s.profiles.map(normalizeProfile) };
}

export async function loadSettings(): Promise<Settings> {
  const got = await chrome.storage.local.get(KEY);
  return withDefaults(got[KEY] as Partial<Settings> | undefined);
}

export async function saveSettings(s: Settings): Promise<void> {
  await chrome.storage.local.set({ [KEY]: s });
}

export function activeProfile(s: Settings, id?: string): Profile | undefined {
  return (
    s.profiles.find((p) => p.id === (id || s.activeProfileId)) ?? s.profiles[0]
  );
}

export function onSettingsChanged(cb: (s: Settings) => void): void {
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[KEY]) {
      cb(withDefaults(changes[KEY].newValue as Partial<Settings> | undefined));
    }
  });
}

/** chrome.storage.local key for where the owner dragged the ✨ button. */
export const LAUNCHER_POS_KEY = "launcherPos";

/** chrome.storage.session key for the side panel tab the owner last opened. */
export const PANEL_TAB_KEY = "panelTab";

/** chrome.storage.local key set once the owner dismisses the "panel on the left" tip. */
export const LEFT_TIP_KEY = "leftTipDismissed";

/** Address of the side panel UI opened as a normal, wide browser tab. */
export function fullViewUrl(): string {
  return chrome.runtime.getURL("sidepanel.html?view=full");
}
