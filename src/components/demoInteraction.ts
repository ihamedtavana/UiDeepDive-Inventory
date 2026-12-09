export function isDemoControl(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('[data-demo-controls]'))
}
