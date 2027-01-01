// <bevelBoxGeometry args={[w, h, d]} />: a box with rounded edges, so library pieces catch highlights.
import {extend, type BufferGeometryNode} from '@react-three/fiber';
import {RoundedBoxGeometry} from 'three-stdlib';
export class BevelBoxGeometry extends RoundedBoxGeometry {
  constructor(w = 1, h = 1, d = 1) { super(w, h, d, 2, Math.max(0.001, Math.min(0.045, w * 0.22, h * 0.22, d * 0.22))); }
}
extend({BevelBoxGeometry});
declare module '@react-three/fiber' { interface ThreeElements { bevelBoxGeometry: BufferGeometryNode<BevelBoxGeometry, typeof BevelBoxGeometry> } }
