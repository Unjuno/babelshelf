import { useEffect, useRef, useState } from 'react';
import { Bell, ChatCircle, Clock, FolderSimple, GearSix } from '@phosphor-icons/react';
import type { KeyboardEvent, MouseEvent, PointerEvent, RefObject } from 'react';
import type { Page } from './view-location';

const destinations = [
 { id: 'memory' as Page, label: 'Memory', icon: FolderSimple },
 { id: 'schedule' as Page, label: 'Schedule', icon: Clock },
 { id: 'notifications' as Page, label: 'Notifications', icon: Bell },
 { id: 'settings' as Page, label: 'Settings', icon: GearSix },
];

type FanNavigationProps = {
 page: Page;
 unreadCount: number;
 homeRef: RefObject<HTMLButtonElement | null>;
 onNavigate: (page: Page) => void;
 onOpen: () => void;
};

type Gesture = { id: number; x: number; y: number; held: boolean; moved: boolean };
type SuppressedClick = { x: number; y: number; until: number };

export function FanNavigation({ page, unreadCount, homeRef, onNavigate, onOpen }: FanNavigationProps) {
 const [open, setOpen] = useState(false);
 const [target, setTarget] = useState<Page | null>(null);
 const buttons = useRef<Partial<Record<Page, HTMLButtonElement | null>>>({});
 const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
 const suppressedClicks = useRef<SuppressedClick[]>([]);
 const targetRef = useRef<Page | null>(null);
 const gesture = useRef<Gesture | null>(null);

 function clearHold() {
  if (holdTimer.current) { clearTimeout(holdTimer.current); holdTimer.current = null; }
 }
 function releaseGesture() {
  const active = gesture.current;
  gesture.current = null;
  const button = homeRef.current;
  if (active && button?.hasPointerCapture(active.id)) {
   try { button.releasePointerCapture(active.id); } catch { /* The browser may already have released a cancelled pointer. */ }
  }
 }
 function markTarget(next: Page | null) { targetRef.current = next; setTarget(next); }
 function close() { clearHold(); releaseGesture(); setOpen(false); markTarget(null); }
 function show() { if (!open) onOpen(); setOpen(true); markTarget(null); }
 function reset() { clearHold(); releaseGesture(); suppressedClicks.current = []; setOpen(false); markTarget(null); }
 function suppressClick(x: number, y: number) {
  const now = Date.now();
  suppressedClicks.current = [...suppressedClicks.current.filter(item => item.until >= now), { x, y, until: now + 750 }].slice(-16);
 }
 function consumeSuppressedClick(event: MouseEvent<HTMLButtonElement>) {
  const now = Date.now();
  suppressedClicks.current = suppressedClicks.current.filter(item => item.until >= now);
  if (!suppressedClicks.current.length) return false;
  const native = event.nativeEvent as unknown as PointerEvent;
  if (native.pointerType === 'mouse') return false;
  const index = native.pointerType === 'touch' || native.pointerType === 'pen' || event.detail > 0
   ? suppressedClicks.current.findIndex(item => Math.hypot(event.clientX - item.x, event.clientY - item.y) < 32)
   : -1;
  if (index < 0) return false;
  suppressedClicks.current.splice(index, 1);
  return true;
 }
 function beginHold(event: PointerEvent<HTMLButtonElement>) {
  if (!event.isPrimary || event.button !== 0) return;
  if (gesture.current) releaseGesture();
  clearHold(); markTarget(null);
  if (event.pointerType !== 'touch' && event.pointerType !== 'pen') { gesture.current = null; return; }
  const active: Gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, held: false, moved: false };
  gesture.current = active;
  event.currentTarget.setPointerCapture(event.pointerId);
  holdTimer.current = setTimeout(() => {
   if (gesture.current !== active) return;
   active.held = true;
   show();
  }, 80);
 }
 function slideHold(event: PointerEvent<HTMLButtonElement>) {
  const active = gesture.current;
  if (!active || active.id !== event.pointerId) return;
  if (Math.hypot(event.clientX - active.x, event.clientY - active.y) > 12) active.moved = true;
  if (!active.held) { if (active.moved) clearHold(); return; }
  const center = homeRef.current?.getBoundingClientRect();
  if (center && Math.hypot(event.clientX - center.x - center.width / 2, event.clientY - center.y - center.height / 2) < center.width * .6) {
   markTarget(null); return;
  }
  const distances = destinations.map(destination => {
   const rect = buttons.current[destination.id]?.getBoundingClientRect();
   return { id: destination.id, distance: rect ? Math.hypot(event.clientX - rect.x - rect.width / 2, event.clientY - rect.y - rect.height / 2) : Infinity, rect };
  }).sort((left, right) => left.distance - right.distance);
  const previous = distances.find(item => item.id === targetRef.current), nearest = distances[0];
  if (previous?.rect && previous.distance < previous.rect.width * .76 && previous.distance < nearest.distance + 6) return;
  markTarget(nearest.rect && nearest.distance < nearest.rect.width * .72 ? nearest.id : null);
 }
 function finishHold(event: PointerEvent<HTMLButtonElement>) {
  const active = gesture.current;
  if (!active || active.id !== event.pointerId) return;
  slideHold(event);
  clearHold(); suppressClick(event.clientX, event.clientY); releaseGesture();
  if (active.held) {
   const next = targetRef.current;
   if (next) { close(); onNavigate(next); } else markTarget(null);
  } else if (!active.moved) { close(); onNavigate('input'); }
 }
 function cancelHold(event: PointerEvent<HTMLButtonElement>) {
  const active = gesture.current;
  if (!active || active.id !== event.pointerId) return;
  close();
 }
 function onKeyDown(event: KeyboardEvent<HTMLElement>) {
  if (suppressedClicks.current.length) suppressedClicks.current = [];
  if (event.key === 'Escape') {
   event.preventDefault();
   if (gesture.current) suppressClick(gesture.current.x, gesture.current.y);
   close(); homeRef.current?.focus(); return;
  }
  if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault(); show();
  const currentIndex = destinations.findIndex(destination => buttons.current[destination.id] === document.activeElement);
  const index = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (currentIndex + (event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1) + 4) % 4;
  requestAnimationFrame(() => { markTarget(destinations[index].id); buttons.current[destinations[index].id]?.focus(); });
 }

 useEffect(() => () => { clearHold(); releaseGesture(); suppressedClicks.current = []; }, []);
 useEffect(() => {
  const onPageShow = (event: PageTransitionEvent) => { if (event.persisted) reset(); };
  const onVisibilityChange = () => { if (document.visibilityState === 'hidden') reset(); };
  window.addEventListener('blur', reset); window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', onPageShow); document.addEventListener('visibilitychange', onVisibilityChange);
  return () => {
   window.removeEventListener('blur', reset); window.removeEventListener('pagehide', reset);
   window.removeEventListener('pageshow', onPageShow); document.removeEventListener('visibilitychange', onVisibilityChange);
  };
 }, []);

 return <nav aria-label="Main navigation" onKeyDown={onKeyDown} onBlur={event => {
  if (!gesture.current && !event.currentTarget.contains(event.relatedTarget)) close();
 }}>
  {open && <div className="nav-scrim" onPointerDown={() => close()} aria-hidden="true"/>}
  <button ref={homeRef} className={'chat-home' + (page === 'input' ? ' selected' : '') + (open ? ' menu-open' : '')} aria-label="Input" aria-haspopup="menu" aria-expanded={open} aria-controls={open ? 'arc-navigation' : undefined} aria-current={page === 'input' ? 'page' : undefined}
   onPointerDown={beginHold} onPointerMove={slideHold} onPointerUp={finishHold} onPointerCancel={cancelHold} onLostPointerCapture={cancelHold} onContextMenu={event => event.preventDefault()}
   aria-description="Click: open or close navigation. Touch: hold for 80 milliseconds, slide to a destination, then release. Release without a destination to open the menu."
   onClick={event => {
    if (gesture.current && event.detail > 0) return;
    if (consumeSuppressedClick(event)) return;
    if (open) { close(); onNavigate('input'); }
    else { show(); if (event.detail === 0) requestAnimationFrame(() => buttons.current.memory?.focus()); }
   }}>
   <ChatCircle size={32} weight={page === 'input' ? 'fill' : 'regular'}/>
   {unreadCount > 0 && <span className="unread-badge" aria-label="Unread notifications">{unreadCount}</span>}
  </button>
  {open && <>
   {page !== 'input' && <button type="button" className="back-to-chat quiet-button" onClick={() => { close(); onNavigate('input'); }}>Back to chat</button>}
   <div className="glass-nav">
    <svg className="nav-curve" viewBox="0 0 146 146" aria-hidden="true"><path className="curve-edge" d="M101.86 14.98 A75 75 0 0 1 14.98 101.86"/><path className="curve-surface" d="M101.86 14.98 A75 75 0 0 1 14.98 101.86"/></svg>
    <div className="nav-items" id="arc-navigation" role="menu" aria-label="Go to">
     {destinations.map(destination => {
      const Icon = destination.icon;
      return <button ref={element => { buttons.current[destination.id] = element; }} key={destination.id} role="menuitem" aria-label={destination.label} aria-current={page === destination.id ? 'page' : undefined}
       className={(page === destination.id ? 'selected ' : '') + (target === destination.id ? 'gesture-selected' : '')}
       onFocus={() => markTarget(destination.id)} onPointerMove={event => { if (!gesture.current && (event.movementX || event.movementY)) markTarget(destination.id); }}
       onClick={() => { close(); onNavigate(destination.id); }}>
       {destination.id === 'notifications' && unreadCount > 0 && <span className="arc-unread-dot"/>}
       <Icon size={23} weight={page === destination.id || target === destination.id ? 'fill' : 'regular'}/>
      </button>;
     })}
    </div>
   </div>
   {target && <div className="arc-choice" role="status">{destinations.find(destination => destination.id === target)?.label}</div>}
  </>}
 </nav>;
}
