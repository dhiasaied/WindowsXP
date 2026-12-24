/*
 * One camera shot per chapter. `m` overrides values on portrait screens.
 * sx and sy shift the picture across the screen (as a share of its size) to leave room for the text.
 */
export const SHOTS = [
  { pos: [-10, 9.6, 25], at: [0.4, 9.4, 0], fov: 32, sx: 0.12, sy: -0.03, m: { pos: [-7, 11, 43], at: [1.3, 9.4, 0], fov: 36, sx: 0, sy: -0.16 } },
  { pos: [-5.6, 11.2, 8.6], at: [-0.7, 9.9, -0.6], fov: 33, sx: -0.18, sy: 0, m: { pos: [-5.5, 11.6, 12], fov: 38, sx: 0, sy: 0.2 } },
  { pos: [-0.4, 11.6, 9.4], at: [4.6, 9.7, 0], fov: 34, sx: 0.17, sy: 0, m: { pos: [-0.6, 13.4, 15.5], at: [4.3, 9.7, 0], fov: 40, sx: 0, sy: 0.2 } },
  { pos: [-0.75, 13.4, 9.4], at: [-0.75, 8.8, 1], fov: 34, sx: -0.19, sy: 0, m: { pos: [-0.75, 15.6, 15], fov: 40, sx: 0, sy: 0.22 } },
  { pos: [-7.8, 14, 14.2], at: [-0.6, 8.9, 0.4], fov: 35, sx: -0.15, sy: 0, m: { pos: [-6.6, 14.6, 14], at: [-4.9, 7.8, 0.8], fov: 40, sx: 0, sy: 0.2 } },
  { pos: [5.5, 12.4, 24], at: [0.6, 7.8, 0], fov: 33, sx: 0.15, sy: 0, m: { pos: [5, 13, 37], at: [1.6, 7.8, 0], fov: 38, sx: 0, sy: 0.16 } },
];
