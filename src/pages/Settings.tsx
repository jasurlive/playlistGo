import { useId, type ReactNode } from "react";
import { FiCheck, FiMaximize, FiMinimize, FiShuffle } from "react-icons/fi";
import { useTheme } from "../hooks/LOCAL/useTheme";
import { useFullscreen } from "../hooks/LOCAL/useFullscreen";
import { confirmDialog } from "../lib/confirm";
import { playlistActions } from "../hooks/LOCAL/usePlaylists";
import { THEME_LABELS, isDarkTheme, type Theme } from "../lib/themes";
import { THEME_ICONS } from "../shared/ThemeIcons";
import { useCharacter } from "../hooks/LOCAL/useCharacter";
import { CHARACTERS, CHARACTER_LABELS, characterSvg } from "../lib/characters";
import BackButton from "../shared/BackButton";
import "../css/settings.css";

// global shortcuts (see Menu.tsx + useShortcuts): keep this in sync when you add one
const SHORTCUTS = [
  { keys: ["K", "5"], action: "Play / pause" },
  { keys: ["6", "N"], action: "Next song" },
  { keys: ["4", "P"], action: "Previous song" },
  { keys: ["Shift", "S"], action: "Shuffle on / off" },
  { keys: ["R"], action: "Repeat: all → one → off" },
  { keys: ["S", "/"], action: "Focus search" },
  { keys: ["Space"], action: "Open / minimize the player" },
  { keys: ["F"], action: "Video full screen (laptop)" },
  { keys: ["Esc"], action: "Close the player, or go back" },
  { keys: ["Ctrl", "J"], action: "Next theme" },
  { keys: ["`"], action: "Collapse / expand the sidebar" },
];

const TIPS = [
  "Your music buddy on the Moods tab vibes along while music plays. Pick a different one under Music buddy.",
  "Swipe the library list sideways to switch between playlist tabs.",
  "Mini player: tap or swipe up to open, swipe left / right for next / previous.",
  "Full player: swipe down to close, sideways to skip, up for the play queue.",
  "Hold a song (or tap ⋮) for play next, add to queue, add to playlist…",
  "Swipe a sheet down to close it.",
  "Your theme is saved in this browser.",
];

// section = title with a divider line, then its content
function Section({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section className={`settings-section ${className}`} aria-labelledby={id}>
      <h2 id={id} className="settings-section-title">{title}</h2>
      {children}
    </section>
  );
}

// a tile that renders in its own palette (data-theme scopes the CSS variables)
function ThemeTile({ t, active, onPick }: { t: Theme; active: boolean; onPick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={active} aria-label={THEME_LABELS[t]} className="theme-tile" onClick={onPick}>
      <span className="theme-preview" data-theme={t} aria-hidden="true">
        <span className="theme-preview-side" />
        <span className="theme-preview-body">
          <span className="theme-preview-line is-strong" />
          <span className="theme-preview-line" />
          <span className="theme-preview-chip" />
        </span>
      </span>
      <span className="theme-tile-label">
        {THEME_ICONS[t]}
        {THEME_LABELS[t]}
        {active && <FiCheck className="theme-tile-check" />}
      </span>
    </button>
  );
}

export default function Settings() {
  const { theme, setTheme, themes } = useTheme();
  const { supported, isFullscreen, toggleFullscreen } = useFullscreen();
  const { character, choice, setChoice } = useCharacter();

  const groups = [
    { label: "Light", list: themes.filter((t) => !isDarkTheme(t)) },
    { label: "Dark", list: themes.filter(isDarkTheme) },
  ];

  const resetPlaylists = async () => {
    const ok = await confirmDialog({
      title: "Reset playlists?",
      message: "All playlists go back to the defaults. This can't be undone.",
      confirmLabel: "Reset",
      danger: true,
    });
    if (ok) playlistActions.reset();
  };

  return (
    <div className="page-pad settings">
      <header className="page-head settings-head">
        <BackButton />
        <h1 className="page-h1">Settings</h1>
      </header>

      <Section title="Display">
        {supported ? (
          <button
            type="button"
            role="switch"
            aria-checked={isFullscreen}
            className="settings-card settings-switch"
            onClick={toggleFullscreen}
          >
            <span className="settings-switch-icon">{isFullscreen ? <FiMinimize /> : <FiMaximize />}</span>
            <span className="settings-switch-text">
              Full screen
              <small>Hide the browser bars and use the whole screen</small>
            </span>
            <span className="settings-knob" />
          </button>
        ) : (
          <p className="settings-card page-text">Full screen isn't supported in this browser.</p>
        )}
      </Section>

      <Section title="Theme">
        <div role="radiogroup" aria-label="Theme" className="settings-card theme-groups">
          {groups.map((g) => (
            <div key={g.label}>
              <span className="settings-label">{g.label}</span>
              <div className="theme-grid">
                {g.list.map((t) => (
                  <ThemeTile key={t} t={t} active={t === theme} onPick={() => setTheme(t)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Music buddy">
        {/* the picked buddy dances (is-playing) so you can see it move */}
        <div role="radiogroup" aria-label="Music buddy" className="settings-card buddy-picker">
          {/* shuffle: a different random buddy on each visit (the default) */}
          <button
            type="button"
            role="radio"
            aria-checked={choice === "shuffle"}
            className="buddy-option"
            onClick={() => setChoice("shuffle")}
            title={choice === "shuffle" ? `This visit: ${CHARACTER_LABELS[character]}` : "A random buddy on each visit"}
          >
            <span className="buddy-option-face buddy-option-shuffle" aria-hidden="true">
              <FiShuffle />
            </span>
            Shuffle
          </button>
          {CHARACTERS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={c === choice}
              className={`buddy-option ${c === choice ? "is-playing" : ""}`}
              onClick={() => setChoice(c)}
            >
              <span className="buddy-option-face" aria-hidden="true" dangerouslySetInnerHTML={{ __html: characterSvg(c, `set-${c}`) }} />
              {CHARACTER_LABELS[c]}
            </button>
          ))}
        </div>
        <p className="settings-note">Lives on the Moods tab in the menu and vibes along while music plays.</p>
      </Section>

      <Section title="Keyboard shortcuts" className="settings-shortcuts">
        <ul className="settings-card settings-rows">
          {SHORTCUTS.map((s) => (
            <li key={s.action}>
              <span>{s.action}</span>
              <span className="shortcut-keys">
                {s.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
        <p className="settings-note">On Mac, use ⌘ instead of Ctrl. Shortcuts are ignored while typing in a field.</p>
      </Section>

      <Section title="Tips">
        <ol className="settings-card settings-rows tip-list">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ol>
      </Section>

      <Section title="Playlists">
        <div className="settings-card settings-action">
          <span>Playlists and songs saved from YouTube live in this browser only.</span>
          <button type="button" className="page-button page-button-danger" onClick={resetPlaylists}>
            Reset
          </button>
        </div>
      </Section>

      <footer className="settings-footer">
        © {new Date().getFullYear()} playlistGo by{" "}
        <a href="https://jasurlive.uz" target="_blank" rel="noopener noreferrer">jasurlive.uz</a>
        {" · "}Feedback:{" "}
        <a href="https://t.me/jasurlive_bot" target="_blank" rel="noopener noreferrer">@jasurlive_bot</a>
      </footer>
    </div>
  );
}
