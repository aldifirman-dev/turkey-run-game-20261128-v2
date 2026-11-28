export function seededRandom(seed = 1) {
  let value = Number(seed) >>> 0;
  if (!value) value = 0x6d2b79f5;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function between(random, min, max) {
  return min + random() * (max - min);
}
