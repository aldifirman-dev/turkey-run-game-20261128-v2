const KEYS = new Set([
  'arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'a', 'd', 'w', 's', 'p', 'm', 'r', 'enter',
]);

function normalizedKey(key) {
  return key === ' ' ? 'space' : key.toLowerCase();
}

export function createInput(canvas) {
  const held = new Set();
  const tapped = new Set();
  let click = null;
  const keydown = (event) => {
    const key = normalizedKey(event.key);
    if (KEYS.has(event.key.toLowerCase())) event.preventDefault();
    if (!held.has(key)) tapped.add(key);
    held.add(key);
  };
  const keyup = (event) => held.delete(normalizedKey(event.key));
  const blur = () => held.clear();
  const pointer = (event) => {
    const bounds = canvas.getBoundingClientRect();
    click = {
      x: (event.clientX - bounds.left) * 1280 / bounds.width,
      y: (event.clientY - bounds.top) * 720 / bounds.height,
    };
  };
  window.addEventListener('keydown', keydown);
  window.addEventListener('keyup', keyup);
  window.addEventListener('blur', blur);
  canvas.addEventListener('pointerdown', pointer);

  return {
    held(...keys) { return keys.some((key) => held.has(normalizedKey(key))); },
    take(...keys) {
      for (const key of keys) {
        const normalized = normalizedKey(key);
        if (tapped.has(normalized)) {
          tapped.delete(normalized);
          return true;
        }
      }
      return false;
    },
    takeClick() {
      const current = click;
      click = null;
      return current;
    },
  };
}
