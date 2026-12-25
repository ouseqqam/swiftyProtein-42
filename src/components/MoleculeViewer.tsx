import { Canvas, type RootState } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { ColorScheme } from '../lib/elements';
import { createGestures } from '../lib/gestures';
import type { Ligand } from '../lib/ligand';
import { shareSnapshot } from '../lib/shareSnapshot';
import { ViewController } from '../lib/viewController';
import { colors } from '../theme';
import Molecule, { type AtomShape } from './Molecule';

type Props = { ligand: Ligand };

export default function MoleculeViewer({ ligand }: Props) {
  const [shape, setShape] = useState<AtomShape>('sphere');
  const [scheme, setScheme] = useState<ColorScheme>('jmol');
  const [selected, setSelected] = useState<number | null>(null);
  const [sharing, setSharing] = useState(false);
  const three = useRef<RootState>(null);

  const [view] = useState(() => new ViewController());
  const gestures = useMemo(
    () => createGestures(view, (x, y) => setSelected(view.pick(x, y, ligand.atoms))),
    [view, ligand]
  );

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

  return (
    <SafeAreaView edges={['left', 'right', 'bottom']} style={styles.container}>
      <View style={styles.toolbar}>
        <ToolbarButton
          label={shape === 'cube' ? 'Sphere' : 'Cube'}
          onPress={() => setShape(shape === 'cube' ? 'sphere' : 'cube')}
        />
        <ToolbarButton
          label={scheme === 'jmol' ? 'Rasmol' : 'Jmol'}
          onPress={() => setScheme(scheme === 'jmol' ? 'rasmol' : 'jmol')}
        />
        <ToolbarButton disabled={sharing} label="Share" onPress={share} />
      </View>

      <View style={styles.stage}>
        <Canvas
          camera={{ fov: 50 }}
          flat
          frameloop="demand"
          onCreated={(state) => {
            three.current = state;
            state.gl.setClearColor(colors.viewer, 1);
          }}
        >
          <Molecule ligand={ligand} scheme={scheme} selected={selected} shape={shape} view={view} />
        </Canvas>
        <View
          {...gestures.panHandlers}
          {...wheelZoom}
          accessibilityLabel={`3D model of ${ligand.name || ligand.id}`}
          accessibilityRole="image"
          style={styles.touchArea}
          testID="touch-area"
        />
      </View>

      <View style={styles.info}>
        {atom ? (
          <>
            <Text style={styles.infoTitle}>Atom {atom.name}</Text>
            <Text style={styles.infoText}>Element: {atom.element}</Text>
          </>
        ) : (
          <>
            <Text numberOfLines={2} style={styles.infoTitle}>
              {ligand.name || ligand.id}
            </Text>
            <Text style={styles.infoText}>{ligand.formula || 'Tap an atom to identify it'}</Text>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

type ToolbarButtonProps = { label: string; onPress: () => void; disabled?: boolean };

function ToolbarButton({ label, onPress, disabled }: ToolbarButtonProps) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={styles.buttonLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.viewer, flex: 1 },
  toolbar: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 12 },
  button: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 20,
  },
  disabled: { opacity: 0.5 },
  buttonLabel: { color: colors.onViewer, fontSize: 18, fontWeight: 'bold' },
  stage: { flex: 1 },
  touchArea: { ...StyleSheet.absoluteFill },
  info: { minHeight: 76, paddingHorizontal: 20, paddingVertical: 12 },
  infoTitle: { color: colors.onViewer, fontSize: 17, fontWeight: 'bold' },
  infoText: { color: colors.onViewer, fontSize: 15, marginTop: 4 },
});
