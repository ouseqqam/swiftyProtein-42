import { Canvas, type RootState } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { elementColor, elementName, type ColorScheme } from '../lib/elements';
import { createGestures } from '../lib/gestures';
import type { Atom, Ligand } from '../lib/ligand';
import { shareSnapshot } from '../lib/shareSnapshot';
import { readableFormula, readableName } from '../lib/text';
import { ViewController } from '../lib/viewController';
import { colors, fonts } from '../theme';
import Molecule, { type AtomShape } from './Molecule';
import Segments from './Segments';
import ViewerHeader from './ViewerHeader';

const SHAPES = [
  { value: 'sphere', label: 'Spheres' },
  { value: 'cube', label: 'Cubes' },
] as const;

const SCHEMES = [
  { value: 'jmol', label: 'Jmol' },
  { value: 'rasmol', label: 'Rasmol' },
] as const;

/** Elements of the ligand with their number of atoms, most frequent first. */
function countElements(atoms: readonly Atom[]): [element: string, count: number][] {
  const counts = new Map<string, number>();
  for (const { element } of atoms) counts.set(element, (counts.get(element) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]);
}

type Props = { ligand: Ligand; onBack: () => void };

export default function MoleculeViewer({ ligand, onBack }: Props) {
  const [shape, setShape] = useState<AtomShape>('sphere');
  const [scheme, setScheme] = useState<ColorScheme>('jmol');
  const [selected, setSelected] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const three = useRef<RootState>(null);

  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const wide = window.width > window.height;

  const [view] = useState(() => new ViewController());
  const gestures = useMemo(
    () => createGestures(view, (x, y) => setSelected(view.pick(x, y, ligand.atoms))),
    [view, ligand]
  );
  const elements = useMemo(() => countElements(ligand.atoms), [ligand]);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced) view.skipIntro();
    });
  }, [view]);

  // Browsers without a touch screen cannot pinch.
  const wheelZoom = Platform.OS === 'web' && {
    onWheel: ({ deltaY }: { deltaY: number }) => view.zoomBy(Math.exp(-deltaY * 0.002)),
  };

  const share = async () => {
    if (!three.current) return;
    setSharing(true);
    try {
      await shareSnapshot(three.current, ligand.id);
    } catch (error) {
      console.warn('Could not share the picture:', error);
      Alert.alert('Could not share', 'The picture could not be created or shared.');
    } finally {
      setSharing(false);
    }
  };

  const atom = selected === null ? null : ligand.atoms[selected];
  const name = readableName(ligand.name || ligand.id);

  return (
    <View style={[styles.container, wide && styles.wide]}>
      <View style={[styles.main, { paddingLeft: insets.left, paddingTop: insets.top }]}>
        <ViewerHeader onBack={onBack} onShare={share} sharing={sharing} title={ligand.id} />
        <View style={styles.stage}>
          <Canvas
            camera={{ fov: 50 }}
            flat
            frameloop="demand"
            onCreated={(state) => {
              three.current = state;
              state.gl.setClearColor(colors.navy, 1);
            }}
          >
            <Molecule
              ligand={ligand}
              scheme={scheme}
              selected={selected}
              shape={shape}
              view={view}
            />
          </Canvas>
          <View
            {...gestures.panHandlers}
            {...wheelZoom}
            accessibilityLabel={`3D model of ${name}`}
            accessibilityRole="image"
            style={styles.touchArea}
            testID="touch-area"
          />
        </View>
      </View>

      <View
        style={[
          styles.panel,
          wide
            ? [styles.panelWide, { paddingRight: insets.right + 20, paddingTop: insets.top + 20 }]
            : styles.panelTall,
          { paddingBottom: insets.bottom + 20 },
        ]}
      >
        <View accessibilityLiveRegion="polite" style={styles.info}>
          {atom ? (
            <>
              <View style={styles.atomRow}>
                <View
                  style={[styles.atomDot, { backgroundColor: elementColor(atom.element, scheme) }]}
                />
                <Text style={styles.title}>{elementName(atom.element)}</Text>
              </View>
              <Text style={styles.text}>
                Atom {atom.name} of {ligand.atoms.length}
              </Text>
            </>
          ) : (
            <>
              <Text numberOfLines={2} style={styles.title}>
                {name}
              </Text>
              <Text style={styles.formula}>{readableFormula(ligand.formula)}</Text>
            </>
          )}
        </View>

        <View style={styles.legend}>
          {elements.map(([element, count]) => (
            <View
              key={element}
              accessible
              accessibilityLabel={`${count} ${elementName(element)}`}
              style={styles.legendItem}
            >
              <View style={[styles.legendDot, { backgroundColor: elementColor(element, scheme) }]} />
              <Text style={styles.legendText}>
                {element} <Text style={styles.legendCount}>{count}</Text>
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.controls}>
          <Segments label="Atom shape" onChange={setShape} options={SHAPES} value={shape} />
          <Segments label="Colours" onChange={setScheme} options={SCHEMES} value={scheme} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.navy, flex: 1 },
  wide: { flexDirection: 'row' },
  main: { flex: 1 },
  stage: { flex: 1 },
  touchArea: { ...StyleSheet.absoluteFill },
  panel: { backgroundColor: colors.navyRaised, gap: 16, paddingHorizontal: 20 },
  panelTall: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 22 },
  panelWide: {
    borderBottomLeftRadius: 28,
    borderTopLeftRadius: 28,
    justifyContent: 'space-between',
    width: 340,
  },
  info: { minHeight: 82 },
  title: {
    color: colors.onNavy,
    flexShrink: 1,
    fontFamily: fonts.title,
    fontSize: 22,
    lineHeight: 28,
  },
  text: { color: colors.onNavyMuted, fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  // The small digits need a larger size than normal text.
  formula: { color: colors.onNavyMuted, fontFamily: fonts.body, fontSize: 20, lineHeight: 28 },
  atomRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  atomDot: { borderRadius: 10, height: 20, width: 20 },
  legend: { columnGap: 18, flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  legendItem: { alignItems: 'center', flexDirection: 'row', gap: 7 },
  legendDot: { borderRadius: 6, height: 12, width: 12 },
  legendText: { color: colors.onNavy, fontFamily: fonts.strong, fontSize: 15 },
  legendCount: { color: colors.onNavyMuted, fontFamily: fonts.body },
  controls: { flexDirection: 'row', gap: 10 },
});
