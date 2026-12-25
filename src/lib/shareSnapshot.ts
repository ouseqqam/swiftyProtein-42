import type { RootState } from '@react-three/fiber';
import { GLView, type ExpoWebGLRenderingContext } from 'expo-gl';
import * as Sharing from 'expo-sharing';

/** Saves the current 3D view as a picture and opens the system share sheet. */
export async function shareSnapshot({ gl, scene, camera }: RootState, id: string) {
  gl.render(scene, camera);
  const context = gl.getContext() as ExpoWebGLRenderingContext;
  const snapshot = await GLView.takeSnapshotAsync(context, { format: 'jpeg', compress: 0.9 });
  await Sharing.shareAsync(String(snapshot.uri), {
    dialogTitle: `Share ligand ${id}`,
    mimeType: 'image/jpeg',
    UTI: 'public.jpeg',
  });
}
