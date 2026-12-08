import { useEffect, useState } from 'react';

const COPIED_MS = 2000;

/**
 * Shares the page's address. Uses the phone's own share sheet (WhatsApp, Messages, Copy and so on) through
 * the browser's Web Share API; where that doesn't exist (Firefox on a computer, Chrome on Linux) it copies
 * the link instead and says "Copied" for a moment. No third-party code. The page title names the team.
 */
export default function ShareButton() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied]);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url }); // "Winterhawks White · …"
      } catch {
        // Closing the share sheet counts as an error; nothing to do.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      try {
        window.prompt('Copy this link:', url);
      } catch {
        // Some in-app browsers block prompts too; nothing more to try.
      }
    }
  }

  return (
    <button
      type="button"
      className="card-action"
      aria-label="Share this team"
      title="Send a link to this team"
      onClick={share}
    >
      <svg
        className="share-icon"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2" />
      </svg>
      {/* Both labels are always laid out (one invisible), so the button keeps the wider one's width. */}
      <span className="card-action-label" aria-live="polite">
        <span className={copied ? 'label-off' : undefined}>Share</span>
        <span className={copied ? undefined : 'label-off'}>Copied</span>
      </span>
    </button>
  );
}
