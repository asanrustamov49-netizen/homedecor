/** A full page load drops everything the browser rendered for a guest. */
export function openPage(locale: string, path: string) {
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/${locale}${path}`);
}
