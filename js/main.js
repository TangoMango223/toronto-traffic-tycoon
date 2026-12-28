'use strict';

// Classic deferred scripts let the game run directly from a local file.
(() => {
  // Specs 012, 015 and 016. The full lineup still uses the mobile notice.
  const threeGameFocus = true;
  const android = navigator.userAgentData?.platform === 'Android' || /Android/i.test(navigator.userAgent);
  const iPadDesktopMode = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const apple = iPadDesktopMode || /iPhone|iPad/i.test(navigator.userAgent);
  const mobilePlay = threeGameFocus && (android || apple);
  const otherMobile = navigator.userAgentData?.mobile || /iPod|Mobile/i.test(navigator.userAgent);
  const smallTouchScreen = matchMedia('(pointer: coarse) and (hover: none)').matches &&
    Math.min(screen.width, screen.height) <= 600;
  if (!mobilePlay && (android || apple || otherMobile || smallTouchScreen)) {
    document.body.replaceChildren(document.getElementById('mobileNotice').content);
    return;
  }

  const input = createInput(mobilePlay);
  const game = createGame(input, { threeGameFocus });
  const menus = input.bind(game);
  const graphics = createGraphics(
    document.getElementById('world'),
    document.getElementById('display'),
  );
  const sprites = createSprites(graphics);
  const looks = createLooks(graphics, sprites, game.state);
  looks.sync();
  // Spec 019 comparison. Read once at launch and never save it with a replay.
  const alignTraffic = threeGameFocus && location.hash === '#401-motion';
  const scene = createScene(graphics, sprites, game.state, { alignTraffic });
  const hud = createInterface(graphics, game, input, menus, looks);

  const field = document.getElementById('playfield');
  const mobileScreen = mobilePlay ? bindMobileScreen(game, apple) : null;
  let title, density, resizePending = false;
  function resize() {
    title = game.state.mode === 'title';
    density = devicePixelRatio;
    resizePending = false;
    const view = graphics.resize(title, density, mobilePlay ? field : null);
    scene.resize(view);
    hud.resize(view);
  }
  let last = performance.now();
  let animationTime = 0;
  const physicsSteps = 6;
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (mobileScreen?.blocked) {
      requestAnimationFrame(loop);
      return;
    }
    if (game.state.mode === 'play') {
      // Recheck the phase at each substep, including the end of instructions.
      for (let i = 0; i < physicsSteps; i++) {
        const step = Difficulty.seconds(game.state, dt / physicsSteps);
        animationTime += step;
        game.advance(step);
      }
    } else {
      animationTime += Difficulty.seconds(game.state, dt);
    }
    looks.sync();
    if (resizePending || title !== (game.state.mode === 'title') || (title && density !== devicePixelRatio)) {
      resize();
    }
    scene.render(animationTime);
    hud.render();
    requestAnimationFrame(loop);
  }
  if (mobileScreen) {
    // Changing canvas dimensions clears both layers. Resize with the next paint
    // so moving Safari bars never leave an empty frame between draws.
    function requestResize() {
      mobileScreen.update();
      resizePending = true;
    }
    new ResizeObserver(requestResize).observe(field);
    addEventListener('resize', requestResize);
    requestResize();
  } else {
    addEventListener('resize', resize);
    resize();
  }
  requestAnimationFrame(loop);
})();
