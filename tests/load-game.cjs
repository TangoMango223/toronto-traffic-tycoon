const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createContext, Script } = require('node:vm');

const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const html = read('toronto-traffic-tycoon.html');
// Use the browser's script order and boundaries. Only main.js needs a real DOM.
const scripts = Array.from(html.matchAll(/<script defer src="([^"]+)"/g), match => match[1])
  .filter(file => file !== 'js/main.js')
  .map(filename => new Script(read(filename), { filename }));

// Each simulated tab has independent globals, even when its storage is shared.
module.exports = function loadGame(localStorage) {
  const context = createContext({ window: { localStorage } });
  for (const script of scripts) script.runInContext(context);
  return new Script(`({
    createGame, createRecords, Course, Wallet, Highway, Drive, Express, PitStop,
    Parking, ParkingArt, CoffeeShop, CoffeeDeck, CoffeeRush, coffeePrompt,
    SpeedTrap, Sardines, Union,
  })`).runInContext(context);
};
