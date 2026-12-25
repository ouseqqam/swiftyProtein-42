import type { GestureResponderEvent } from 'react-native';
import { Group, PerspectiveCamera, Vector3 } from 'three';

import { buildSticks, moleculeRadius } from '../lib/geometry';
import { createGestures } from '../lib/gestures';
import { parseLigand, type Atom, type Ligand } from '../lib/ligand';
import { faceViewer } from '../lib/orientation';
import { ViewController } from '../lib/viewController';
import { readFixture } from './fixtures';

const size = { width: 400, height: 800 };
const atom = (name: string, ...position: [number, number, number]): Atom => ({
  name,
  element: 'C',
  position,
});

function setUp(radius = 3) {
  const view = new ViewController();
  view.skipIntro();
  const camera = new PerspectiveCamera(50);
  const model = new Group();
  const apply = () => view.apply(camera, model, size, radius);
  apply();
  return { view, camera, model, apply };
}

describe('buildSticks', () => {
  it('draws each bond once, with one line per bond order', () => {
    const atp = parseLigand('ATP', readFixture('ATP'));
    const lines = atp.bonds.reduce((sum, { order }) => sum + order, 0);
    expect(buildSticks(atp)).toHaveLength(lines * 2);
  });

  it('keeps the lines of a double bond parallel and apart', () => {
    const ethene: Ligand = {
      id: 'T',
      name: '',
      formula: '',
      atoms: [atom('A', 0, 0, 0), atom('B', 0, 0, 1.3)],
      bonds: [{ from: 0, to: 1, order: 2 }],
    };
    const [a, , b] = buildSticks(ethene);
    expect(a.start.distanceTo(b.start)).toBeCloseTo(0.22);
    expect(a.end.clone().sub(a.start).cross(b.end.clone().sub(b.start)).length()).toBeCloseTo(0);
  });

  it('gives a lone atom a size', () => {
    expect(moleculeRadius(parseLigand('ZN', readFixture('ZN')))).toBeCloseTo(0.3);
  });
});

it('shows the broad side of a molecule, without mirroring it', () => {
  // Longest along z, then along x: these should end up along x and y.
  const turned = faceViewer([[0, 0, 5], [0, 0, -5], [2, 0, 0], [-2, 0, 0], [0, 1, 0]], [1, 1, 1, 1, 1]);
  expect(Math.abs(turned[0][0] - turned[1][0])).toBeCloseTo(10);
  expect(Math.abs(turned[2][1] - turned[3][1])).toBeCloseTo(4);

  const volume = (p: (readonly number[])[]) => {
    const [a, b, c] = [p[0], p[2], p[4]].map((q) => new Vector3(...q).sub(new Vector3(...p[1])));
    return a.dot(b.cross(c));
  };
  const original = [[0, 0, 5], [0, 0, -5], [2, 0, 0], [-2, 0, 0], [0, 1, 0]];
  expect(volume(turned)).toBeCloseTo(volume(original));
});

describe('ViewController', () => {
  it('picks the front atom, and follows rotation', () => {
    const { view, apply } = setUp();
    const atoms = [atom('back', 0, 0, -2), atom('front', 0, 0, 2)];
    expect(view.pick(200, 400, atoms)).toBe(1);
    expect(view.pick(5, 5, atoms)).toBeNull();

    view.rotateBy(Math.PI / 0.008, 0); // half a turn
    apply();
    expect(view.pick(200, 400, atoms)).toBe(0);
  });

  it('moves the molecule along with the fingers', () => {
    const { view, apply } = setUp();
    view.panBy(100, -50);
    apply();
    expect(view.pick(300, 350, [atom('A', 0, 0, 0)])).toBe(0);
  });

  it('limits the zoom', () => {
    const { view, camera, apply } = setUp();
    const start = camera.position.z;
    view.zoomBy(1000);
    apply();
    expect(camera.position.z).toBeCloseTo(start / 6);
  });
});

describe('createGestures', () => {
  const event = (...points: [number, number][]) =>
    ({
      nativeEvent: {
        touches: points.map(([pageX, pageY]) => ({ pageX, pageY })),
        locationX: points[0][0],
        locationY: points[0][1],
      },
      touchHistory: { touchBank: [], numberActiveTouches: 0, mostRecentTimeStamp: 0 },
    }) as unknown as GestureResponderEvent;

  function setUpGestures() {
    const view = new ViewController();
    const spies = {
      rotate: jest.spyOn(view, 'rotateBy'),
      zoom: jest.spyOn(view, 'zoomBy'),
      tap: jest.fn(),
    };
    const { panHandlers } = createGestures(view, spies.tap);
    return {
      ...spies,
      grant: (e: GestureResponderEvent) => panHandlers.onResponderGrant?.(e),
      move: (e: GestureResponderEvent) => {
        // PanResponder ignores moves whose timestamp has not advanced.
        const history = (e as unknown as { touchHistory: { mostRecentTimeStamp: number } })
          .touchHistory;
        history.mostRecentTimeStamp = ++time;
        panHandlers.onResponderMove?.(e);
      },
      release: (e: GestureResponderEvent) => panHandlers.onResponderRelease?.(e),
    };
  }
  let time = 0;

  it('treats a still touch as a tap', () => {
    const g = setUpGestures();
    g.grant(event([10, 20]));
    g.move(event([12, 21]));
    g.release(event([12, 21]));
    expect(g.tap).toHaveBeenCalledWith(10, 20);
    expect(g.rotate).not.toHaveBeenCalled();
  });

  it('does not select an atom at the end of a rotation', () => {
    const g = setUpGestures();
    g.grant(event([10, 20]));
    g.move(event([60, 20]));
    g.move(event([10, 20]));
    g.release(event([10, 20]));
    expect(g.rotate).toHaveBeenCalled();
    expect(g.tap).not.toHaveBeenCalled();
  });

  it('zooms with two fingers without rotating', () => {
    const g = setUpGestures();
    g.grant(event([100, 100]));
    g.move(event([100, 100], [200, 100]));
    g.move(event([50, 100], [250, 100]));
    g.release(event([50, 100]));
    expect(g.zoom).toHaveBeenCalledWith(2);
    expect(g.rotate).not.toHaveBeenCalled();
    expect(g.tap).not.toHaveBeenCalled();
  });
});
