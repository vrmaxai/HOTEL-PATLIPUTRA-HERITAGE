import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 480;          // 2 to 8 lines ke liye exact token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Hotel Patliputra Heritage, Patliputra Colony, Patna)
   Verified Address: Plot No. 286, Road No. 3E, Near Pensioner Bhawan,
                     New Patliputra Colony, Patliputra Colony, Patna, Bihar 800013
   Verified Phone: +91 82109 59366 | Rating: 4.6★ | 11+ Years in Business
   Specialties & Services Analyzed from Google Profile & Services List:
   1. Weddings & Receptions (100 to 400 Guests):
      - Marriage ceremonies, wedding receptions, indoor banquet hall,
        open lawn functions, bungalow-style event space & custom decorations
   2. Pre-Wedding & Family Ceremonies:
      - Haldi ceremony, Mehndi ceremony, Sangeet ceremony, Tilak ceremony,
        Ring / Engagement ceremony, Birthday parties & Anniversary celebrations
   3. Hotel Stay & Group Homestay (Up to 100 Persons):
      - Clean, comfortable AC rooms, family & wedding guest homestay,
        24-hour front desk, free Wi-Fi & free on-site parking
   4. Corporate Events & Conferences:
      - Business meetings, corporate functions, conferences & symposiums
   5. Catering, Quality Food & Polite Hospitality:
      - Warm, tasty food & appetising menu, neat stage/lighting decor,
        good sound setup & polite, cooperative staff behaviour
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Hotel Patliputra Heritage team';
const SHOP_WORD = 'hotel, banquet hall and wedding event venue';
const PRODUCT_WORD = 'a wedding, reception, Haldi/Mehndi/Sangeet/Tilak ceremony, birthday party, corporate event or comfortable hotel stay';

// Event, Banquet & Stay Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'wedding|marriage|reception|banquet|open lawn|bungalow|lawn',            w: 10, variants: [['Wedding & Reception Venue', 5], ['Open Lawn & Bungalow Event', 4], ['Banquet Hall Booking', 4]] },
  { n: 'haldi|mehndi|mehendi|sangeet|tilak|ring|engagement',                    w: 10, variants: [['Haldi, Mehndi & Sangeet Ceremony', 5], ['Tilak & Ring Ceremony', 4]] },
  { n: 'stay|room|rooms|homestay|hotel|ac room|guest',                          w: 9,  variants: [['Comfortable AC Hotel Stay', 5], ['Family & Wedding Group Homestay', 4]] },
  { n: 'birthday|anniversary|family function|party|celebration|gathering',      w: 8,  variants: [['Birthday & Anniversary Party', 4], ['Private Family Gathering', 3]] },
  { n: 'corporate|conference|meeting|business|symposium',                       w: 7,  variants: [['Corporate Event & Conference', 4], ['Business Meeting Venue', 2]] },
  { n: 'food|catering|decoration|decor|lighting|sound|staff',                   w: 8,  variants: [['Quality Food & Catering', 4], ['Custom Decorations & Lighting', 3]] },
];

