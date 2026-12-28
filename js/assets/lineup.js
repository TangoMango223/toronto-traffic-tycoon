'use strict';

// Card order can change independently of Daily order and keyboard shortcuts.
const GameCards = [
  {
    id: 'drive', event: Drive, daily: 1, key: '1', code: '500007',
    color: '#ffdc47', padLayout: 'steering',
    ready(s, input) {
      const action = input.swipes ? 'SWIPE TO DODGE' : input.touch ? 'TAP ← → TO DODGE' : '← → TO DODGE';
      const stage = s.focusDaily ? (s.stage + 1) + '/' + s.playlist.length : s.driveLabel;
      return { title: stage + '   ' + Drive.name, action, goal: Drive.tip };
    },
    goal: Drive.metres + ' M IN ' + Drive.duration + ' SECONDS',
    tip: 'Practise lane changes in the same traffic on the way to Markham Rd.',
    gesture: { horizontal: true, tap: 'Space' },
    help: input => input.swipes ? 'SWIPE TO DODGE / TAP TO HONK'
      : input.touch ? 'TAP ARROWS TO DODGE' : '← → DODGE   ↑ GAS   ↓ BRAKE',
  },
  {
    id: 'camera', event: SpeedTrap, daily: 2, key: '2', code: '500003',
    color: '#6af2bd', padLayout: 'split', earlyPads: true,
    ready({ task }, input) {
      const { low, high } = task.shots[0];
      const gas = task.speed < low;
      const key = input.touch ? '' : gas ? '↑ ' : '↓ ';
      const pedal = gas ? 'GAS' : 'BRAKE';
      return {
        title: SpeedTrap.name + '   CLEAR ' + task.cameraRounds.length * 3 + '/' + task.shots.length,
        action: 'HOLD ' + key + pedal + ' TO ' + low + '-' + high,
        goal: 'IN RANGE AT THE FLASH',
      };
    },
    goal: 'CLEAR 75% OF FLASHES',
    tip: 'Practise all three rounds with the same speed targets and events.',
    help: input => input.touch ? 'BRAKE OR GAS TO MATCH SPEED' : '↓ BRAKE   ↑ GAS   MATCH SPEED',
  },
  {
    id: 'rush', event: CoffeeRush, daily: 3, key: '3', alternate: 'KeyH', code: '900006',
    color: '#ffad62', inlineCue: true,
    ready(s, input) {
      const move = input.swipes ? 'SWIPE' : input.touch ? 'TAP ARROWS' : 'USE ARROWS';
      return { title: CoffeeRush.name, action: move + ' TO FOOTPRINTS', goal: 'ORDER  →  GRAB CUP  →  CATCH 504' };
    },
    goal: 'GRAB CUP. CATCH 504',
    tip: 'Start in the fast left line. Race the goose for a window seat on visit three.',
    gesture: { hold: true }, rush: true,
    help: input => input.swipes ? 'SWIPE AND HOLD TO WALK'
      : input.touch ? 'TAP ARROWS TO WALK' : 'ARROWS WALK / SPACE ACTS',
  },
];
