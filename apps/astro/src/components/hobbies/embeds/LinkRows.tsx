type LinkRow = { href: string; label: string; detail?: string };

export const LinkRows = ({ links }: { links: LinkRow[] }) => (
  <ul className="module-links" role="list">
    {links.map(({ href, label, detail }) => (
      <li key={href}>
        <a href={href} target="_blank" rel="noreferrer">
          <span>{label}</span>
          {detail && <small>{detail}</small>}
        </a>
      </li>
    ))}
  </ul>
);
