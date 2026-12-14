'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { PortalCanvas } from '../portal-canvas';
import { usePreferences } from '@/shared/providers/preferences-provider';
import {
  TRANSITION,
  useExperienceStore,
  type CoverState,
  type WindowRect,
} from '@/store/experience.store';
import './experience-overlay.styles.css';

export const FULL_CLIP = 'inset(0px 0px 0px 0px round 0px)';

export const windowClip = ({ top, right, bottom, left, radius }: WindowRect) =>
  `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;

const clipFor = (cover: CoverState, rect: WindowRect | null) =>
  cover === 'window' && rect ? windowClip(rect) : FULL_CLIP;

function OverlayLayer({ cover, rect }: { cover: CoverState; rect: WindowRect | null }) {
  const { reducedMotion } = usePreferences();
  const hideCover = useExperienceStore((state) => state.hideCover);
  const [clip, setClip] = useState(() => clipFor(cover, rect));

  useEffect(() => {
    const frame = requestAnimationFrame(() => setClip(clipFor(cover, rect)));
    return () => cancelAnimationFrame(frame);
  }, [cover, rect]);

  useEffect(() => {
    if (cover !== 'fading') {
      return;
    }
    const timer = setTimeout(hideCover, TRANSITION.fade);
    return () => clearTimeout(timer);
  }, [cover, hideCover]);

  const style = { '--overlay-clip': clip } as CSSProperties;

  return (
    <div
      className="experience-overlay"
      data-cover={cover}
      data-testid="experience-overlay"
      style={style}
      aria-hidden="true"
    >
      <PortalCanvas palette="window" animate={!reducedMotion} fps={60} resolution={0.6} />
    </div>
  );
}

export function ExperienceOverlay() {
  const cover = useExperienceStore((state) => state.cover);
  const rect = useExperienceStore((state) => state.rect);
  const phase = useExperienceStore((state) => state.phase);

  useEffect(() => {
    document.documentElement.dataset.experience = phase;
  }, [phase]);

  return cover === 'hidden' ? null : <OverlayLayer cover={cover} rect={rect} />;
}
