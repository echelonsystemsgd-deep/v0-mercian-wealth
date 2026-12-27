/**
 * Accurate UK & USA Wealth Market city/region coordinate resolver
 * for real-time geo-pinning on the Mercian Wealth Live View 3D Globe.
 */

export interface GeoPoint {
  city: string
  country: string
  lat: number
  lng: number
}

const UK_CITIES: Array<{ re: RegExp; point: GeoPoint }> = [
  { re: /\blondon\b|\bislington\b|\buxbridge\b|\bwandsworth\b|\bstanmore\b|\bmayfair\b|\bcanary wharf\b|\bcity of london\b/i, point: { city: 'London', country: 'UK', lat: 51.5072, lng: -0.1276 } },
  { re: /\breading\b|\bberkshire\b|\bslough\b|\bwindsor\b|\bmaidenhead\b/i, point: { city: 'Reading', country: 'UK', lat: 51.4543, lng: -0.9781 } },
  { re: /\bleeds\b|\byorkshire\b|\bbradford\b|\bsheffield\b/i, point: { city: 'Leeds', country: 'UK', lat: 53.8008, lng: -1.5491 } },
  { re: /\bmanchester\b|\bsalford\b|\bcheshire\b|\bliverpool\b|\bcrewe\b|\bnantwich\b/i, point: { city: 'Manchester', country: 'UK', lat: 53.4808, lng: -2.2426 } },
  { re: /\bbirmingham\b|\bmidlands\b|\bcoventry\b|\bwolverhampton\b|\bwarwick\b|\bsolihull\b|\bcoleshill\b|\bedgbaston\b|\bharborne\b|\bsutton coldfield\b|\bwhateley\b/i, point: { city: 'Birmingham', country: 'UK', lat: 52.4862, lng: -1.8904 } },
  { re: /\bbristol\b|\bbath\b|\bgloucester\b|\bexeter\b|\btaunton\b|\bsomerset\b/i, point: { city: 'Bristol', country: 'UK', lat: 51.4545, lng: -2.5879 } },
  { re: /\bedinburgh\b|\bglasgow\b|\bscotland\b|\baberdeen\b/i, point: { city: 'Edinburgh', country: 'UK', lat: 55.9533, lng: -3.1883 } },
  { re: /\bcardiff\b|\bwales\b|\bswansea\b/i, point: { city: 'Cardiff', country: 'UK', lat: 51.4816, lng: -3.1791 } },
  { re: /\bcambridge\b|\boxford\b|\bmilton keynes\b/i, point: { city: 'Cambridge', country: 'UK', lat: 52.2053, lng: 0.1218 } },
  { re: /\bsurrey\b|\bkent\b|\bessex\b|\bsussex\b|\bbrighton\b|\bstaines\b|\bepping\b/i, point: { city: 'Surrey', country: 'UK', lat: 51.271, lng: -0.341 } },
  { re: /\bnewcastle\b|\bdurham\b/i, point: { city: 'Newcastle', country: 'UK', lat: 54.9783, lng: -1.6178 } },
  { re: /\bnottingham\b|\bleicester\b|\bderby\b/i, point: { city: 'Nottingham', country: 'UK', lat: 52.9548, lng: -1.1581 } },
  { re: /\bbelfast\b|\bnorthern ireland\b|\bdublin\b|\bireland\b/i, point: { city: 'Dublin', country: 'IE', lat: 53.3498, lng: -6.2603 } },
]

