/*
 * Four original tunes, stored as chords and rules rather than as audio files.
 * notes(step, chord, bar) returns [instrument, midi note, length in steps, volume] for a 16th-note step.
 */
const at = (list, i) => list[((i % list.length) + list.length) % list.length];
const drums = (s, kick, snare, hat) => [
  ...(kick.includes(s) ? [['kick', 36, 1, 0.8]] : []),
  ...(snare.includes(s) ? [['snare', 40, 1, 0.35]] : []),
  ...(hat.includes(s) ? [['hat', 80, 1, 0.12]] : []),
];
const even = [0, 2, 4, 6, 8, 10, 12, 14];

export const TUNES = [
  {
    id: 'hills', title: 'Rolling Hills', bpm: 96, bars: 32, color: '#5da824', art: 'hills',
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [65, 69, 72, 76], [55, 59, 62, 65]],
    notes: (s, c, bar) => [
      ...(s === 0 ? c.map((n) => ['pad', n, 16, 0.1]) : []),
      ...(s % 8 === 0 ? [['bass', c[0] - 24, 6, 0.4]] : []),
      ...(s % 2 === 0 ? [['pluck', at(c, s / 2 + bar) + 12, 3, 0.22]] : []),
      ...(bar >= 8 && [0, 6, 12].includes(s) ? [['bell', at(c, bar + s) + 24, 6, 0.1]] : []),
      ...(bar >= 4 ? drums(s, [0, 10], [4, 12], even) : []),
    ],
  },
  {
    id: 'dialup', title: 'Dial-Up Lullaby', bpm: 72, bars: 24, color: '#2f6fd8', art: 'waves',
    chords: [[62, 65, 69, 72], [58, 62, 65, 69], [60, 64, 67, 70], [57, 60, 64, 67]],
    notes: (s, c, bar) => [
      ...(s === 0 ? c.map((n) => ['pad', n - 12, 16, 0.13]) : []),
      ...(s === 0 ? [['bass', c[0] - 24, 14, 0.35]] : []),
      ...([0, 3, 6, 10, 12].includes(s) ? [['bell', at(c, s + bar * 3) + 12, 8, 0.15]] : []),
      ...(bar >= 8 ? drums(s, [0], [], [4, 12]) : []),
    ],
  },
  {
    id: 'taskbar', title: 'Taskbar Funk', bpm: 112, bars: 32, color: '#f08a24', art: 'bars',
    chords: [[57, 60, 64, 67], [62, 65, 69, 72], [57, 60, 64, 67], [64, 68, 71, 74]],
    notes: (s, c, bar) => [
      ...([0, 3, 6, 10, 11, 14].includes(s) ? [['bass', c[0] - 24 + (s === 11 ? 12 : s === 14 ? 10 : 0), 2, 0.48]] : []),
      ...([4, 7, 12, 15].includes(s) ? c.map((n) => ['pluck', n, 2, 0.13]) : []),
      ...(bar % 8 >= 4 && [0, 2, 5, 8, 11].includes(s) ? [['lead', at(c, s + bar) + 12, 2, 0.14]] : []),
      ...drums(s, [0, 6, 10], [4, 12], even),
    ],
  },
  {
    id: 'idle', title: 'Screen Saver', bpm: 126, bars: 40, color: '#7a4bc2', art: 'stars',
    chords: [[60, 63, 67, 70], [56, 60, 63, 67], [63, 67, 70, 74], [58, 62, 65, 68]],
    notes: (s, c, bar) => [
      ...(s === 0 ? c.map((n) => ['pad', n, 16, 0.09]) : []),
      ...(s % 4 === 2 ? [['bass', c[0] - 24, 2, 0.45]] : []),
      ...[['pluck', at(c, s * 3 + bar) + (s % 3 ? 12 : 24), 1.5, 0.12]],
      ...(bar >= 16 && s % 6 === 0 ? [['lead', at(c, s) + 12, 5, 0.1]] : []),
      ...(bar >= 4 ? drums(s, [0, 4, 8, 12], [4, 12], [2, 6, 10, 14]) : []),
    ],
  },
];

export const tuneLength = (t) => (t.bars * 4 * 60) / t.bpm;
export const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
