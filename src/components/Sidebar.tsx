import { NavLink } from 'react-router-dom';
import { DEMO_URL, NAV_GROUPS, REPO_URL } from '../nav';
import Icon from './Icon';
import './Sidebar.css';

const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => (
  <nav className="sidebar" aria-label="Documentation">
    <NavLink to="/" end className="sidebar__link" onClick={onNavigate}>
      Home
    </NavLink>

    {NAV_GROUPS.map((group) => (
      <div key={group.title} className="sidebar__group">
        <div className="sidebar__title">{group.title}</div>
        {group.pages.map((page) => (
          <NavLink key={page.path} to={page.path} className="sidebar__link" onClick={onNavigate}>
            {page.label}
          </NavLink>
        ))}
      </div>
    ))}

    <div className="sidebar__group">
      <div className="sidebar__title">Links</div>
      {[
        { href: DEMO_URL, label: 'Live demo' },
        { href: REPO_URL, label: 'View on GitHub' },
        { href: `${REPO_URL}/issues`, label: 'Report an issue' },
      ].map((link) => (
        <a key={link.href} className="sidebar__link" href={link.href} target="_blank" rel="noopener noreferrer">
          {link.label}
          <Icon name="external" size={13} />
        </a>
      ))}
    </div>
  </nav>
);

export default Sidebar;
