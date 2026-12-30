// The weather at base camp, this hour, beside "Naggar" in the top bar.
// Source: MET Norway Locationforecast (api.met.no), CC BY 4.0. A forecast model, not a gauge at camp.
// If anything fails the bar simply stays as it was.
(() => {
  const spot = document.querySelector('.bar-side.l');
  if (!spot || !spot.offsetParent || !window.fetch) return;   // the bar is not shown on small screens
  const URL_ = 'https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=32.1128&lon=77.1647&altitude=1650';
  const WORDS = { clearsky: 'clear sky', fair: 'mostly clear', partlycloudy: 'partly cloudy', cloudy: 'cloudy', fog: 'fog' };
  const words = code => {
    const c = code.replace(/_(day|night|polartwilight)$/, '');
    if (WORDS[c]) return WORDS[c];
    const kind = c.includes('sleet') ? 'sleet' : c.includes('snow') ? 'snow' : 'rain';
    if (c.includes('thunder')) return 'thunderstorms';
    return (c.startsWith('light') ? 'light ' : c.startsWith('heavy') ? 'heavy ' : '') + kind + (c.includes('showers') ? ' showers' : '');
  };
  const paint = data => {
    // the forecast is hour by hour: take the hour we are in, never one long past
    const now = Date.now();
    const hour = data.properties.timeseries.filter(t => Date.parse(t.time) <= now).pop();
    if (!hour || now - Date.parse(hour.time) > 3 * 36e5 || !hour.data.next_1_hours) return;
    const temp = Math.round(hour.data.instant.details.air_temperature);
    const link = document.createElement('a');
    link.href = 'https://www.met.no/en';
    link.target = '_blank';
    link.rel = 'noopener';
    link.style.cssText = 'color:inherit;text-decoration:none';
    link.title = 'Forecast for this hour at base camp. Weather data: MET Norway';
    link.textContent = `${temp}°C, ${words(hour.data.next_1_hours.summary.symbol_code)} · MET Norway`;
    spot.append(' · ', link);
  };
  const KEY = 'un-weather';
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    if (kept && Date.now() - kept.at < 36e5) return paint(kept.data);
  } catch { /* no storage, or an old entry: ask again */ }
  fetch(URL_).then(r => r.ok ? r.json() : Promise.reject()).then(data => {
    paint(data);
    try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data: { properties: { timeseries: data.properties.timeseries.slice(0, 12) } } })); } catch { /* storage full or blocked */ }
  }).catch(() => {});
})();
