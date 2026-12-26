import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import './WorkspaceDemo.css';

const BASE_PRICES = { AAPL: 231.4, MSFT: 438.2, NVDA: 142.7, TSLA: 394.5, JPM: 241.9 };
type Ticker = keyof typeof BASE_PRICES;
const TICKERS = Object.keys(BASE_PRICES) as Ticker[];

const CHANNELS = ['red', 'blue', 'green', 'none'] as const;
type Channel = (typeof CHANNELS)[number];

type WindowId = 'watchlist' | 'chart' | 'ticket' | 'bus';

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DemoWindow extends Rect {
  id: WindowId;
  channel: Channel;
  symbol: Ticker;
  z: number;
}

const TITLES: Record<WindowId, string> = {
  watchlist: 'Watchlist',
  chart: 'Chart',
  ticket: 'Order Ticket',
  bus: 'Event Bus',
};
const IDS = Object.keys(TITLES) as WindowId[];

// Rects are percentages of the desktop, listed in watchlist, chart, ticket, bus order.
const PRESETS: Record<string, [number, number, number, number][]> = {
  Trading: [[0, 0, 28, 100], [28, 0, 46, 63], [74, 0, 26, 63], [28, 63, 72, 37]],
  Grid: [[0, 0, 50, 50], [50, 0, 50, 50], [0, 50, 50, 50], [50, 50, 50, 50]],
  Focus: [[0, 0, 25, 50], [25, 0, 75, 72], [0, 50, 25, 50], [25, 72, 75, 28]],
};

const STORAGE_KEY = 'fd-demo-layout';

const createWindows = (): DemoWindow[] =>
  IDS.map((id, index) => {
    const [x, y, w, h] = PRESETS.Trading[index];
    return { id, x, y, w, h, channel: 'blue', symbol: 'AAPL', z: index };
  });

const createHistory = () =>
  Object.fromEntries(
    TICKERS.map((ticker, t) => [
      ticker,
      Array.from({ length: 48 }, (_, i) => BASE_PRICES[ticker] * (1 + Math.sin(i / 5 + t) * 0.008 + Math.sin(i / 2) * 0.002)),
    ]),
  ) as Record<Ticker, number[]>;

const snapZone = (x: number, y: number): Rect | null => {
  const left = x < 4;
  const right = x > 96;
  const top = y < 5;
  const bottom = y > 95;

  if ((left || right) && (top || bottom)) return { x: left ? 0 : 50, y: top ? 0 : 50, w: 50, h: 50 };
  if (left || right) return { x: left ? 0 : 50, y: 0, w: 50, h: 100 };
  if (top) return { x: 0, y: 0, w: 100, h: 100 };
  return null;
};

const rectStyle = ({ x, y, w, h }: Rect) =>
  ({ '--x': `${x}%`, '--y': `${y}%`, '--w': `${w}%`, '--h': `${h}%` }) as CSSProperties;

const clamp = (value: number, max: number) => Math.min(Math.max(value, 0), max);

const Chart = ({ values }: { values: number[] }) => {
  const min = Math.min(...values);
  const range = Math.max(...values) - min || 1;
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${36 - ((v - min) / range) * 32}`).join(' ');
  const rising = values[values.length - 1] >= values[0];

  return (
    <svg className={`demo-chart ${rising ? 'is-up' : 'is-down'}`} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,40 ${points} 100,40`} />
      <polyline points={points} />
    </svg>
  );
};