// Dedicated Local SEO Keywords covering Patliputra Colony, New Patliputra Colony, Anandpuri & Patna
const SEO_KEYWORDS = [
  'best event venue in Patliputra Colony Patna',
  'Hotel Patliputra Heritage Patna',
  'best banquet hall in Patliputra Colony Patna',
  'wedding venue in New Patliputra Colony Patna',
  'open lawn wedding venue in Patna Bihar',
  'party hall in Patliputra Colony Patna',
  'affordable banquet hall in Patna',
  'hotel near Patliputra Colony Patna',
  'engagement and ring ceremony venue in Patna',
  'birthday party hall in New Patliputra Colony',
  'Haldi Mehndi and Sangeet venue in Patna',
  'banquet hall near Anandpuri Patna',
  'corporate event and conference venue in Patna',
  'homestay and wedding accommodation in Patliputra Colony',
  'reception and marriage hall in Patna Bihar',
  'family function venue in New Patliputra Colony Patna',
  'comfortable budget hotel in Patliputra Colony Patna',
  'best celebration venue in Patliputra Patna 800013',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — covering 100% of Hotel, Banquet, Lawn & Event Services
const TOPICS = {
  location: {
    id: 'location',
    text: 'the prime Patna location: conveniently situated on Road No. 3E near Pensioner Bhawan in New Patliputra Colony, Patliputra Colony, Patna — very easy for guests coming from Boring Road or Anandpuri',
    must: /patna|patliputra|new patliputra|anandpuri|boring road|bihar|800013|location|easy to find|reach|colony|area/i,
  },
  wedding_reception: {
    id: 'wedding_reception',
    text: 'weddings and receptions (100 to 400 guests): spacious open lawn, bungalow-style charm and indoor banquet hall that handle weddings and receptions smoothly with neat arrangements',
    must: /wedding|marriage|shaadi|reception|banquet|lawn|open lawn|bungalow|guest|guests|venue|hall|function/i,
  },
  prewedding_ceremonies: {
    id: 'prewedding_ceremonies',
    text: 'Haldi, Mehndi, Sangeet, Tilak and Ring ceremonies: vibrant, well-decorated setup ideal for pre-wedding rituals and engagement functions with family and friends',
    must: /haldi|mehndi|mehendi|sangeet|tilak|ring|engagement|ceremony|ritual|pre-wedding|celebration/i,
  },
  hotel_homestay: {
    id: 'hotel_homestay',
    text: 'comfortable hotel stay and wedding homestay: clean, fresh AC rooms and group accommodation (up to 100 persons) so outstation relatives and travellers stay comfortably under one roof',
    must: /stay|room|rooms|ac|homestay|hotel|clean|spotless|fresh|comfortable|bed|relatives|accommodation/i,
  },
  birthday_family_party: {
    id: 'birthday_family_party',
    text: 'birthday parties, anniversaries and family gatherings: warm, private celebration space with nice lighting, sound system and relaxed vibe for small and mid-sized gatherings',
    must: /birthday|anniversary|party|family|gathering|celebration|small|private|kids|friends|enjoy/i,
  },
  corporate_events: {
    id: 'corporate_events',
    text: 'corporate events, meetings and conferences: well-managed hall space, clear sound setup and punctual lunch/tea coordination for corporate functions and symposiums',
    must: /corporate|conference|meeting|business|symposium|seminar|office|team|managed|professional/i,
  },
  food_catering: {
    id: 'food_catering',
    text: 'quality food and warm catering: tasty, freshly prepared dishes served warm with neat counter service that guests genuinely appreciated',
    must: /food|catering|taste|tasty|warm|fresh|dinner|lunch|breakfast|menu|delicious|khana|khaana|served/i,
  },
  decor_ambience: {
    id: 'decor_ambience',
    text: 'custom decorations, lighting and heritage ambience: pretty floral/stage decor, warm lighting and a welcoming bungalow-and-lawn look that photographs beautifully',
    must: /decor|decoration|decorations|lighting|light|stage|sound|ambience|ambiance|beautiful|heritage|setup|vibe/i,
  },
  staff_hospitality: {
    id: 'staff_hospitality',
    text: 'polite staff behaviour and smooth service: courteous, attentive team that stays eager to help guests during both stays and big functions',
    must: /staff|team|owner|manager|behav|polite|friendly|helpful|cooperative|service|hospitality|support|attentive/i,
  },
  parking_facilities: {
    id: 'parking_facilities',
    text: 'convenient facilities: free on-site parking, free Wi-Fi, 24-hour front desk support and clean, secure premises for families',
    must: /parking|wifi|wi-fi|24|front desk|safe|secure|clean|facility|facilities|convenient/i,
  },
  value_pricing: {
    id: 'value_pricing',
    text: 'affordable and worthwhile pricing: fair, transparent rates for both room stays and event/banquet bookings in Patliputra Colony (do not mention exact rupee amounts)',
    must: /price|pricing|rate|rates|affordable|budget|reasonable|fair|value|worth|pocket|cost/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted repeat venue in Patna: our family has hosted functions or stayed here before too and would gladly choose Hotel Patliputra Heritage again',
    must: /again|regular|earlier|always|repeat|family|recommend|next|trust|trusted|satisfied/i,
  },
};

// Frontend hotel-patliputra-heritage/app/page.js ke exact chip labels (bilkul same rahenge)
const CHIPS = {
  'Weddings & Receptions': {
    id: 'chip_weddings',
    text: 'spacious wedding and reception venue for 100 to 400 guests with smooth event management',
    must: /wedding|marriage|shaadi|reception|venue|banquet|hall|guest|guests/i,
  },
  'Open Lawn & Bungalow': {
    id: 'chip_lawn',
    text: 'charming open lawn and bungalow-style event space for outdoor and indoor celebrations',
    must: /lawn|open lawn|bungalow|outdoor|indoor|space|ambience|ambiance|venue/i,
  },
  'Haldi, Mehndi & Sangeet': {
    id: 'chip_prewedding',
    text: 'vibrant arrangements for Haldi, Mehndi, Sangeet, Tilak and Ring ceremonies',
    must: /haldi|mehndi|mehendi|sangeet|tilak|ring|engagement|ceremony/i,
  },
  'Hotel Stay & Homestay': {
    id: 'chip_stay',
    text: 'clean, comfortable AC rooms and group homestay accommodation for families and wedding guests',
    must: /stay|room|rooms|ac|homestay|hotel|clean|comfortable|accommodation/i,
  },
  'Birthday & Family Parties': {
    id: 'chip_party',
    text: 'private, welcoming party hall for birthday parties, anniversaries and family gatherings',
    must: /birthday|anniversary|party|family|gathering|celebration|private/i,
  },
  'Corporate & Conferences': {
    id: 'chip_corporate',
    text: 'organized hall space for corporate events, business meetings and conferences',
    must: /corporate|conference|meeting|business|symposium|office|event/i,
  },
  'Quality Food & Catering': {
    id: 'chip_food',
    text: 'delicious, freshly prepared food served warm with smooth catering service',
    must: /food|catering|taste|tasty|warm|fresh|dinner|lunch|menu|khana/i,
  },
  'Decor & Lighting': {
    id: 'chip_decor',
    text: 'pretty custom decorations, warm lighting and clear sound system for celebrations',
    must: /decor|decoration|decorations|lighting|light|stage|sound|beautiful/i,
  },
  'Polite Staff': {
    id: 'chip_staff',
    text: 'polite, attentive staff behaviour and helpful hospitality throughout the stay or event',
    must: /staff|team|behav|polite|friendly|helpful|cooperative|service|hospitality/i,
  },
  'Patliputra Colony Patna': {
    id: 'chip_location',
    text: 'prime, easy-to-reach location in New Patliputra Colony, Patliputra Colony, Patna',
    must: /patna|patliputra|new patliputra|anandpuri|bihar|location|colony|reach/i,
  },
};

const ALL_TOPICS = [
  'location', 'wedding_reception', 'prewedding_ceremonies', 'hotel_homestay',
  'birthday_family_party', 'corporate_events', 'food_catering', 'decor_ambience',
  'staff_hospitality', 'parking_facilities', 'value_pricing', 'repeat',
];

// Socio-Economic Class Matrix (Patna / Bihar families, wedding hosts, business travellers & guests)
const PERSONAS = [
  { id: 'wedding_host', cls: 'upper', text: 'a family host from Patna who organized a wedding, reception or Tilak/Ring ceremony for 200–350 guests here, warm, relieved and appreciative tone' },
  { id: 'prewedding_family', cls: 'upper', text: 'a sibling or relative who celebrated Haldi, Mehndi and Sangeet on the open lawn with family staying in the homestay rooms, upbeat and heartfelt' },
  { id: 'patna_local', cls: 'mass', text: 'a local resident from Patliputra Colony / Boring Road Patna, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'hotel_traveller', cls: 'middle', text: 'a traveller who stayed here for a few days on a personal or work trip to Patna, happy with the spotless AC rooms, safe feel and nice staff behaviour' },
  { id: 'birthday_host', cls: 'middle', text: 'a parent who hosted a child’s birthday party or family anniversary dinner here, pleased with the cosy decor, tasty food and fair budget' },
  { id: 'corporate_organiser', cls: 'upper', text: 'a corporate coordinator or academic organiser who hosted a business meeting or symposium here, crisp and impressed by punctual lunch and hall management' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense guest, few words, says only what mattered about stay, food and staff' },
  { id: 'wedding_guest', cls: 'middle', text: 'an outstation wedding guest who attended a function and stayed overnight at Hotel Patliputra Heritage, comfortable and satisfied tone' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like hotel, banquet, lawn, wedding, rooms, food, staff',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the occasion or stay you visited for (wedding, reception, Haldi/Sangeet, birthday party, corporate meeting or hotel stay)',
  'start with visiting New Patliputra Colony in Patna',
  'start with the comfortable AC rooms and warm staff behaviour',
  'start with the open lawn, bungalow ambience and pretty lighting decorations',
  'start with how tasty and warm the food was during the event',
  'start in the middle of a thought, casually',
  'start with how convenient it was to have both event venue and guest homestay together',
  'start with your plain verdict in your own words',
];

// Middle-Part Story Diversity: beech ka flow har review me alag rahe
const MIDDLE_FLOWS = [
  'mention how smoothly the open lawn and banquet hall accommodated all wedding or reception guests with pretty stage decor and lighting',
  'highlight how convenient the clean AC rooms and homestay setup were for outstation relatives attending Haldi, Mehndi, Sangeet or Tilak functions',
  'describe how warm, fresh and tasty the food was and how politely the staff looked after every guest',
  'talk about the peaceful Patliputra Colony surroundings, easy access for Patna guests and on-site parking',
  'focus on the fair, affordable pricing and well-organized management for a birthday party, family gathering or corporate meeting',
];

const ENDINGS = [
  'end with a small heartfelt thanks to the Hotel Patliputra Heritage team',
  'end by saying you would recommend this venue and hotel to families in Patna',
  'end by saying you will definitely book here again for future celebrations or stays',
  'end with a short plain remark about everyone leaving happy and satisfied',
  'end with one line about it being a dependable event venue and stay in Patliputra Colony',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You hosted a wedding and reception with open lawn decor and guest rooms.',
  'You celebrated a Haldi, Mehndi and Sangeet or Tilak ceremony here with family.',
  'You stayed in an AC room here for a few days during a Patna visit.',
  'You hosted a birthday party / anniversary gathering with dinner and lighting.',
  'You attended a corporate meeting / conference with lunch service here.',
];

// 2 crisp tone samples per language (input tokens bachane ke liye concise rakha hai)
const EXAMPLES = {
  ENGLISH: [
    'Booked the open lawn and rooms in New Patliputra Colony for our family ring ceremony, the decorations looked lovely, food was served warm and the staff behaviour was very polite.',
    'Stayed here for four days in Patna, spotless AC rooms, peaceful Patliputra Colony location and genuinely helpful hospitality at a fair budget',
  ],
  HINGLISH: [
    'new patliputra colony me family ke haldi aur sangeet function ke liye book kiya tha, open lawn ki decoration bahut sundar thi aur khana bhi garam aur tasty mila.',
    'patna me stay ke liye kaafi comfortable hotel hai, rooms ekdum clean hain aur staff ka behaviour bahut polite laga',
  ],
};

/* =====================================================================
   ENGINE  (Locked Core Engine — English & Hinglish)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- 60-20-20 Weighted Random Length System (2 to 8 Lines) ---- */
const LENGTHS = [
  { w: 10, lines: 2, min: 13, max: 21, rule: 'TWO lines, about 14 to 20 words' },
  { w: 10, lines: 3, min: 21, max: 31, rule: 'THREE lines, about 22 to 30 words' },
  { w: 32, lines: 4, min: 30, max: 42, rule: 'FOUR lines, about 32 to 40 words' },
  { w: 28, lines: 5, min: 40, max: 54, rule: 'FIVE lines, about 42 to 52 words' },
  { w: 9,  lines: 6, min: 50, max: 66, rule: 'SIX lines, about 52 to 64 words' },
  { w: 7,  lines: 7, min: 58, max: 78, rule: 'SEVEN lines, about 60 to 75 words' },
  { w: 4,  lines: 8, min: 66, max: 90, rule: 'EIGHT lines, about 68 to 86 words' },
];

function chooseLength(recent, minLines = 2) {
  const lastTwo = recent.map((r) => r.lines).filter(Boolean).slice(-2);
  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  const fresh = pool.filter((x) => !lastTwo.includes(x.lines));
  if (fresh.length) pool = fresh;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Customer ne jo chips chune unhe random order me shuffle karke lo
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 3);
  return shuffle(valid).map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = SEO_KEYWORDS.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : SEO_KEYWORDS);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'khana', 'khaana', 'shaadi', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'hotel', 'patliputra', 'heritage', 'colony', 'new', 'patna', 'bihar', 'event',
  'venue', 'banquet', 'hall', 'wedding', 'party', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 50-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true; // Strict 36% similarity limit across last 120 reviews
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35; // 5 minute me 35 requests allowed
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (English & Hinglish) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || '').slice(0, 120);
  const category = String(body.category || '').slice(0, 200);
  const description = String(body.description || '').slice(0, 600);
  const city = String(body.city || '').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const hasOccasionChip = chips.some((c) =>
    ['chip_weddings', 'chip_lawn', 'chip_prewedding', 'chip_stay', 'chip_party', 'chip_corporate'].includes(c.id)
  );
  const picked = !hasOccasionChip && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const minLines = chips.length >= 3 ? 4 : 2;
  const length = chooseLength(recent, minLines);
  const persona = choosePersona(recent);

  const primaryTopic = chips.length
    ? { id: chips[0].id, text: chips[0].text, must: chips[0].must }
    : chooseTopic(recent);
  const extraChips = chips.slice(1);

  let bonusTopic = null;
  if (!extraChips.length && length.lines >= 4 && chance(0.65)) {
    const candidate = chooseTopic([...recent, { topic: primaryTopic.id }]);
    if (candidate.id !== primaryTopic.id) bonusTopic = candidate;
  }

  const opener = chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real guests typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = length.lines >= 3 && chance(0.5) ? pick(BUYER_LINES) + ' ' : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionStaff = false;
  const useEmoji = chance(0.08);

  const seo = chooseKeyword(recent);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Patna / Bihar guest or host on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Hotel/event/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You stayed at or hosted/attended an event at this ${SHOP_WORD} for ${PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- Main topic: ${primaryTopic.text}.
${extraChips.length ? `- ALSO cover these selected points: ${extraChips.map((c) => c.text).join('; ')}.` : bonusTopic ? `- Also weave in a short natural mention of ${bonusTopic.text}.` : '- Keep it focused on the main topic.'}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : ''}
- Length: ${length.rule}. Stay strictly inside this word count.
- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.
${mentionName ? `- Mention "${businessName}" once naturally.` : '- Do not repeat the full hotel name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionStaff ? `- Mention "${OWNER_NAME}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human guest or host praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- No fake facts: no other hotel or banquet names, no exact rupee room tariffs or per-plate rates, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 5) {
      review = trimToLimit(review, length.max + 3, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxAllowed = length.max + (strict ? 8 : 16);
    const minAllowed = Math.floor(length.min * (strict ? 0.72 : 0.60));

    if (words > maxAllowed) return { ok: false, error: 'Review too long.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
