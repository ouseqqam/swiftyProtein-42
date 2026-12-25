import type { RootState } from '@react-three/fiber';

/** Shares the current 3D view, or downloads it where the browser cannot share files. */
export async function shareSnapshot({ gl, scene, camera }: RootState, id: string) {
  // The browser clears the canvas after each frame, so read it right after drawing.
  gl.render(scene, camera);
  const blob = await new Promise<Blob | null>((resolve) =>
    gl.domElement.toBlob(resolve, 'image/jpeg', 0.9)
  );
  if (!blob) throw new Error('The browser did not return a picture');

  const file = new File([blob], `${id}.jpg`, { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `Ligand ${id}` });
    } catch (error) {
      // Closing the share dialog is not a failure.
      if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
    }
    return;
  }

  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(link.href);
}
