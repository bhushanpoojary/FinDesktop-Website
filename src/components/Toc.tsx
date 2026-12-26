import { useEffect, useState } from 'react';

const Toc = ({ headings }: { headings: HTMLElement[] }) => {
  const [activeId, setActiveId] = useState('');

  useEffect(() => {
    const update = () => {
      const passed = headings.filter((heading) => heading.getBoundingClientRect().top < 140);
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const current = atEnd ? headings[headings.length - 1] : passed[passed.length - 1] ?? headings[0];
      setActiveId(current?.id ?? '');
    };

    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, [headings]);

  return (
    <nav className="toc" aria-label="On this page">
      <div className="toc__title">On this page</div>
      {headings.map((heading) => (
        <a
          key={heading.id}
          href={`#${heading.id}`}
          className={`toc__link toc__link--${heading.tagName.toLowerCase()} ${
            heading.id === activeId ? 'toc__link--active' : ''
          }`}
        >
          {heading.textContent}
        </a>
      ))}
    </nav>
  );
};

export default Toc;
