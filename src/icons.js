const paths = {
  mute: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
  sound: '<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15.5 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14"/>',
  info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.8M12 7.2v.3" stroke-width="2.3"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  play: '<path fill="currentColor" d="m6 4 13 8-13 8z"/>',
  pause: '<path fill="currentColor" d="M5.5 4h4v16h-4zm9 0h4v16h-4z"/>',
  trophy:
    '<path d="M7.3 5H2.5q0 8.6 7 8.6M16.7 5h4.8q0 8.6-7 8.6M12 15v4m-5 2h10m-8-1h6"/><path fill="currentColor" d="M6.5 2.5h11c0 8-1.2 13-5.5 13s-5.5-5-5.5-13Z"/>',
  rotate:
    '<path d="M7.2 5.3C3.5 6.1 1 8 1 10.2 1 13.5 6 16 12 16s11-2.5 11-5.8c0-2.2-2.5-4.1-6.2-4.9M9.8 12.8 13 16l-3.2 3.2"/>',
  camera:
    '<path d="M2 8q0-1.5 1.5-1.5H7L9 4h6l2 2.5h3.5Q22 6.5 22 8v10q0 1.5-1.5 1.5h-17Q2 19.5 2 18z"/><circle cx="12" cy="12.5" r="4"/>',
  reset: '<path d="M3.5 10A8.5 8.5 0 1 1 5 17M3.5 4.5V10H9"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  exit: '<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  crown: '<path d="m2 6 5 4 5-7 5 7 5-4-3 12H5Zm4 15h12"/>',
}

export function icon(key) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg>`
}
