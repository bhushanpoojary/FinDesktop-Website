import type { PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import CodeBlock from '../components/CodeBlock';
import Icon, { type IconName } from '../components/Icon';
import WorkspaceDemo from '../components/WorkspaceDemo';
import { DEMO_URL, REPO_URL } from '../nav';
import { toggleTheme } from '../theme';
import './HomePage.css';

interface Feature {
  icon: IconName;
  title: string;
  description: string;
  to: string;
  wide?: boolean;
}

const FEATURES: Feature[] = [
  {
    icon: 'bolt',
    title: 'Powerful Event Bus',
    description: 'Connect applications instantly with pub/sub messaging and share data across windows in real time.',
    to: '/core-concepts',
    wide: true,
  },
  {
    icon: 'link',
    title: 'Channel Linking',
    description: 'Link apps together to share context and keep your whole workspace in sync.',
    to: '/core-concepts',
  },
  {
    icon: 'globe',
    title: 'FDC3 2.0 Standard',
    description: 'Standards-based interoperability with the wider financial desktop ecosystem.',
    to: '/api-reference',
  },
  {
    icon: 'grid',
    title: 'Workspace Persistence',
    description:
      'Save and restore multi-window, multi-monitor layouts. Ideal for traders managing dozens of windows.',
    to: '/core-concepts',
    wide: true,
  },
  {
    icon: 'dock',
    title: 'Window Docking',
    description: 'Magnetic snapping and alignment with clear visual feedback.',
    to: '/how-tos',
  },
  {
    icon: 'bell',
    title: 'Notification Center',
    description: 'Custom actions, persistence and priority management in one place.',
    to: '/how-tos',
  },
  {
    icon: 'lock',
    title: 'Enterprise Security',
    description: 'SSO, OAuth and SAML through pluggable authentication providers.',
    to: '/configuration',
  },
  {
    icon: 'gauge',
    title: 'High Performance',
    description: 'Handles 1000+ windows efficiently for demanding trading environments.',
    to: '/faq',
  },
  {
    icon: 'palette',
    title: 'Custom Themes',
    description: 'Match your brand with CSS variables. Dark mode and custom palettes included.',
    to: '/configuration',
    wide: true,
  },
];

const COMPARISON = [
  ['Time to production', '6-12 months', '3-6 months', 'Days to weeks'],
  ['Initial cost', 'High (dev time)', 'Very high (licensing)', 'Free'],
  ['Customization', 'Full control', 'Limited', 'Fully extensible'],
  ['FDC3 support', 'Manual implementation', 'Usually included', 'Built-in'],
  ['Vendor lock-in', 'None', 'High', 'None'],
  ['Community support', 'None', 'Vendor only', 'Active community'],
];

const REASONS = [
  {
    title: 'Faster to integrate',
    description:
      'Get up and running in hours, not months. Pre-built components and clear APIs let you focus on business logic.',
  },
  {
    title: 'Configurable, not rigid',
    description: 'Customize everything through simple configuration files. Override what you need, keep the defaults.',
  },
  {
    title: 'Open and extendable',
    description: 'No vendor lock-in. Extend the framework with your own components and contribute back.',
  },
];

const trackPointer = (event: PointerEvent<HTMLElement>) => {
  const bounds = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
  event.currentTarget.style.setProperty('--my', `${event.clientY - bounds.top}px`);
};

const HomePage = () => (
  <div className="home">
    <section className="hero">
      <a className="hero__eyebrow" href={REPO_URL} target="_blank" rel="noopener noreferrer">
        <span>Open source</span> Electron · React · TypeScript <Icon name="arrow" size={14} />
      </a>
      <h1>
        The open desktop for <span className="gradient-text">financial apps</span>
      </h1>
      <p>
        An enterprise-grade framework with workspace management, inter-app communication, FDC3 and a modern UI out of
        the box.
      </p>
      <div className="hero__actions">
        <Link to="/getting-started" className="btn btn--primary">
          Get started <Icon name="arrow" />
        </Link>
        <a href={DEMO_URL} className="btn btn--secondary" target="_blank" rel="noopener noreferrer">
          Launch full demo <Icon name="external" />
        </a>
      </div>
    </section>

    <div className="home__demo">
      <WorkspaceDemo />
      <p className="home__hint">
        <strong>Try it:</strong> pick a symbol, drag a window to an edge to dock it, or click a channel to unlink it.
      </p>
    </div>

    <section className="home__section">
      <h2>Everything a trading desktop needs</h2>
      <p className="home__lead">Ship faster with pre-built components, powerful APIs and battle-tested patterns.</p>
      <div className="bento">
        {FEATURES.map((feature) => (
          <article
            key={feature.title}
            className={`bento__card ${feature.wide ? 'bento__card--wide' : ''}`}
            onPointerMove={trackPointer}
          >
            <span className="bento__icon">
              <Icon name={feature.icon} size={22} />
            </span>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
            <div className="bento__footer">
              <Link to={feature.to} aria-label={`Learn more about ${feature.title}`}>
                Learn more →
              </Link>
              {feature.icon === 'palette' && (
                <button type="button" className="btn btn--secondary" onClick={toggleTheme}>
                  Try it: switch theme
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>

    <section className="home__section">
      <h2>Why choose FinDesktop?</h2>
      <p className="home__lead">
        Building a financial desktop from scratch is slow. Proprietary platforms are expensive and inflexible.
      </p>
      <ol className="reasons">
        {REASONS.map((reason) => (
          <li key={reason.title}>
            <h3>{reason.title}</h3>
            <p>{reason.description}</p>
          </li>
        ))}
      </ol>
      <div className="compare" tabIndex={0} role="region" aria-label="Comparison table">
        <table>
          <thead>
            <tr>
              <th scope="col">Feature</th>
              <th scope="col">Build from scratch</th>
              <th scope="col">Proprietary solution</th>
              <th scope="col">FinDesktop</th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map(([feature, ...values]) => (
              <tr key={feature}>
                <th scope="row">{feature}</th>
                {values.map((value, index) => (
                  <td key={index}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section className="home__section start">
      <div>
        <h2>
          Running in <span className="gradient-text">four commands</span>
        </h2>
        <p>Clone, install and start building your next financial desktop application.</p>
        <Link to="/getting-started" className="btn btn--primary">
          Read the docs <Icon name="arrow" />
        </Link>
      </div>
      <CodeBlock
        language="bash"
        title="terminal"
        code={`git clone ${REPO_URL}.git
cd fin-desktop
npm install
npm run dev`}
      />
    </section>
  </div>
);

export default HomePage;
