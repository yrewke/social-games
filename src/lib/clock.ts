/**
 * Server clock minus this device's clock, from the HTTP Date header of the
 * site's own host. Phones drift by minutes; turn timers must not. Accurate to
 * about a second, which is all a turn timer needs. Falls back to 0.
 */
export async function serverClockOffset(): Promise<number> {
  try {
    const sent = Date.now();
    const origin = typeof location === 'undefined' ? 'https://social-games.pages.dev' : location.origin;
    const res = await fetch(origin + '/', { method: 'HEAD', cache: 'no-store' });
    const received = Date.now();
    const server = Date.parse(res.headers.get('date') ?? '');
    return Number.isNaN(server) ? 0 : server + 500 - (sent + received) / 2;
  } catch {
    return 0;
  }
}
