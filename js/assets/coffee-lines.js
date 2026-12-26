'use strict';

const CoffeeLines = {
  menu: [
    'DOUBLE DOUBLE',
    'LARGE REGULAR',
    'TRIPLE TRIPLE',
    'ICED COFFEE',
    'FRENCH VANILLA',
    'BREAKFAST SANDWICH',
    'TEN DONUT HOLES',
    'EXTRA LARGE SMALL COFFEE',
    'HOT ICED COFFEE',
    'DECAF ESPRESSO',
    '47 DONUT HOLES',
    'COFFEE WITH NO COFFEE',
    'SIX CREAM NINE SUGAR',
    'ONE INDIVIDUAL ICE CUBE',
    "YESTERDAY'S BAGEL",
    'EMOTIONAL SUPPORT MUFFIN',
    'FAMILY-SIZED HASH BROWN',
    'THE USUAL ON A FIRST VISIT',
    'BRAMPTON BREAKFAST',
    'MARKHAM MORNING RUSH',
    'MISSISSAUGA MEGA MEAL',
    'SCARBOROUGH SPECIAL',
    'BAY STREET EXPENSE ACCOUNT',
    '401 SURVIVAL KIT',
    'VAUGHAN MILLS SHOPPING FUEL',
    'PEARSON AIRPORT COFFEE',
  ],
  prizes: [
    'FREE COFFEE',
    'FREE DONUT',
    'OFFICE HERO',
    'GAS MONEY',
    'HIGHWAY MIRACLE',
    'GOLDEN CUP',
    'GRAND PRIZE',
  ],
  greeting: 'NEXT IN LINE!',
  greg: ['WE ARE ONE EMPLOYEE.', 'DO NOT COUNT US.', 'GREG IS A PRO.'],
  shifts: [
    'MORNING SHIFT',
    'BREAKFAST RUSH',
    'UNDERSTAFFED',
    'MANAGER CALLED IN',
    'FRANCHISE COLLAPSE',
  ],

  cards: {
    order: {
      cue: 'ORDER UP!', hint: 'COPY THE ARROWS FAST',
      win: 'THEY SPEAK DRIVE-THRU!', loss: 'GRAVY IN A CUP.',
    },
    tip: {
      cue: 'TIP THE LEAST!', hint: 'PICK LOWEST TIP',
      win: 'RENT MONEY SAVED!', loss: 'THE CASHIER RETIRED.',
    },
    catch: {
      cue: 'CATCH BOTH!', hint: '← → AIM FOR SHADOWS',
      win: 'STICK THE LANDING!', loss: 'LAP LATTE!',
    },
    brake: {
      cue: 'BRAKE!', hint: 'SPACE IN STRIPES',
      win: 'PERFECTLY PARALLEL!', loss: 'BUMPER ESPRESSO!',
    },
    pay: {
      cue: 'CARD DECLINED!', hint: 'TAP SPACE X5',
      win: 'THE BANK CAVED!', loss: 'TERMINAL ATE YOUR CARD.',
    },
    reverse: {
      cue: 'BACK IT UP!', hint: 'HOLD ↓',
      win: 'CLEAR BY A BAGEL!', loss: 'MINIVAN KISS!',
    },
    lid: {
      cue: "WHERE'S MY LID?", hint: 'SPACE IN STRIPES',
      win: 'SEALED WITH A CLICK!', loss: 'COFFEE FOUNTAIN!',
    },
    match: {
      cue: "THAT'S NOT MINE!", hint: 'MATCH THE DRINK',
      win: 'THAT ONE IS YOURS!', loss: "SOMEONE ELSE'S DECAF.",
    },
    upsell: {
      cue: 'DECLINE THE UPSELL!', hint: 'COPY EACH NO ARROW',
      win: 'NOT EVEN A HASH BROWN!', loss: 'BREAKFAST FOR TWELVE.',
    },
    coins: {
      cue: 'EXACT CHANGE!', hint: 'COUNT CHANGE WITH 2 COINS',
      win: 'EXACTLY CANADIAN!', loss: 'COUNTING OUT NICKELS...',
    },
    rim: {
      cue: 'ROLL THE RIM!', hint: 'SPACE IN STRIPES',
      win: 'WINNER!', loss: 'PLEASE BUY AGAIN.',
    },
    balance: {
      cue: 'BALANCE IT!', hint: '← → CENTRE THE NEEDLE',
      win: 'STEADY', loss: 'FOUR DRINKS. ONE LAP.',
    },
    sugar: {
      cue: 'TOO MUCH SUGAR!', hint: 'HOLD SPACE',
      win: 'JUST SIX SUGARS!', loss: 'SUGAR WITH A HINT OF COFFEE.',
    },
    stir: {
      cue: 'STIR IT!', hint: 'TAP ← → ← → ← →',
      win: 'WHIRLPOOL APPROVED!', loss: 'SUGAR ICEBERG.',
    },
    swap: {
      cue: 'CUP SWAP!', hint: 'FOLLOW THE STAR',
      win: 'FOUND YOUR CAFFEINE!', loss: 'DECAF. AGAIN.',
    },
    brace: {
      cue: 'BRACE!', hint: 'HOLD SPACE',
      win: 'SUSPENSION OPTIONAL!', loss: 'WINDSHIELD LATTE!',
    },
    pass: {
      cue: 'PASS THE COFFEE!', hint: 'HOLD SPACE',
      win: 'HANDOFF COMPLETE!', loss: 'PASSENGER WEARS IT.',
    },
    wallet: {
      cue: 'SAVE YOUR WALLET!', hint: 'HOLD SPACE',
      win: 'PAWS OFF MY PAYCHEQUE!', loss: 'RACCOON POCKETS $2.',
    },
    dodge: {
      cue: 'DODGE THE RECEIPT!', hint: '← → FIND THE GAP',
      win: 'PAPERLESS AT LAST!', loss: 'BURIED IN PAPERWORK.',
    },
    donut: {
      cue: 'LAST DONUT!', hint: 'WAIT FOR OPEN',
      win: 'THE LAST ONE IS YOURS!', loss: 'HE ATE IT. FULL EYE CONTACT.',
    },
    heist: {
      cue: 'RACCOON HEIST!', hint: 'FOLLOW THE WALLET',
      win: 'WALLET RECOVERED!', loss: 'THE PERFECT CRIME.',
    },
    office: {
      cue: 'OFFICE ORDER!', hint: '← → CENTRE THE NEEDLE',
      win: 'STEADY', loss: 'HR WOULD LIKE A WORD.',
    },
    goose: {
      cue: 'THE GOOSE!', hint: 'SPACE IN STRIPES',
      win: 'HONK DENIED!', loss: 'HONK IF YOU LOVE LAUNDRY.',
    },
    mobile: {
      cue: 'MOBILE ORDER!', hint: '← BUY   → WAIT',
      win: 'YOUR ORDER IS HERE!', loss: '',
    },
    machine: {
      cue: 'BROKEN MACHINE!', hint: 'HOLD SPACE TO FILL',
      win: 'PRESSURE UNDER CONTROL!', loss: 'HALF A COFFEE. FULL PRICE.',
    },
  },
};
