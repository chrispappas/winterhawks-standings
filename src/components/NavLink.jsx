/**
 * A link to another page of this site (`to`, e.g. "/" or "/u11-a1") that switches pages in place. Opened in a
 * new tab or window (Ctrl/Cmd/Shift-click, middle click) it's a normal link. Other props (e.g. tabIndex) go on the <a>.
 */
export default function NavLink({ to, navigate, className, current = false, children, ...rest }) {
  function onClick(e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    navigate(to);
    window.scrollTo({ top: 0 });
  }
  return (
    <a {...rest} className={className} href={to} onClick={onClick} aria-current={current ? 'page' : undefined}>
      {children}
    </a>
  );
}
