// Solid geometry of this story for the camera checks: [x0, x1, y0, y1, z0, z1, name].
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [
  [8.7, 9.3, 0, 5.8, 8.6, 9.2, 'arch post'], [8.7, 9.3, 0, 5.8, 15.8, 16.4, 'arch post'], [8.8, 9.2, 4.95, 5.9, 8.2, 16.8, 'arch beam'],
  [17.2, 20, 0, 12.5, 5.1, 7.9, 'clock tower'], [1.3, 4.7, 0, 3.1, 4.55, 4.75, 'porch wall'],
];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'hook0', kind: 'OCCL', why: 'deliberate frame-in-frame: the giant is seen through the arch, head clear above the beam'},
  {key: 'tall0', kind: 'OCCL', why: 'the arch is not rendered in this shot (noArch)'},
  {key: 'clock0', kind: 'OCCL', why: 'the aim point is the clock face, which sits on the tower itself'},
  {key: 'tall0', kind: 'CROP', why: 'deliberate tilt from the giant\'s feet to its head; the start point leaves the frame'},
];
