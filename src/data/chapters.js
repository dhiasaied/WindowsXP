export const PARTS = [
  { id: 'drive', name: 'Optical drive', note: 'Setup came on a single CD.' },
  { id: 'disk', name: 'Hard disk', note: 'Setup asked for 1.5 GB of free space.' },
  { id: 'cpu', name: 'Processor and fan', note: '233 MHz was the minimum. 300 MHz was recommended.' },
  { id: 'ram', name: 'Memory', note: '64 MB was enough to start. 128 MB was recommended.' },
  { id: 'psu', name: 'Power supply', note: 'The heaviest part in the box, and the loudest.' },
];

export const CHAPTERS = [
  { id: 'hill', nav: 'The Hill', icon: 'picture' },
  {
    id: 'monitor', nav: 'Monitor', icon: 'display', side: 'right', title: 'The monitor',
    head: 'A glass tube, still warm',
    body: 'Seventeen inches, curved at the corners, and deep enough to need its own half of the desk. What it shows is live: the windows you leave open inside are still there when you stand up.',
  },
  {
    id: 'tower', nav: 'Inside the PC', icon: 'computer', side: 'left', title: 'The tower',
    head: 'Take the side off',
    body: 'The panel slides back and the parts come out in order. Pick one to see what it had to be in 2001.',
  },
  {
    id: 'keyboard', nav: 'Keyboard', icon: 'notepad', side: 'right', title: 'The keyboard',
    head: 'Type something',
    body: 'Your keys press these keys, and the words land in Notepad on the monitor. Sit down later and the note is waiting for you.',
  },
  {
    id: 'discs', nav: 'Discs', icon: 'player', side: 'right', title: 'The discs',
    head: 'Four discs, four tunes',
    body: 'Choose a disc and the drive takes it. The music is played note by note in your browser, through the two speakers on the desk.',
  },
  {
    id: 'sit', nav: 'Sit down', icon: 'power', side: 'left', title: 'Your turn',
    head: 'The chair is free',
    body: 'Minesweeper, Paint, Notepad, a media player with a working equaliser, and a start button that starts things.',
  },
];
