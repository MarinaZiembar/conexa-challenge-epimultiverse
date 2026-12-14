'use client';

import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, type RootState } from '@react-three/fiber';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { PMREMGenerator, type Object3D } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Aberration } from './aberration';
import { CAMERA_FOV, restPosition } from './camera-path';
import { CameraRig, type CameraMode } from './camera-rig';
import { Nebula } from './nebula';
import { PortalGun } from './portal-gun';
import {
  initialQuality,
  lowerQuality,
  readDevice,
  sceneConfig,
  type SceneQuality,
} from './scene-config';
import { Starfield } from './starfield';
import './home-scene.styles.css';

export type HomeSceneProps = {
  mode: CameraMode;
  reducedMotion: boolean;
  onReady: () => void;
  onActivate: () => void;
  onCover: () => void;
  onDone: () => void;
};

function prepareRenderer({ gl, scene }: RootState) {
  gl.setClearColor('#06080c');
  const pmrem = new PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmrem.dispose();
}

function Lighting() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[0.6, 0.9, 0.8]} intensity={2.2} />
      <pointLight position={[-0.25, 0.1, 0.2]} intensity={0.6} color="#3fb51f" />
      <pointLight position={[0.2, -0.15, -0.3]} intensity={0.8} color="#013ff6" />
    </>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    const frame = requestAnimationFrame(() => onReady());
    return () => cancelAnimationFrame(frame);
  }, [onReady]);
  return null;
}

export const PERFORMANCE_WARMUP = 2000;

export const performanceBounds = (refreshRate: number): [number, number] =>
  refreshRate > 90 ? [45, 100] : [35, 70];

export default function HomeScene({
  mode,
  reducedMotion,
  onReady,
  onActivate,
  onCover,
  onDone,
}: HomeSceneProps) {
  const [quality, setQuality] = useState<SceneQuality>(() => initialQuality(readDevice()));
  const [monitoring, setMonitoring] = useState(false);
  const config = sceneConfig(quality, reducedMotion);
  const lower = () => setQuality(lowerQuality);

  const markReady = useCallback(() => {
    onReady();
    setTimeout(() => setMonitoring(true), PERFORMANCE_WARMUP);
  }, [onReady]);
  const portalRef = useRef<Object3D | null>(null);
  const [start] = useState(() =>
    mode === 'leaving' ? undefined : restPosition(window.innerWidth / window.innerHeight).toArray(),
  );

  return (
    <Canvas
      className="home-scene"
      aria-hidden="true"
      dpr={config.dpr}
      frameloop={config.frameloop}
      camera={{ fov: CAMERA_FOV, near: 0.001, far: 40, position: start }}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
      onCreated={prepareRenderer}
    >
      {monitoring && config.animate && (
        <PerformanceMonitor
          bounds={performanceBounds}
          onDecline={lower}
          onFallback={lower}
          flipflops={3}
        />
      )}
      <Starfield stars={config.stars} dust={config.dust} animate={config.animate} />
      <Nebula count={config.nebulae} animate={config.animate} />
      <Lighting />
      <Suspense fallback={null}>
        <PortalGun
          animate={config.animate}
          interactive={mode === 'rest'}
          portalRef={portalRef}
          onActivate={onActivate}
        />
        <Ready onReady={markReady} />
      </Suspense>
      <CameraRig
        mode={mode}
        animate={config.animate}
        portalRef={portalRef}
        onCover={onCover}
        onDone={onDone}
      />
      <Aberration multisampling={config.multisampling} animate={config.animate} />
    </Canvas>
  );
}