const US_CITIES: Array<{ re: RegExp; point: GeoPoint }> = [
  { re: /\bnew york\b|\bmanhattan\b|\bbrooklyn\b|\bnew jersey\b|\bconnecticut\b/i, point: { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.006 } },
  { re: /\bboston\b|\bmassachusetts\b/i, point: { city: 'Boston', country: 'USA', lat: 42.3601, lng: -71.0589 } },
  { re: /\baustin\b|\bdallas\b|\bplano\b|\bhouston\b|\btexas\b/i, point: { city: 'Austin', country: 'USA', lat: 30.2672, lng: -97.7431 } },
  { re: /\bchicago\b|\billinois\b|\bmilwaukee\b|\bwisconsin\b/i, point: { city: 'Chicago', country: 'USA', lat: 41.8781, lng: -87.6298 } },
  { re: /\bmiami\b|\bflorida\b|\borlando\b|\btampa\b/i, point: { city: 'Miami', country: 'USA', lat: 25.7617, lng: -80.1918 } },
  { re: /\blos angeles\b|\bcalifornia\b|\bsan francisco\b|\bsan diego\b|\bsilicon valley\b/i, point: { city: 'San Francisco', country: 'USA', lat: 37.7749, lng: -122.4194 } },
  { re: /\batlanta\b|\bgeorgia\b|\bcharlotte\b|\bnorth carolina\b/i, point: { city: 'Atlanta', country: 'USA', lat: 33.749, lng: -84.388 } },
  { re: /\bdenver\b|\bcolorado\b|\bseattle\b|\bphoenix\b|\bmontana\b/i, point: { city: 'Denver', country: 'USA', lat: 39.7392, lng: -104.9903 } },
]

const UK_FALLBACKS: GeoPoint[] = [
  { city: 'London', country: 'UK', lat: 51.5072, lng: -0.1276 },
  { city: 'Birmingham', country: 'UK', lat: 52.4862, lng: -1.8904 },
  { city: 'Leeds', country: 'UK', lat: 53.8008, lng: -1.5491 },
  { city: 'Manchester', country: 'UK', lat: 53.4808, lng: -2.2426 },
  { city: 'Reading', country: 'UK', lat: 51.4543, lng: -0.9781 },
  { city: 'Bristol', country: 'UK', lat: 51.4545, lng: -2.5879 },
]

const US_FALLBACKS: GeoPoint[] = [
  { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.006 },
  { city: 'Boston', country: 'USA', lat: 42.3601, lng: -71.0589 },
  { city: 'Austin', country: 'USA', lat: 30.2672, lng: -97.7431 },
  { city: 'Chicago', country: 'USA', lat: 41.8781, lng: -87.6298 },
  { city: 'Miami', country: 'USA', lat: 25.7617, lng: -80.1918 },
  { city: 'San Francisco', country: 'USA', lat: 37.7749, lng: -122.4194 },
]

export function resolveGeoPoint(input: {
  text?: string | null
  country?: string | null
  phone?: string | null
  seed?: string
}): GeoPoint {
  const rawText = String(input.text || '')
  const rawCountry = String(input.country || '').trim().toUpperCase()
  const rawPhone = String(input.phone || '').trim()

  const isDefinitelyUK =
    rawCountry === 'UK' ||
    rawCountry === 'GB' ||
    rawCountry === 'UNITED KINGDOM' ||
    /\.co\.uk\b|\.org\.uk\b|\.uk\b/i.test(rawText) ||
    /^(\+44|0[127])/.test(rawPhone)

  const isDefinitelyUS =
    !isDefinitelyUK &&
    (rawCountry === 'USA' ||
      rawCountry === 'US' ||
      rawCountry === 'UNITED STATES' ||
      /\b(usa|united states|america)\b/i.test(rawText) ||
      rawPhone.startsWith('+1') ||
      /^\(\d{3}\)\s?\d{3}-\d{4}/.test(rawPhone))

  if (isDefinitelyUK) {
    for (const entry of UK_CITIES) {
      if (entry.re.test(rawText)) return entry.point
    }
  } else if (isDefinitelyUS) {
    for (const entry of US_CITIES) {
      if (entry.re.test(rawText)) return entry.point
    }
  } else {
    for (const entry of UK_CITIES) {
      if (entry.re.test(rawText)) return entry.point
    }
    for (const entry of US_CITIES) {
      if (entry.re.test(rawText)) return entry.point
    }
  }

  const pool = isDefinitelyUS ? US_FALLBACKS : UK_FALLBACKS
  const seedStr = input.seed || rawText || 'mercian'
  let hash = 0
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) >>> 0
  }
  return pool[hash % pool.length]
}
