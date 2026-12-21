import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, LayoutGrid } from 'lucide-react';
import { PROFILE, type Project } from '../data/portfolio';

interface HorizontalGalleryProps {
  projects: Project[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onSelectProject: (project: Project) => void;
  onSwitchToIndex: () => void;
  onCursorLabel: (label: string | null) => void;
}

export function HorizontalGallery({
  projects,
  activeIndex,
  onActiveIndexChange,
  onSelectProject,
  onSwitchToIndex,
  onCursorLabel
}: HorizontalGalleryProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const selectorRef = useRef<HTMLDivElement>(null);
  const wheel = useRef({ last: 0, total: 0, switched: 0 });
  const drag = useRef<{ x: number; y: number; time: number } | null>(null);
  const dragged = useRef(false);
  const activeProject = projects[activeIndex] ?? projects[0];

  const wrapIndex = useCallback(
    (index: number) => (index + projects.length) % projects.length,
    [projects.length]
  );

  const goToIndex = useCallback(
    (next: number) => {
      onActiveIndexChange(wrapIndex(next));
    },
    [wrapIndex, onActiveIndexChange]
  );

  const goPrev = useCallback(() => {
    goToIndex(activeIndex - 1);
  }, [activeIndex, goToIndex]);

  const goNext = useCallback(() => {
    goToIndex(activeIndex + 1);
  }, [activeIndex, goToIndex]);

  // Keep the selected project visible without moving the page vertically.
  useLayoutEffect(() => {
    const strip = selectorRef.current;
    const item = strip?.children[activeIndex] as HTMLElement | undefined;
    if (!strip || !item) return;
    const bounds = strip.getBoundingClientRect();
    const current = item.getBoundingClientRect();
    if (current.left < bounds.left) strip.scrollLeft += current.left - bounds.left;
    if (current.right > bounds.right) strip.scrollLeft += current.right - bounds.right;
  }, [activeIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = wrapIndex(activeIndex + (e.key === 'ArrowRight' ? 1 : -1));
        if (containerRef.current) containerRef.current.dataset.keyboard = 'true';
        goToIndex(next);
        const strip = selectorRef.current;
        if (strip?.contains(document.activeElement)) {
          (strip.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
        }
      } else if (e.key === 'Enter' && document.activeElement === document.body) {
        onSelectProject(activeProject);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, goToIndex, onSelectProject, activeProject, wrapIndex]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || drag.current) return;
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      // Short screens need the vertical wheel to reach the controls.
      if (!horizontal && el.offsetHeight > window.innerHeight + 1) return;
      if (horizontal && selectorRef.current?.contains(e.target as Node)) return;

      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerWidth : 1;
      const delta = (horizontal ? e.deltaX : e.deltaY) * unit;
      if (!delta) return;
      e.preventDefault();
      const state = wheel.current;
      const now = performance.now();
      if (now - state.last > 120 || state.total * delta < 0) state.total = 0;
      state.last = now;
      if (Math.abs(delta) < 3 || (state.switched && now - state.switched < 240)) return;
      state.total += delta;
      if (Math.abs(state.total) < 40) return;
      delete el.dataset.keyboard;
      goToIndex(activeIndex + Math.sign(state.total));
      state.total = 0;
      state.switched = now;
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [activeIndex, goToIndex]);

  const startDrag = (point: React.Touch | React.PointerEvent, time: number) => {
    dragged.current = false;
    drag.current = { x: point.clientX, y: point.clientY, time };
  };

  const moveDrag = useCallback((point: { clientX: number; clientY: number }) => {
    const start = drag.current;
    const track = trackRef.current;
    if (!start || !track) return;
    const dx = point.clientX - start.x;
    const dy = point.clientY - start.y;
    if (!dragged.current) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        drag.current = null;
        return;
      }
      dragged.current = true;
      track.dataset.dragging = 'true';
      onCursorLabel(null);
    }
    track.style.transform = `translateX(${dx * 0.85}px)`;
  }, [onCursorLabel]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    // Cancel native momentum only after horizontal intent is clear.
    const handleTouchMove = (e: TouchEvent) => {
      if (!drag.current || e.touches.length !== 1) return;
      moveDrag(e.touches[0]);
      if (dragged.current && e.cancelable) e.preventDefault();
    };

