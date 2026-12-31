let sequence = 0;

export function createId(prefix: string) {
  sequence += 1;
  return `${prefix}-${sequence}`;
}

export function nowIso() {
  return new Date().toISOString();
}
