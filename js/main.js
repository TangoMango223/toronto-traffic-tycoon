'use strict';

// Classic deferred scripts let the game run directly from a local file.
(() => {
  // Specs 012 and 015. The full lineup still uses the mobile notice.
  const threeGameFocus = true;
  const android = navigator.userAgentData?.platform === 'Android' || /Android/i.test(navigator.userAgent);
  const androidPlay = android && threeGameFocus;
  const mobile = navigator.userAgentData?.mobile || /iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const iPadDesktopMode = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const smallTouchScreen = matchMedia('(pointer: coarse) and (hover: none)').matches &&
    Math.min(screen.width, screen.height) <= 600;
  if (!androidPlay && (android || mobile || iPadDesktopMode || smallTouchScreen)) {
    document.body.replaceChildren(document.getElementById('mobileNotice').content);
    return;
  }

  const input = createInput(androidPlay);
  const game = createGame(input, { threeGameFocus });
  const menus = input.bind(game);
  const graphics = createGraphics(
    document.getElementById('world'),
    document.getElementById('display'),
  );
  const sprites = createSprites(graphics);
  const looks = createLooks(graphics, sprites, game.state);
  looks.sync();
  const scene = createScene(graphics, sprites, game.state);
  const hud = createInterface(graphics, game, input, menus, looks);

  const field = document.getElementById('playfield');
  const mobileScreen = androidPlay ? bindAndroidScreen(game) : null;
  let title, density;
  function resize() {
    title = game.state.mode === 'title';
    density = devicePixelRatio;
    if (mobileScreen?.update()) return;
    const view = graphics.resize(title, density, androidPlay ? field : null);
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
    if (game.state.mode !== 'pause') {
      animationTime += dt;
    }
    if (game.state.mode === 'play') {
      for (let i = 0; i < physicsSteps; i++) {
        game.advance(dt / physicsSteps);
      }
    }
    looks.sync();
    if (title !== (game.state.mode === 'title') || (title && density !== devicePixelRatio)) {
      resize();
    }
    scene.render(animationTime);
    hud.render();
    requestAnimationFrame(loop);
  }
  if (androidPlay) new ResizeObserver(resize).observe(field);
  else addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);
})();
