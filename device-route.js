// Pick an edition once, before rendering. Window size alone can't identify a phone.
(() => {
  if (location.protocol === 'file:') return;
  const params = new URLSearchParams(location.search);
  const {userAgent, userAgentData, platform, maxTouchPoints} = navigator;
  const iPad = platform === 'MacIntel' && maxTouchPoints > 1;
  const mobileDevice = userAgentData?.mobile === true || iPad ||
    /Android|iPhone|iPod|iPad|Mobile|Silk\/|Kindle/i.test(userAgent);
  // Some phone browsers request desktop pages and omit the mobile identifier.
  const smallTouchScreen = maxTouchPoints > 0 && !/Windows|CrOS/i.test(userAgent) &&
    Math.min(screen.width, screen.height) <= 600 &&
    matchMedia('(pointer: coarse) and (hover: none)').matches;
  const useMobile = !params.has('desktop') &&
    (params.has('mobile') || mobileDevice || smallTouchScreen);
  const onMobile = document.currentScript.dataset.edition === 'mobile';
  if (useMobile === onMobile) return;

  const base = onMobile
    ? location.pathname.replace(/mobile(?:\/index\.html|\/)?$/, '')
    : location.pathname.replace(/index\.html$/, '');
  let hash = location.hash;
  if (useMobile && (hash === '#cover' || hash === '#chapter8')) hash = '#home';
  if (!useMobile && hash === '#home') hash = '#cover';
  const target = new URL(location.href);
  target.pathname = base + (useMobile ? 'mobile' : '');
  target.hash = hash;
  if (target.href !== location.href) location.replace(target.href);
})();
