'use client';

import { Float, useGLTF } from '@react-three/drei';
import { createPortal, useFrame, useThree } from '@react-three/fiber';
import { useCallback, useMemo, useRef } from 'react';
import { MeshStandardMaterial, type Group, type Mesh, type Object3D } from 'three';
import { createChamberGeometry, portalMaterialParameters } from './portal-material';
import { setTime, setUniform } from './uniforms';
import { useGunDrag } from './use-gun-drag';

export const MODEL_URL = '/models/portal-gun.glb';
export const PORTAL_NODE = 'ANIMACION_AQUI';
const GLASS_NODE = 'Cristal verde desmontable';
const BASE_ROTATION = { x: 0.32, y: -1.05 };

type PortalGunProps = {
  animate: boolean;
  interactive: boolean;
  portalRef: { current: Object3D | null };
  onActivate: () => void;
};

function cloneModel(scene: Object3D) {
  const model = scene.clone(true);
  const glass = model.getObjectByName(GLASS_NODE) as Mesh | undefined;
  if (glass?.material instanceof MeshStandardMaterial) {
    const material = glass.material.clone();
    material.opacity = 0.1;
    material.roughness = 0.08;
    material.depthWrite = false;
    glass.material = material;
    glass.renderOrder = 2;
  }
  return { model, anchor: model.getObjectByName(PORTAL_NODE) ?? null };
}

const follow = (current: number, target: number, ease: number) =>
  current + (target - current) * ease;

export function PortalGun({ animate, interactive, portalRef, onActivate }: PortalGunProps) {
  const { scene } = useGLTF(MODEL_URL);
  const invalidate = useThree((state) => state.invalidate);
  const group = useRef<Group>(null);
  const portal = useRef<Mesh>(null);
  const glow = useRef({ target: 0, value: 0 });
  const { model, anchor } = useMemo(() => cloneModel(scene), [scene]);
  const geometry = useMemo(() => createChamberGeometry(), []);
  const parameters = useMemo(() => portalMaterialParameters(), []);
  const click = useCallback(() => {
    if (interactive) {
      onActivate();
    }
  }, [interactive, onActivate]);
  const { drag, start } = useGunDrag(click, invalidate);

  const attachPortal = useCallback(
    (mesh: Mesh | null) => {
      portal.current = mesh;
      portalRef.current = mesh;
    },
    [portalRef],
  );

  useFrame((state, delta) => {
    const node = group.current;
    const mesh = portal.current;
    if (!node || !mesh) {
      return;
    }
    const ease = 1 - Math.exp(-delta * 6);
    node.rotation.y = follow(node.rotation.y, BASE_ROTATION.y + drag.current.yaw, ease);
    node.rotation.x = follow(node.rotation.x, BASE_ROTATION.x + drag.current.pitch, ease);
    glow.current.value = follow(glow.current.value, glow.current.target, ease);
    setUniform(mesh.material, 'uGlow', glow.current.value);
    if (animate) {
      setTime(mesh.material, state.clock.elapsedTime);
    }
  });

  const hover = (value: boolean) => {
    glow.current.target = value ? 1 : 0;
    document.body.style.cursor = value && interactive ? 'pointer' : '';
    invalidate();
  };

  return (
    <Float
      enabled={animate}
      speed={1.3}
      rotationIntensity={0.12}
      floatIntensity={0.35}
      floatingRange={[-0.006, 0.006]}
    >
      <group
        ref={group}
        rotation={[BASE_ROTATION.x, BASE_ROTATION.y, 0]}
        onPointerDown={start}
        onPointerOver={() => hover(true)}
        onPointerOut={() => hover(false)}
      >
        <primitive object={model} position={[0, 0.002, 0.01]} />
        {anchor &&
          createPortal(
            <mesh ref={attachPortal} geometry={geometry}>
              <shaderMaterial args={[parameters]} />
            </mesh>,
            anchor,
          )}
      </group>
    </Float>
  );
}

useGLTF.preload(MODEL_URL);
