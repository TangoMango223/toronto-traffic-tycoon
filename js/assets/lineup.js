'use strict';

// Card order can change independently of Daily order and keyboard shortcuts.
const GameCards = [
  {
    id: 'drive', event: Drive, daily: 1, key: '1', code: '500007',
    goal: Drive.metres + ' M IN ' + Drive.duration + ' SECONDS',
    tip: 'Practise lane changes in the same traffic on the way to Markham Rd.',
    gesture: { horizontal: true, tap: 'Space' },
    help: input => input.swipes ? 'SWIPE TO DODGE / TAP TO HONK'
      : input.touch ? 'TAP ARROWS TO DODGE' : '← → DODGE   ↑ GAS   ↓ BRAKE',
  },
  {
    id: 'camera', event: SpeedTrap, daily: 2, key: '2', code: '500003',
    goal: 'CLEAR 75% OF FLASHES',
    tip: 'Practise all three rounds with the same speed targets and events.',
    help: input => input.touch ? 'HOLD BRAKE OR GAS TO AIM' : 'HOLD ↓ OR ↑ TO AIM',
  },
  {
    id: 'rush', event: CoffeeRush, daily: 3, key: '3', alternate: 'KeyH', code: '900006',
    goal: 'GRAB CUP. CATCH 504',
    tip: 'Start in the fast left line. Race the goose for a window seat on visit three.',
    gesture: { hold: true }, rush: true,
    help: input => input.swipes ? 'SWIPE AND HOLD TO WALK'
      : input.touch ? 'TAP ARROWS TO WALK' : 'ARROWS WALK / SPACE ACTS',
  },
];