    stage.addEventListener('touchmove', handleTouchMove, { passive: false });
    return () => stage.removeEventListener('touchmove', handleTouchMove);
  }, [moveDrag]);

  const cancelDrag = () => {
    drag.current = null;
    const track = trackRef.current;
    if (!track) return;
    delete track.dataset.dragging;
    track.style.transform = '';
  };

  const finishDrag = (point: React.Touch | React.PointerEvent, time: number) => {
    const start = drag.current;
    if (!start) return;
    cancelDrag();
    const dx = point.clientX - start.x;
    const distance = Math.abs(dx);
    if (!dragged.current && distance <= Math.abs(point.clientY - start.y)) return;
    const threshold = Math.min(48, window.innerWidth * 0.09);
    const flick = distance >= 18 && distance / Math.max(1, time - start.time) > 0.35;
    if (distance >= threshold || flick) {
      dragged.current = true;
      goToIndex(activeIndex - Math.sign(dx));
    }
  };

  return (
    <section
      ref={containerRef}
      onPointerDownCapture={(e) => { delete e.currentTarget.dataset.keyboard; }}
      className="gallery relative flex min-h-dvh w-full flex-col justify-between overflow-hidden pt-[88px] pb-4 select-none editorial-grain"
    >
      <div
        aria-hidden="true"
        key={activeProject.id}
        style={{ background: `radial-gradient(62% 52% at 50% 46%, ${activeProject.accentSoft}, transparent 74%)` }}
        className="gallery-glow pointer-events-none absolute inset-0 z-0"
      />

      {/* Top Editorial Intro Strip */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-end justify-between px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#6B6760]">
            Portafolio Seleccionado · {PROFILE.location}
          </p>
          <h1 className="mt-1.5 text-lg sm:text-xl lg:text-2xl font-normal tracking-[-0.02em] text-[#141414]/85">
            Campañas, branding y contenido con{' '}
            <span className="font-serif italic text-[1.22em] text-wine">
              enfoque cultural
            </span>
          </h1>
        </div>

        {/* Mobile quick switch to Index + Desktop counter */}
        <div className="flex items-center gap-3">
          <button
            onClick={onSwitchToIndex}
            className="inline-flex md:hidden items-center gap-1.5 rounded-full border border-[#141414]/15 bg-[#F5F3EE]/90 px-3 py-1.5 text-[11px] font-medium text-[#141414]"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Índice
          </button>

          <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-[#6B6760]">
            <span className="text-[#141414] font-medium">{activeProject.index}</span>
            <span className="h-px w-6 bg-[#141414]/25" />
            <span>{String(projects.length).padStart(2, '0')}</span>
          </div>
        </div>
      </div>

      {/* Project gallery */}
      <div
        ref={stageRef}
        className="gallery-stage relative z-10 flex w-full flex-1 flex-col items-center justify-center py-4"
        onTouchStart={(e) => {
          if (e.touches.length === 1) startDrag(e.touches[0], e.timeStamp);
          else cancelDrag();
        }}
        onTouchEnd={(e) => {
          if (e.touches.length === 0) finishDrag(e.changedTouches[0], e.timeStamp);
        }}
        onTouchCancel={cancelDrag}
        onPointerDown={(e) => {
          // Touch events stay on the initial target even when the card moves under the finger.
          if (e.pointerType !== 'touch' && e.isPrimary && e.button === 0) startDrag(e, e.timeStamp);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch' || !e.isPrimary || !drag.current) return;
          moveDrag(e);
          if (dragged.current && !e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== 'touch' && e.isPrimary) finishDrag(e, e.timeStamp);
        }}
        onPointerCancel={(e) => {
          if (e.pointerType !== 'touch') cancelDrag();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'touch') cancelDrag();
        }}
        onClickCapture={(e) => {
          if (dragged.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div ref={trackRef} className="gallery-track relative flex w-full items-center justify-center">
          {projects.map((project, idx) => {
            // Position each preview on the nearest side, including across the last/first boundary.
            const distance = wrapIndex(idx - activeIndex);
            const offset = distance > projects.length / 2 ? distance - projects.length : distance;
            const isActive = offset === 0;
            const absOffset = Math.abs(offset);

            if (absOffset > 2) return null;

            return (
              <button
                key={project.id}
                type="button"
                tabIndex={-1}
                aria-label={isActive ? `Abrir caso de ${project.title}` : `Ver ${project.title}`}
                aria-current={isActive}
                style={{
                  transform: `translateX(${offset * 76}%) scale(${isActive ? 1 : absOffset === 1 ? 0.84 : 0.72})`,
                  opacity: isActive ? 1 : absOffset === 1 ? 0.38 : 0.1,
                  zIndex: 20 - absOffset
                }}
                onClick={() => isActive ? onSelectProject(project) : goToIndex(idx)}
                onMouseEnter={() => onCursorLabel(isActive ? 'Explorar caso ↗' : `Ver ${project.index}`)}
                onMouseLeave={() => onCursorLabel(null)}
                className="gallery-card group absolute w-[var(--frame-width)] aspect-[16/10] rounded-[20px] sm:rounded-[26px] overflow-hidden border border-[#141414]/12 shadow-[0_26px_68px_-24px_rgba(20,20,20,0.2)] cursor-pointer text-left"
              >
                <img
                  src={project.heroImage}
                  alt=""
                  fetchPriority={isActive ? 'high' : 'low'}
                  draggable={false}
                  className="h-full w-full object-cover"
                />

                {isActive && (
                  <>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414]/85 via-transparent via-50% to-[#141414]/10" />

                    <div className="absolute top-4 left-4 right-4 sm:top-5 sm:left-5 sm:right-5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#F5F3EE]/90 px-3 py-1 text-[11px] font-medium text-[#141414] backdrop-blur-md">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: project.accentColor }}
                        />
                        {project.category}
                      </span>

                      <span className="rounded-full bg-[#141414]/55 px-2.5 py-1 font-mono text-[10px] text-[#F5F3EE] backdrop-blur-md">
                        {project.year}
                      </span>
                    </div>

                    <div
                      className="gallery-caption absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex items-end justify-between gap-4"
                    >
                      <p className="max-w-md text-xs sm:text-[13px] leading-relaxed text-white line-clamp-2">
                        {project.shortSummary}
                      </p>
                      <span className="hidden sm:inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F5F3EE] px-4 py-2 text-xs font-medium text-[#141414] shadow-sm transition-transform duration-150 motion-safe:pointer-fine:group-hover:translate-x-0.5 motion-safe:pointer-fine:group-hover:-translate-y-0.5">
                        Ver caso
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Project Kinetic Title + Controls */}
        <div className="mt-5 mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row items-start lg:items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
          <div className="flex min-h-[110px] flex-col justify-center sm:min-h-[92px]" aria-live="polite" aria-atomic="true">
            <div className="gallery-caption" key={activeProject.id}>
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#6B6760]">
                  {activeProject.index}
                </span>
                <h2 className="text-[clamp(1.5rem,7vw,1.875rem)] sm:text-4xl lg:text-[44px] font-medium tracking-[-0.03em] leading-[1.05] text-[#141414]">
                  {activeProject.title}
                </h2>
              </div>
              <p className="mt-1.5 font-serif italic text-xl leading-snug sm:text-[23px] text-[#4E4A44]">
                {activeProject.subtitle}
              </p>
            </div>
          </div>

          {/* Direct Action + Prev/Next Buttons */}
          <div className="flex w-full lg:w-auto shrink-0 items-center justify-between sm:justify-end gap-3">
            <button
              onClick={() => onSelectProject(activeProject)}
              className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-5 py-2.5 text-xs sm:text-[13px] font-medium text-[#F5F3EE] transition-colors hover:bg-[#2A2A2A] cursor-pointer"
            >
              Abrir proyecto
              <ArrowUpRight className="h-4 w-4" />
            </button>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                onClick={goPrev}
                aria-label="Proyecto anterior"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#141414]/15 bg-[#F5F3EE] text-[#141414] transition-colors hover:border-[#141414]/40 hover:bg-[#ECE9E1] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                onClick={goNext}
                aria-label="Siguiente proyecto"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#141414]/15 bg-[#F5F3EE] text-[#141414] transition-colors hover:border-[#141414]/40 hover:bg-[#ECE9E1] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Filmstrip Scrubber / Direct Project Selector */}
      <footer className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="border-t border-[#141414]/10 pt-3.5 sm:pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div ref={selectorRef} className="flex w-full sm:w-auto items-center gap-2 sm:gap-5 overflow-x-auto pb-1 sm:pb-0">
            {projects.map((project, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={project.id}
                  aria-current={isCurrent}
                  onClick={() => goToIndex(idx)}
                  className={`group relative flex shrink-0 items-center gap-2 py-1 text-left transition-colors cursor-pointer ${
                    isCurrent ? 'text-[#141414]' : 'text-[#6B6760] hover:text-[#141414]'
                  }`}
                >
                  <span className="font-mono text-[10px]">{project.index}</span>
                  <span className="text-xs font-medium tracking-tight">{project.title}</span>
                  {isCurrent && (
                    <motion.span
                      layoutId="scrubber-underline"
                      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                      className="absolute bottom-0 left-0 right-0 h-[1.5px]"
                      style={{ backgroundColor: project.accentColor }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <p className="hidden xl:block shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[#6B6760]">
            Usa scroll, arrastra o flechas ← →
          </p>
        </div>
      </footer>
    </section>
  );
}