const WorkspaceDemo = () => {
  const [windows, setWindows] = useState(createWindows);
  const [history, setHistory] = useState(createHistory);
  const [quantity, setQuantity] = useState('100');
  const [events, setEvents] = useState<{ id: number; topic: string; detail: string; channel: Channel }[]>([
    { id: 0, topic: 'workspace.ready', detail: '4 apps connected', channel: 'none' },
  ]);
  const [toast, setToast] = useState('');
  const [preview, setPreview] = useState<Rect | null>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const eventId = useRef(1);
  const drag = useRef<{ id: WindowId; dx: number; dy: number } | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      setHistory((current) =>
        Object.fromEntries(
          TICKERS.map((ticker) => {
            const values = current[ticker];
            const drift = 1 + (Math.random() - 0.5) * 0.003;
            return [ticker, [...values.slice(1), values[values.length - 1] * drift]];
          }),
        ) as Record<Ticker, number[]>,
      );
    }, 1200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const publish = (topic: string, detail: string, channel: Channel = 'none') => {
    const id = eventId.current++;
    setEvents((current) => [{ id, topic, detail, channel }, ...current].slice(0, 20));
  };

  const update = (id: WindowId, changes: Partial<DemoWindow>) =>
    setWindows((current) => current.map((win) => (win.id === id ? { ...win, ...changes } : win)));

  // Keeps z values within 0..n-1 so windows never climb above the snap preview or toast.
  const focusWindow = (id: WindowId) =>
    setWindows((current) => {
      const previous = current.find((win) => win.id === id)!.z;
      return current.map((win) => {
        if (win.id === id) return { ...win, z: current.length - 1 };
        return win.z > previous ? { ...win, z: win.z - 1 } : win;
      });
    });

  const selectSymbol = (source: DemoWindow, symbol: Ticker) => {
    setWindows((current) =>
      current.map((win) =>
        win.id === source.id || (source.channel !== 'none' && win.channel === source.channel) ? { ...win, symbol } : win,
      ),
    );
    publish('fdc3.instrument', symbol, source.channel);
  };

  const cycleChannel = (source: DemoWindow) => {
    const channel = CHANNELS[(CHANNELS.indexOf(source.channel) + 1) % CHANNELS.length];
    const peer = windows.find((win) => win.id !== source.id && win.channel === channel);
    update(source.id, { channel, symbol: channel !== 'none' && peer ? peer.symbol : source.symbol });
    publish(channel === 'none' ? 'channel.leave' : 'channel.join', TITLES[source.id], channel);
  };

  const toPercent = (event: PointerEvent) => {
    const bounds = desktopRef.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - bounds.left) / bounds.width) * 100,
      y: ((event.clientY - bounds.top) / bounds.height) * 100,
    };
  };

  const startDrag = (event: PointerEvent<HTMLElement>, win: DemoWindow) => {
    // Windows stack on small screens, where dragging would block page scrolling.
    if ((event.target as HTMLElement).closest('button') || !window.matchMedia('(min-width: 761px)').matches) return;
    const point = toPercent(event);
    drag.current = { id: win.id, dx: point.x - win.x, dy: point.y - win.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: PointerEvent, win: DemoWindow) => {
    if (drag.current?.id !== win.id) return;
    const point = toPercent(event);
    update(win.id, {
      x: clamp(point.x - drag.current.dx, 100 - win.w),
      y: clamp(point.y - drag.current.dy, 100 - win.h),
    });
    setPreview(snapZone(point.x, point.y));
  };

  const endDrag = (win: DemoWindow) => {
    if (drag.current?.id !== win.id) return;
    drag.current = null;
    if (preview) {
      update(win.id, preview);
      publish('window.dock', TITLES[win.id]);
      setPreview(null);
    }
  };

  const nudge = (event: KeyboardEvent, win: DemoWindow) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-3, 0],
      ArrowRight: [3, 0],
      ArrowUp: [0, -3],
      ArrowDown: [0, 3],
    };
    const move = moves[event.key];
    if (!move || event.target !== event.currentTarget) return;
    event.preventDefault();
    update(win.id, { x: clamp(win.x + move[0], 100 - win.w), y: clamp(win.y + move[1], 100 - win.h) });
  };

  const applyPreset = (name: string) => {
    setWindows((current) =>
      current.map((win) => {
        const [x, y, w, h] = PRESETS[name][IDS.indexOf(win.id)];
        return { ...win, x, y, w, h };
      }),
    );
    publish('workspace.layout', name);
  };

  const saveLayout = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(windows));
      setToast('Layout saved. Move things around, then press Restore.');
      publish('workspace.save', 'layout stored');
    } catch {
      setToast('Your browser blocked storage, so the layout was not saved.');
    }
  };

  const restoreLayout = () => {
    try {
      const saved: DemoWindow[] | null = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      if (!saved) {
        setToast('Nothing saved yet. Press Save first.');
        return;
      }
      setWindows(saved);
      publish('workspace.restore', 'layout loaded');
    } catch {
      setToast('The saved layout could not be read.');
    }
  };

  const placeOrder = (side: 'Buy' | 'Sell', win: DemoWindow) => {
    const amount = Number(quantity);
    if (!Number.isInteger(amount) || amount <= 0) {
      setToast('Enter a whole quantity above zero.');
      return;
    }
    const price = history[win.symbol].at(-1)!.toFixed(2);
    setToast(`Simulated fill: ${side} ${amount} ${win.symbol} @ ${price}`);
    publish('notification.order', `${side} ${amount} ${win.symbol}`, win.channel);
  };

  const quote = (ticker: Ticker) => {
    const values = history[ticker];
    const price = values[values.length - 1];
    const change = (price / values[0] - 1) * 100;
    return { price: price.toFixed(2), change: `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`, up: change >= 0 };
  };

  const renderBody = (win: DemoWindow): ReactNode => {
    const current = quote(win.symbol);

    switch (win.id) {
      case 'watchlist':
        return (
          <ul className="demo-list">
            {TICKERS.map((ticker) => {
              const row = quote(ticker);
              return (
                <li key={ticker}>
                  <button type="button" aria-pressed={ticker === win.symbol} onClick={() => selectSymbol(win, ticker)}>
                    <strong>{ticker}</strong>
                    <span>{row.price}</span>
                    <span className={row.up ? 'is-up' : 'is-down'}>{row.change}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        );
      case 'chart':
        return (
          <div className="demo-quote">
            <div>
              <strong>{win.symbol}</strong>
              <span>{current.price}</span>
              <span className={current.up ? 'is-up' : 'is-down'}>{current.change}</span>
            </div>
            <Chart values={history[win.symbol]} />
          </div>
        );
      case 'ticket':
        return (
          <div className="demo-ticket">
            <div>
              <strong>{win.symbol}</strong> <span>@ {current.price}</span>
            </div>
            <label>
              Quantity
              <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </label>
            <div className="demo-ticket__actions">
              <button type="button" className="demo-buy" onClick={() => placeOrder('Buy', win)}>
                Buy
              </button>
              <button type="button" className="demo-sell" onClick={() => placeOrder('Sell', win)}>
                Sell
              </button>
            </div>
          </div>
        );
      case 'bus':
        return (
          <ol className="demo-events" aria-label="Recent events">
            {events.map((item) => (
              <li key={item.id}>
                <i className={`demo-dot demo-dot--${item.channel}`} />
                <span>{item.topic}</span>
                <b>{item.detail}</b>
              </li>
            ))}
          </ol>
        );
    }
  };

  return (
    <div className="demo">
      <div className="demo__toolbar">
        <span className="demo__name">
          <i /> Workspace preview · simulated data
        </span>
        <div className="demo__actions" role="group" aria-label="Workspace layout">
          {Object.keys(PRESETS).map((name) => (
            <button key={name} type="button" onClick={() => applyPreset(name)}>
              {name}
            </button>
          ))}
          <span aria-hidden="true" />
          <button type="button" onClick={saveLayout}>
            Save
          </button>
          <button type="button" onClick={restoreLayout}>
            Restore
          </button>
        </div>
      </div>

      <div className="demo__desktop" ref={desktopRef}>
        {preview && <div className="demo__snap" style={rectStyle(preview)} />}
        {windows.map((win) => (
          <section
            key={win.id}
            className={`demo-window demo-window--${win.channel}`}
            style={{ ...rectStyle(win), zIndex: win.z + 1 }}
            aria-label={TITLES[win.id]}
            onPointerDown={() => focusWindow(win.id)}
          >
            <header
              className="demo-window__bar"
              tabIndex={0}
              aria-label={`Move ${TITLES[win.id]} window with arrow keys`}
              onPointerDown={(event) => startDrag(event, win)}
              onPointerMove={(event) => moveDrag(event, win)}
              onPointerUp={() => endDrag(win)}
              onPointerCancel={() => endDrag(win)}
              onKeyDown={(event) => nudge(event, win)}
            >
              <span>{TITLES[win.id]}</span>
              {win.id !== 'bus' && (
                <button
                  type="button"
                  className="demo-window__channel"
                  onClick={() => cycleChannel(win)}
                  aria-label={`${TITLES[win.id]} channel: ${win.channel}. Change channel`}
                >
                  <i className={`demo-dot demo-dot--${win.channel}`} />
                  {win.channel === 'none' ? 'unlinked' : win.channel}
                </button>
              )}
            </header>
            <div className="demo-window__body">{renderBody(win)}</div>
          </section>
        ))}
        <div className="demo__toast" role="status">
          {toast && <span>{toast}</span>}
        </div>
      </div>
    </div>
  );
};

export default WorkspaceDemo;
