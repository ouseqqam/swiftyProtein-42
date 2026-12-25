import { PanResponder, type GestureResponderEvent } from 'react-native';

import type { ViewController } from './viewController';

/** Movement, in pixels, above which a touch is a drag and not a tap. */
const TAP_SLOP = 8;

type Contact = { count: number; x: number; y: number; spread: number };

function readContact({ nativeEvent }: GestureResponderEvent): Contact {
  const touches = nativeEvent.touches.length > 0 ? nativeEvent.touches : [nativeEvent];
  const [a, b] = touches;
  if (!b) return { count: 1, x: a.pageX, y: a.pageY, spread: 0 };
  return {
    count: 2,
    x: (a.pageX + b.pageX) / 2,
    y: (a.pageY + b.pageY) / 2,
    spread: Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY),
  };
}

/** One finger rotates, two fingers zoom and move, a still tap picks an atom. */
export function createGestures(view: ViewController, onTap: (x: number, y: number) => void) {
  let last: Contact | null = null;
  let tap: { x: number; y: number } | null = null;
  let travelled = 0;

  return PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (event) => {
      last = readContact(event);
      tap = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
      travelled = 0;
    },
    onPanResponderMove: (event) => {
      const next = readContact(event);
      const previous = last;
      last = next;
      if (next.count > 1) tap = null;
      // Adding or lifting a finger moves the contact point; that is not a drag.
      if (!previous || previous.count !== next.count) return;

      const dx = next.x - previous.x;
      const dy = next.y - previous.y;
      travelled += Math.hypot(dx, dy);
      if (travelled > TAP_SLOP) tap = null;

      if (next.count === 1) {
        if (!tap) view.rotateBy(dx, dy);
      } else {
        view.panBy(dx, dy);
        if (previous.spread > 0 && next.spread > 0) view.zoomBy(next.spread / previous.spread);
      }
    },
    onPanResponderRelease: () => {
      if (tap) onTap(tap.x, tap.y);
      last = tap = null;
    },
    onPanResponderTerminate: () => {
      last = tap = null;
    },
  });
}
