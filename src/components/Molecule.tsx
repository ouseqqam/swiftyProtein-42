import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { BackSide, Color, Object3D, Vector3, type Group, type InstancedMesh, type PerspectiveCamera } from 'three';

import { elementColor, type ColorScheme } from '../lib/elements';
import { ATOM_RADIUS, buildSticks, moleculeRadius } from '../lib/geometry';
import type { Ligand } from '../lib/ligand';
import type { ViewController } from '../lib/viewController';
import { colors } from '../theme';

export type AtomShape = 'sphere' | 'cube';

type Props = {
  ligand: Ligand;
  shape: AtomShape;
  scheme: ColorScheme;
  selected: number | null;
  view: ViewController;
};

const UP = new Vector3(0, 1, 0);

/** The 3D scene. All atoms share one draw call, and so do all bonds. */
export default function Molecule({ ligand, shape, scheme, selected, view }: Props) {
  const model = useRef<Group>(null);
  const atomMesh = useRef<InstancedMesh>(null);
  const bondMesh = useRef<InstancedMesh>(null);
  const invalidate = useThree((state) => state.invalidate);

  const { atoms } = ligand;
  const sticks = useMemo(() => buildSticks(ligand), [ligand]);
  const radius = useMemo(() => moleculeRadius(ligand), [ligand]);

  useEffect(() => view.connect(() => invalidate()), [view, invalidate]);

  useLayoutEffect(() => {
    const mesh = atomMesh.current;
    if (!mesh) return;
    const item = new Object3D();
    atoms.forEach(({ position }, i) => {
      item.position.set(...position);
      item.updateMatrix();
      mesh.setMatrixAt(i, item.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [atoms, shape, invalidate]);

  useLayoutEffect(() => {
    const mesh = bondMesh.current;
    if (!mesh) return;
    const item = new Object3D();
    const direction = new Vector3();
    sticks.forEach(({ start, end, radius: thickness }, i) => {
      direction.copy(end).sub(start);
      const length = direction.length();
      item.position.copy(start).lerp(end, 0.5);
      item.quaternion.setFromUnitVectors(UP, direction.normalize());
      item.scale.set(thickness, length, thickness);
      item.updateMatrix();
      mesh.setMatrixAt(i, item.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    invalidate();
  }, [sticks, invalidate]);

  useLayoutEffect(() => {
    const palette = atoms.map(({ element }) => new Color(elementColor(element, scheme)));
    const paint = (mesh: InstancedMesh | null, instances: Color[]) => {
      if (!mesh) return;
      instances.forEach((color, i) => mesh.setColorAt(i, color));
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };
    paint(atomMesh.current, palette);
    paint(
      bondMesh.current,
      sticks.map(({ atom }) => palette[atom])
    );
    invalidate();
  }, [atoms, sticks, scheme, shape, invalidate]);

  useFrame(({ camera, size }, delta) => {
    if (!model.current) return;
    if (view.advance(delta)) invalidate();
    view.apply(camera as PerspectiveCamera, model.current, size, radius);
  });

  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight intensity={2.2} position={[2, 3, 5]} />
      <group ref={model}>
        {/* The key rebuilds the mesh when its geometry or its number of atoms changes. */}
        <instancedMesh
          key={shape}
          ref={atomMesh}
          args={[undefined, undefined, atoms.length]}
          frustumCulled={false}
        >
          {shape === 'cube' ? (
            <boxGeometry args={[0.5, 0.5, 0.5]} />
          ) : (
            <sphereGeometry args={[ATOM_RADIUS, 24, 16]} />
          )}
          <meshPhongMaterial shininess={60} specular="#333333" />
        </instancedMesh>
        {sticks.length > 0 && (
          <instancedMesh
            ref={bondMesh}
            args={[undefined, undefined, sticks.length]}
            frustumCulled={false}
          >
            <cylinderGeometry args={[1, 1, 1, 12]} />
            <meshPhongMaterial shininess={30} specular="#222222" />
          </instancedMesh>
        )}
        {selected !== null && (
          <mesh position={atoms[selected].position}>
            {/* Only the far side is drawn, which leaves a ring around the atom. */}
            <sphereGeometry args={[ATOM_RADIUS * 1.6, 32, 24]} />
            <meshBasicMaterial color={colors.sky} side={BackSide} />
          </mesh>
        )}
      </group>
    </>
  );
}
