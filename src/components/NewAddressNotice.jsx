/**
 * One-line notice above everything: the site moved to wpghockey.ca. Temporary (added Dec 8, 2026): to remove
 * it, delete this file, its two uses in App.jsx and `.new-address-notice` in app.css. The "New Address"
 * section on the home page stays.
 */
export default function NewAddressNotice() {
  return (
    <div className="new-address-notice">
      {/* A plain link: from a division page it loads the home page, which then scrolls to the section. */}
      <strong>New Address:</strong> wpghockey.ca (<a href="/#new-address">learn more</a>)
    </div>
  );
}
