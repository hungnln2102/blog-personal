export function handleSpotlightMove(event, enableTilt = false) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  el.style.setProperty('--mx', `${x}px`);
  el.style.setProperty('--my', `${y}px`);

  if (enableTilt && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rx = ((y / rect.height) - 0.5) * -5;
    const ry = ((x / rect.width) - 0.5) * 5;
    el.style.transform = `perspective(980px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  }
}

export function handleSpotlightLeave(event) {
  event.currentTarget.style.transform = '';
}
