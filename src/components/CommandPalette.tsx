import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SearchEntry } from '../searchIndex';
import { DOC_PAGES } from '../nav';
import Icon from './Icon';
import './CommandPalette.css';

const PAGE_ENTRIES: SearchEntry[] = DOC_PAGES.map((page) => ({
  url: page.path,
  page: page.label,
  title: page.label,
  text: page.description,
}));

const search = (entries: SearchEntry[], query: string) => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

  return entries
    .map((entry) => {
      const title = entry.title.toLowerCase();
      const haystack = `${title} ${entry.page} ${entry.text}`.toLowerCase();
      if (!terms.every((term) => haystack.includes(term))) return null;
      const score = terms.filter((term) => title.includes(term)).length;
      return { entry, score };
    })
    .filter((result) => result !== null)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((result) => result.entry);
};

const snippet = (entry: SearchEntry, query: string) => {
  const text = entry.text.replace(/\s+/g, ' ').trim();
  const at = text.toLowerCase().indexOf(query.trim().toLowerCase().split(/\s+/)[0]);
  const start = Math.max(0, at - 30);
  return (start > 0 ? '…' : '') + text.slice(start, start + 90);
};

const CommandPalette = ({ onClose }: { onClose: () => void }) => {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const [index, setIndex] = useState<SearchEntry[]>(PAGE_ENTRIES);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();

  // Layout effect so the dialog closes while still in the DOM, which restores focus.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // Full-text index is only downloaded and built once search is opened.
  useEffect(() => {
    import('../searchIndex')
      .then(({ buildSearchIndex }) => setIndex(buildSearchIndex()))
      .catch((error) => console.error('Search index failed to load:', error));
  }, []);

  const results = useMemo(() => (query.trim() ? search(index, query) : PAGE_ENTRIES), [index, query]);

  useEffect(() => {
    document.getElementById(`palette-option-${selected}`)?.scrollIntoView({ block: 'nearest' });
  }, [selected]);

  const open = (entry: SearchEntry) => {
    onClose();
    navigate(entry.url);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      if (results.length) setSelected((selected + step + results.length) % results.length);
    } else if (event.key === 'Enter' && results[selected]) {
      event.preventDefault();
      open(results[selected]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Search documentation"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === dialogRef.current && onClose()}
    >
      <div className="palette__panel">
        <div className="palette__search">
          <Icon name="search" />
          <input
            autoFocus
            value={query}
            placeholder="Search docs, APIs, troubleshooting…"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-results"
            aria-activedescendant={results.length ? `palette-option-${selected}` : undefined}
            onChange={(event) => {
              setQuery(event.target.value);
              setSelected(0);
            }}
            onKeyDown={onKeyDown}
          />
          <button type="button" className="palette__esc" onClick={onClose}>
            Esc
          </button>
        </div>

        <ul id="palette-results" role="listbox" className="palette__results">
          {results.map((entry, position) => (
            <li
              key={entry.url}
              id={`palette-option-${position}`}
              role="option"
              aria-selected={position === selected}
              className="palette__option"
              onMouseMove={() => setSelected(position)}
              onClick={() => open(entry)}
            >
              <span className="palette__title">{entry.title}</span>
              <span className="palette__page">{entry.page}</span>
              <span className="palette__snippet">{snippet(entry, query)}</span>
            </li>
          ))}
        </ul>

        {!results.length && <p className="palette__empty">No results for “{query}”.</p>}

        <div className="palette__hint">↑ ↓ to move · Enter to open · Esc to close</div>
      </div>
    </dialog>
  );
};

export default CommandPalette;
