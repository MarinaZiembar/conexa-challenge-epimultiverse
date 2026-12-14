'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useState } from 'react';
import type { CameraMode } from '../home-scene/camera-rig';
import { supportsWebGL } from '../home-scene/scene-config';
import { useRouter } from '@/i18n/navigation';
import { usePreferences } from '@/shared/providers/preferences-provider';
import { useExperienceStore, type ExperiencePhase } from '@/store/experience.store';
import './home-backdrop.styles.css';

const HomeScene = dynamic(() => import('../home-scene/home-scene'), { ssr: false });

export const SCENE_TIMEOUT = 6000;

const experience = () => useExperienceStore.getState();

export function cameraMode(phase: ExperiencePhase, arrivedLeaving: boolean): CameraMode {
  if (phase === 'entering') {
    return 'entering';
  }
  return arrivedLeaving && phase === 'leaving' ? 'leaving' : 'rest';
}

type SceneSupport = 'pending' | 'supported' | 'unsupported';

function useSceneSupport() {
  const [support, setSupport] = useState<SceneSupport>('pending');

  useEffect(() => {
    const id = window.setTimeout(
      () => setSupport(supportsWebGL() ? 'supported' : 'unsupported'),
      50,
    );
    return () => window.clearTimeout(id);
  }, []);

  return support;
}

function useArrival(support: SceneSupport, sceneReady: boolean) {
  const phase = useExperienceStore((state) => state.phase);

  useEffect(() => {
    if (phase === 'app') {
      experience().setPhase('home');
    }
    if (phase !== 'leaving' || support === 'pending') {
      return;
    }
    if (sceneReady) {
      experience().fadeCover();
      return;
    }
    const timer = setTimeout(
      () => {
        experience().fadeCover();
        experience().setPhase('home');
      },
      support === 'supported' ? SCENE_TIMEOUT : 0,
    );
    return () => clearTimeout(timer);
  }, [phase, sceneReady, support]);
}

function useLoaderTimeout(loading: boolean) {
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (!loading) {
      return;
    }
    const timer = setTimeout(() => setTimedOut(true), SCENE_TIMEOUT);
    return () => clearTimeout(timer);
  }, [loading]);

  return timedOut;
}

export function HomeBackdrop() {
  const router = useRouter();
  const { reducedMotion } = usePreferences();
  const support = useSceneSupport();
  const phase = useExperienceStore((state) => state.phase);
  const sceneReady = useExperienceStore((state) => state.sceneReady);
  const [arrivedLeaving] = useState(() => experience().phase === 'leaving');
  const timedOut = useLoaderTimeout(support === 'supported' && !sceneReady);

  useArrival(support, sceneReady);

  useEffect(() => {
    if (phase !== 'entering') {
      return;
    }
    const timer = setTimeout(() => router.push('/compare'), SCENE_TIMEOUT);
    return () => clearTimeout(timer);
  }, [phase, router]);
  useEffect(() => () => experience().setSceneReady(false), []);

  const activate = useCallback(() => {
    if (reducedMotion || !experience().startEnter()) {
      router.push('/compare');
    }
  }, [reducedMotion, router]);

  const done = useCallback(() => {
    if (experience().phase === 'entering') {
      router.push('/compare');
      return;
    }
    experience().setPhase('home');
  }, [router]);

  const markReady = useCallback(() => experience().setSceneReady(true), []);
  const cover = useCallback(() => experience().coverScreen(), []);

  return (
    <div className="home-backdrop" data-ready={sceneReady} data-testid="home-backdrop">
      <div className="home-backdrop__sky" aria-hidden="true" data-testid="home-sky" />
      {support === 'supported' && !sceneReady && !timedOut && phase !== 'leaving' && (
        <div className="home-backdrop__loader" aria-hidden="true" data-testid="scene-loader" />
      )}
      {support === 'supported' && (
        <div className="home-backdrop__scene">
          <HomeScene
            mode={cameraMode(phase, arrivedLeaving)}
            reducedMotion={reducedMotion}
            onReady={markReady}
            onActivate={activate}
            onCover={cover}
            onDone={done}
          />
        </div>
      )}
    </div>
  );
}
