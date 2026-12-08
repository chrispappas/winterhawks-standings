// Links to the author, shown at the bottom of "About me" on the home page. Icons are inline SVG (24×24) in
// the link colour, so there's nothing extra to download.
const LINKS = [
  {
    label: 'LinkedIn',
    text: 'chris-pappas',
    href: 'https://www.linkedin.com/in/chris-pappas',
    icon: (
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
    ),
  },
  {
    label: 'Website',
    text: 'chrispappas.dev',
    href: 'https://chrispappas.dev',
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </g>
    ),
  },
  {
    label: 'Email',
    text: 'chris@wpghockey.ca',
    href: 'mailto:chris@wpghockey.ca',
    icon: (
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </g>
    ),
  },
];

export default function SocialLinks() {
  return (
    <ul className="social-links">
      {LINKS.map((link) => (
        <li key={link.label}>
          <a href={link.href} aria-label={`${link.label}: ${link.text}`}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              {link.icon}
            </svg>
            {link.text}
          </a>
        </li>
      ))}
    </ul>
  );
}
