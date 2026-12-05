import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Maximize2,
  Minimize2,
  Minus,
  Plus,
  Scan,
  ShieldAlert,
  Users,
  Mail,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { Badge, Empty, PageHead, RecordLink } from '../ui/primitives';
import { AppSelect } from '../ui/Select';
import { zoomGraphAt } from '../ui/graphNavigation';
import {
  buildGraph,
  graphColumns,
  layoutGraph,
  fitGraph,
  centerGraphNode,
  type GraphNode,
} from '../ui/graphModel';
import './graph.css';

// Leave the lane labels and floating navigation controls outside the fitted map.
const graphInsets = { top: 58, right: 20, bottom: 80, left: 20 };

export function GraphPage() {
  const w = useWorklore();
  const [isolated, setIsolated] = useState(false);
  const graphRoot = useRef<HTMLElement>(null);
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [mode, setMode] = useState('all');
  const [search, setSearch] = useState('');
  const [maximized, setMaximized] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [inspector, setInspector] = useState(false);
  const [transform, setTransform] = useState({ x: 24, y: 20, scale: 1 });
  const [size, setSize] = useState({ width: 800, height: 500 });
  const viewport = useRef<HTMLDivElement>(null);
  const maximizeButton = useRef<HTMLButtonElement>(null);
  const showFullButton = useRef<HTMLButtonElement>(null);
  const inspectorButton = useRef<HTMLButtonElement>(null);
  const drag = useRef<{
    pointerId: number;
    x: number;
    y: number;
    left: number;
    top: number;
  } | null>(null);
  const [panning, setPanning] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const autoFit = useRef(true);
  const arrow = useId().replaceAll(':', '');
  const graph = useMemo(
    () => buildGraph(w),
    [w.sources, w.proposals, w.tasks, w.employees, w.alerts, w.outbox],
  );
  const filtered = useMemo(() => {
    if (mode === 'all') return graph;
    const primary = new Set(
      graph.nodes
        .filter((n) =>
          mode === 'risks'
            ? n.kind === 'alert'
            : n.kind === 'proposal' &&
              !['Superseded', 'Rejected History', 'Rejected'].includes(n.state),
        )
        .map((n) => n.id),
    );
    const edges = graph.edges.filter((e) => primary.has(e.from) || primary.has(e.to));
    const ids = new Set([...primary, ...edges.flatMap((e) => [e.from, e.to])]);
    return { nodes: graph.nodes.filter((n) => ids.has(n.id)), edges };
  }, [graph, mode]);
  const visible = useMemo(() => {
    if (!isolated || !selected) return filtered;
    const edges = filtered.edges.filter((e) => e.from === selected || e.to === selected);
    const ids = new Set([selected, ...edges.flatMap((e) => [e.from, e.to])]);
    return { nodes: filtered.nodes.filter((n) => ids.has(n.id)), edges };
  }, [filtered, isolated, selected]);
  const layout = useMemo(() => layoutGraph(visible), [visible]);
  const edgeFocus = layout.edges.find((e) => e.id === selectedEdge);
  const focus = layout.nodes.find((n) => n.id === selected);
  const connected = layout.edges.filter((e) => e.from === selected || e.to === selected);
  const related = new Set(connected.flatMap((e) => [e.from, e.to]));
  const matches = layout.nodes.filter((n) =>
    `${n.id} ${n.title}`.toLowerCase().includes(search.toLowerCase().trim()),
  );
  useLayoutEffect(() => {
    autoFit.current = !selected;
    if (!selected) {
      // Reset may close the inspector in this same render. Measure the restored
      // canvas now rather than fitting to the previous, narrower observer size.
      const measuredSize = {
        width: viewport.current?.clientWidth || size.width,
        height: viewport.current?.clientHeight || size.height,
      };
      setTransform(fitGraph(layout, measuredSize, graphInsets));
    }
  }, [layout, selected, resetVersion]);
  useEffect(() => {
    if (isolated) showFullButton.current?.focus();
  }, [isolated]);
  useEffect(() => {
    const el = viewport.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      const measuredSize = { width: el.clientWidth, height: el.clientHeight };
      if (!measuredSize.width || !measuredSize.height) return;
      setSize(measuredSize);
      if (autoFit.current) setTransform(fitGraph(layout, measuredSize, graphInsets));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [minimized, layout]);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    // Native non-passive listener prevents page scroll only over the canvas.
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (drag.current) return;
      autoFit.current = false;
      const rect = el.getBoundingClientRect();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1;
      const delta = Math.max(-240, Math.min(240, event.deltaY * unit));
      const minimum = Math.min(0.2, fitGraph(layout, size, graphInsets).scale);
      setTransform((t) =>
        zoomGraphAt(
          t,
          t.scale * Math.exp(-delta * 0.002),
          {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
          },
          minimum,
        ),
      );
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      drag.current = null;
    };
  }, [minimized, layout.width, layout.height, layout.nodes.length > 0, size.width, size.height]);
  useEffect(() => {
    if (!maximized) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handler = (e: KeyboardEvent) => {
      if (
        e.key === 'Tab' &&
        !document.querySelector('[role="dialog"], [data-radix-select-viewport]')
      ) {
        const buttons = Array.from(
          graphRoot.current?.querySelectorAll<HTMLElement>(
            'button:not(:disabled), input, [tabindex="0"]',
          ) ?? [],
        ).filter((el) => !el.closest('[hidden]') && getComputedStyle(el).display !== 'none');
        const first = buttons[0],
          last = buttons.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
      if (
        e.key === 'Escape' &&
        !e.defaultPrevented &&
        !document.querySelector('[role="dialog"], [data-radix-select-viewport]')
      ) {
        setMaximized(false);
        maximizeButton.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', handler);
    };
  }, [maximized]);
  const center = (id: string) => {
    const n = layout.nodes.find((n) => n.id === id);
    if (!n) return;
    autoFit.current = false;
    setSelectedEdge(null);
    setSelected(id);
    setInspector(true);
    setTransform((t) => centerGraphNode(n, size, t.scale));
  };
  const zoom = (scale: number) => {
    autoFit.current = false;
    setTransform((t) =>
      zoomGraphAt(
        t,
        scale,
        { x: size.width / 2, y: size.height / 2 },
        Math.min(0.2, fitGraph(layout, size, graphInsets).scale),
      ),
    );
  };
  const fit = () => {
    autoFit.current = true;
    setTransform(fitGraph(layout, size, graphInsets));
  };
  const resetView = () => {
    autoFit.current = true;
    setMode('all');
    setSearch('');
    setIsolated(false);
    setSelected(null);
    setSelectedEdge(null);
    setInspector(false);
    setResetVersion((n) => n + 1);
  };
  const stopPan = () => {
    drag.current = null;
    setPanning(false);
  };
  useEffect(() => {
    if (focus)
      setTransform((t) => ({
        ...t,
        x: size.width / 2 - (focus.x + focus.width / 2) * t.scale,
        y: size.height / 2 - (focus.y + focus.height / 2) * t.scale,
      }));
  }, [size.width, size.height, focus?.id, focus?.x, focus?.y, isolated]);
  useEffect(() => {
    if (isolated) fit();
  }, [isolated, size.width, size.height]);
  const iconFor = (n: GraphNode) =>
    ({
      source: BookOpen,
      proposal: CheckCheck,
      task: CheckCheck,
      person: Users,
      alert: ShieldAlert,
      outbox: Mail,
      trace: BookOpen,
    })[n.kind];
  return (
    <>
      <div className="graph-page-heading">
        <PageHead title="Knowledge graph" />
      </div>
      <section
        ref={graphRoot}
        className={`graph-workspace ${maximized ? 'graph-maximized' : ''} ${minimized ? 'graph-is-minimized' : ''}`}
        aria-label="Knowledge graph workspace"
      >
        <div className="graph-toolbar">
          <div className="segmented" aria-label="Graph view">
            {[
              ['all', 'All records'],
              ['decisions', 'Decisions'],
              ['risks', 'Risks'],
            ].map(([id, label]) => (
              <button
                key={id}
                aria-pressed={mode === id}
                className={mode === id ? 'selected' : ''}
                onClick={() => {
                  setMode(id);
                  setIsolated(false);
                  setSelected(null);
                  setSelectedEdge(null);
                  setSearch('');
                  setResetVersion((n) => n + 1);
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            className="graph-reset text-link"
            onClick={resetView}
            title="Show and fit every record"
          >
            <RotateCcw size={14} aria-hidden="true" /> Reset view
          </button>
          <button
            ref={showFullButton}
            hidden={!isolated}
            className="text-link"
            onClick={() => {
              setIsolated(false);
              maximizeButton.current?.focus();
            }}
          >
            Show full view
          </button>
          <span className="tiny graph-count">
            {layout.nodes.length} records · {layout.edges.length} connections
          </span>
          <div className="row graph-window-controls">
            <button
              className="icon-button"
              aria-label={minimized ? 'Expand graph' : 'Minimize graph'}
              title={minimized ? 'Expand graph' : 'Minimize graph'}
              onClick={() => {
                setMinimized(!minimized);
                setMaximized(false);
              }}
            >
              {minimized ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
            </button>
            <button
              ref={maximizeButton}
              className="button secondary graph-fullscreen"
              aria-label={maximized ? 'Restore graph size' : 'Maximize graph (Fullscreen)'}
              title={maximized ? 'Restore graph size' : 'Maximize graph'}
              onClick={() => {
                setMaximized(!maximized);
                setMinimized(false);
              }}
            >
              {maximized ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              {maximized ? 'Restore' : 'Fullscreen'}
            </button>
          </div>
        </div>
        {minimized ? (
          <div className="graph-minimized">
            <p>Graph tucked away. Your view and selection are saved.</p>
            <button className="text-link" onClick={() => setMinimized(false)}>
              Return to graph <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <>
            <div className="graph-finder">
              <input
                aria-label="Find graph node"
                placeholder="Find a record in this view…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && matches[0]) center(matches[0].id);
                }}
              />
              <AppSelect
                label="Browse graph records"
                value={focus?.id ?? ''}
                onValueChange={center}
                options={matches.map((n) => ({ value: n.id, label: `${n.id} · ${n.title}` }))}
              />
              <button
                ref={inspectorButton}
                className="icon-button"
                aria-label={inspector ? 'Hide inspector' : 'Show inspector'}
                title={inspector ? 'Hide inspector' : 'Show inspector'}
                onClick={() => setInspector(!inspector)}
              >
                {inspector ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
              </button>
            </div>
            {!layout.nodes.length ? (
              <Empty
                title="No connections yet"
                text="Add evidence or choose another view to explore this project."
              />
            ) : (
              <div className={`graph-body ${inspector ? 'with-inspector' : ''}`}>
                <div className="graph-stage">
                  <div
                    ref={viewport}
                    className={`graph-viewport ${panning ? 'is-panning' : ''}`}
                    role="region"
                    aria-label="Graph canvas"
                    aria-describedby="graph-help"
                    tabIndex={0}
                    onPointerDown={(e) => {
                      if (drag.current || (e.button !== 0 && e.button !== 1)) return;
                      if (
                        e.button === 0 &&
                        (e.target as Element).closest('button, .connection-hit')
                      )
                        return;
                      e.preventDefault();
                      autoFit.current = false;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      drag.current = {
                        pointerId: e.pointerId,
                        x: e.clientX,
                        y: e.clientY,
                        left: transform.x,
                        top: transform.y,
                      };
                      setPanning(true);
                      e.currentTarget.focus({ preventScroll: true });
                    }}
                    onPointerMove={(e) => {
                      const d = drag.current;
                      if (d && d.pointerId === e.pointerId)
                        setTransform((t) => ({
                          ...t,
                          x: d.left + e.clientX - d.x,
                          y: d.top + e.clientY - d.y,
                        }));
                    }}
                    onPointerUp={(e) => {
                      if (drag.current?.pointerId !== e.pointerId) return;
                      if (e.currentTarget.hasPointerCapture(e.pointerId))
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      stopPan();
                    }}
                    onPointerCancel={stopPan}
                    onLostPointerCapture={stopPan}
                    onAuxClick={(e) => {
                      if (e.button === 1) e.preventDefault();
                    }}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      const delta = {
                        ArrowLeft: [64, 0],
                        ArrowRight: [-64, 0],
                        ArrowUp: [0, 64],
                        ArrowDown: [0, -64],
                      }[e.key];
                      if (delta) {
                        e.preventDefault();
                        autoFit.current = false;
                        setTransform((t) => ({ ...t, x: t.x + delta[0], y: t.y + delta[1] }));
                      } else if (e.key === '+' || e.key === '=') {
                        e.preventDefault();
                        zoom(transform.scale + 0.1);
                      } else if (e.key === '-') {
                        e.preventDefault();
                        zoom(transform.scale - 0.1);
                      } else if (e.key === 'Home') {
                        e.preventDefault();
                        fit();
                      }
                    }}
                  >
                    <div className="graph-lane-strip" aria-hidden="true">
                      {graphColumns.map((name, i) => {
                        const node = layout.nodes.find((n) => n.column === i);
                        return node ? (
                          <div
                            className="graph-lane"
                            key={name}
                            title={name}
                            style={{
                              left: transform.x + node.x * transform.scale,
                              width: node.width * transform.scale,
                            }}
                          >
                            {name}
                          </div>
                        ) : null;
                      })}
                    </div>
                    <div
                      className="graph-plane"
                      style={{
                        width: layout.width,
                        height: layout.height,
                        transform: `translate(${transform.x}px,${transform.y}px) scale(${transform.scale})`,
                      }}
                    >
                      <svg
                        className="graph-links"
                        width={layout.width}
                        height={layout.height}
                        aria-hidden="true"
                      >
                        <defs>
                          <marker
                            id={arrow}
                            markerWidth="8"
                            markerHeight="8"
                            refX="7"
                            refY="4"
                            orient="auto"
                            markerUnits="userSpaceOnUse"
                          >
                            <path d="M 0 0 L 8 4 L 0 8 z" fill="context-stroke" />
                          </marker>
                        </defs>
                        {layout.edges.map((e) => (
                          <g key={e.id}>
                            <path
                              className="connection-hit"
                              d={e.path}
                              onClick={() => {
                                setSelectedEdge(e.id);
                                setSelected(e.from);
                                setInspector(true);
                              }}
                            />
                            <path
                              d={e.path}
                              markerEnd={`url(#${arrow})`}
                              className={`connection ${selectedEdge === e.id ? 'edge-selected' : ''} ${e.proposed ? 'proposed' : ''} ${selected ? (e.from === selected || e.to === selected ? 'emphasized' : 'faded') : ''}`}
                            />
                          </g>
                        ))}
                      </svg>
                      {layout.nodes.map((n) => {
                        const Icon = iconFor(n);
                        const dim =
                          (selected && selected !== n.id && !related.has(n.id)) ||
                          (search && !matches.some((m) => m.id === n.id));
                        return (
                          <button
                            key={n.id}
                            className={`map-node node-${n.kind} ${selected === n.id ? 'selected' : ''} ${dim ? 'dimmed' : ''}`}
                            title={n.title}
                            aria-pressed={selected === n.id}
                            style={{ left: n.x, top: n.y, width: n.width, height: n.height }}
                            onClick={() => {
                              setSelectedEdge(null);
                              setSelected(n.id);
                              setInspector(true);
                            }}
                            onFocus={(e) => {
                              if (e.currentTarget.matches(':focus-visible')) center(n.id);
                            }}
                          >
                            <span className="map-node-id">
                              <Icon size={15} aria-hidden="true" />
                              {n.id}
                            </span>
                            <strong>{n.title}</strong>
                            <span className="map-node-state">
                              <Badge>{n.state}</Badge>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="graph-zoom" aria-label="Graph zoom controls">
                    <button
                      className="icon-button"
                      aria-label="Zoom out"
                      onClick={() => zoom(transform.scale - 0.1)}
                    >
                      <Minus size={17} />
                    </button>
                    <button
                      className="graph-percentage"
                      aria-label="Reset graph zoom"
                      title="Return to readable size"
                      onClick={() => zoom(1)}
                    >
                      {Math.round(transform.scale * 100)}%
                    </button>
                    <button
                      className="icon-button"
                      aria-label="Zoom in"
                      onClick={() => zoom(transform.scale + 0.1)}
                    >
                      <Plus size={17} />
                    </button>
                    <span />
                    <button
                      className="icon-button"
                      aria-label="Fit all records"
                      title="Fit all records"
                      onClick={fit}
                    >
                      <Scan size={18} />
                    </button>
                    <button
                      className="icon-button"
                      aria-label="Center selected record"
                      title="Center selected record"
                      disabled={!focus}
                      onClick={() => focus && center(focus.id)}
                    >
                      <Crosshair size={18} />
                    </button>
                  </div>
                  <svg
                    className="graph-minimap"
                    viewBox={`0 0 ${layout.width} ${layout.height}`}
                    aria-label="Graph overview map"
                    role="img"
                    onPointerDown={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const scale = Math.min(
                        rect.width / layout.width,
                        rect.height / layout.height,
                      );
                      const ox = (rect.width - layout.width * scale) / 2,
                        oy = (rect.height - layout.height * scale) / 2;
                      const x = (e.clientX - rect.left - ox) / scale,
                        y = (e.clientY - rect.top - oy) / scale;
                      autoFit.current = false;
                      setTransform((t) => ({
                        ...t,
                        x: size.width / 2 - x * t.scale,
                        y: size.height / 2 - y * t.scale,
                      }));
                    }}
                  >
                    {layout.nodes.map((n) => (
                      <rect
                        key={n.id}
                        x={n.x}
                        y={n.y}
                        width={n.width}
                        height={n.height}
                        className={n.id === selected ? 'selected' : ''}
                      />
                    ))}
                    <rect
                      className="map-window"
                      x={-transform.x / transform.scale}
                      y={-transform.y / transform.scale}
                      width={size.width / transform.scale}
                      height={size.height / transform.scale}
                    />
                  </svg>
                </div>
                {inspector && (
                  <aside className="graph-detail" aria-label="Record relationships">
                    {focus ? (
                      <>
                        <div className="row between">
                          <span className="eyebrow">{focus.kind}</span>
                          <button
                            className="icon-button"
                            aria-label="Close inspector"
                            onClick={() => {
                              setInspector(false);
                              inspectorButton.current?.focus();
                            }}
                          >
                            <PanelRightClose size={17} />
                          </button>
                        </div>
                        {edgeFocus && (
                          <section
                            className="relationship-detail"
                            aria-label="Selected relationship"
                          >
                            <h4>Selected relationship</h4>
                            <p>{edgeFocus.label}</p>
                            <div>
                              {[edgeFocus.from, edgeFocus.to].map((id, i) => {
                                const node = layout.nodes.find((n) => n.id === id)!;
                                return (
                                  <div key={id}>
                                    <small>{i === 0 ? 'From' : 'To'}</small>
                                    <RecordLink kind={node.kind} id={node.id}>
                                      {node.title}
                                    </RecordLink>
                                  </div>
                                );
                              })}
                            </div>
                            <Badge tone={edgeFocus.proposed ? 'warn' : 'neutral'}>
                              {edgeFocus.proposed
                                ? 'Proposed relationship'
                                : 'Recorded relationship'}
                            </Badge>
                          </section>
                        )}
                        <span className="tiny">{focus.id}</span>
                        <h3>{focus.title}</h3>
                        <Badge>{focus.state}</Badge>
                        <RecordLink id={focus.id} kind={focus.kind} className="button secondary">
                          Open record
                        </RecordLink>
                        <button
                          className="text-link"
                          onClick={() => {
                            w.askQuestion(`Explain record ${focus.id}`);
                            w.openSection('ask');
                          }}
                        >
                          Ask about this record <ArrowRight size={14} />
                        </button>
                        <button
                          hidden={isolated}
                          className="text-link graph-isolate"
                          onClick={() => {
                            setSearch('');
                            setIsolated(true);
                          }}
                        >
                          Isolate connections
                        </button>
                        <h4>
                          Connections <span className="muted">{connected.length}</span>
                        </h4>
                        <div className="graph-relations">
                          {connected.map((e) => {
                            const incoming = e.to === selected;
                            const other = layout.nodes.find(
                              (n) => n.id === (incoming ? e.from : e.to),
                            )!;
                            return (
                              <div className="graph-relation" key={e.id}>
                                <button onClick={() => center(other.id)}>
                                  <span>
                                    {incoming ? 'Incoming · ' : ''}
                                    {e.label} <ArrowRight size={13} />
                                  </span>
                                  <small>{other.id}</small>
                                  <strong>{other.title}</strong>
                                </button>
                                <button
                                  className="inspect-relation"
                                  aria-label={`Inspect relationship ${e.from} to ${e.to}: ${e.label}`}
                                  onClick={() => setSelectedEdge(e.id)}
                                >
                                  Inspect relationship <ArrowRight size={12} />
                                </button>
                              </div>
                            );
                          })}
                          {!connected.length && (
                            <p className="muted">No visible connections yet.</p>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="graph-inspector-empty">
                        <h3>One connected story</h3>
                        <p>Select a record to see where it came from and what happened next.</p>
                        <p>
                          Arrows show direction. Dashed connections are proposed changes or unsent
                          follow-ups.
                        </p>
                        <button
                          className="text-link"
                          onClick={() =>
                            center(
                              layout.nodes.find((n) => n.id === 'PROP-201')?.id ??
                                layout.nodes[0].id,
                            )
                          }
                        >
                          Explore a decision <ArrowRight size={15} />
                        </button>
                      </div>
                    )}
                  </aside>
                )}
              </div>
            )}
            <div className="graph-help" id="graph-help">
              <span>Drag background to pan · Scroll to zoom · Middle-drag anywhere</span>
              <span>Click a record to inspect · Arrow keys: pan · + / −: zoom · Home: fit</span>
              <span className="graph-touch-help">
                Drag to pan · Use + / − to zoom · Tap a record to inspect
              </span>
            </div>
          </>
        )}
      </section>
    </>
  );
}
