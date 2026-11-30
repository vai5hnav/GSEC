import { GoogleGenAI, Type } from '@google/genai';

const CONFIRM_SENSITIVE_FIELDS = ['annualIncome', 'district', 'landAcres', 'age'];

const NUMBER_WORDS = {
  zero: 0,
  half: 0.5,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

const DISTRICT_TO_STATE = {
  // Tamil Nadu
  chennai: { district: 'Chennai', state: 'Tamil Nadu' },
  coimbatore: { district: 'Coimbatore', state: 'Tamil Nadu' },
  madurai: { district: 'Madurai', state: 'Tamil Nadu' },
  thanjavur: { district: 'Thanjavur', state: 'Tamil Nadu' },
  tiruchirappalli: { district: 'Tiruchirappalli', state: 'Tamil Nadu' },
  trichy: { district: 'Tiruchirappalli', state: 'Tamil Nadu' },
  salem: { district: 'Salem', state: 'Tamil Nadu' },
  tirunelveli: { district: 'Tirunelveli', state: 'Tamil Nadu' },
  erode: { district: 'Erode', state: 'Tamil Nadu' },
  vellore: { district: 'Vellore', state: 'Tamil Nadu' },
  kanchipuram: { district: 'Kanchipuram', state: 'Tamil Nadu' },
  dindigul: { district: 'Dindigul', state: 'Tamil Nadu' },
  thoothukudi: { district: 'Thoothukudi', state: 'Tamil Nadu' },
  // Kerala
  thiruvananthapuram: { district: 'Thiruvananthapuram', state: 'Kerala' },
  trivandrum: { district: 'Thiruvananthapuram', state: 'Kerala' },
  kochi: { district: 'Ernakulam', state: 'Kerala' },
  ernakulam: { district: 'Ernakulam', state: 'Kerala' },
  kozhikode: { district: 'Kozhikode', state: 'Kerala' },
  calicut: { district: 'Kozhikode', state: 'Kerala' },
  thrissur: { district: 'Thrissur', state: 'Kerala' },
  kollam: { district: 'Kollam', state: 'Kerala' },
  palakkad: { district: 'Palakkad', state: 'Kerala' },
  malappuram: { district: 'Malappuram', state: 'Kerala' },
  kannur: { district: 'Kannur', state: 'Kerala' },
  kottayam: { district: 'Kottayam', state: 'Kerala' },
  alappuzha: { district: 'Alappuzha', state: 'Kerala' },
  // Andhra Pradesh
  visakhapatnam: { district: 'Visakhapatnam', state: 'Andhra Pradesh' },
  vizag: { district: 'Visakhapatnam', state: 'Andhra Pradesh' },
  vijayawada: { district: 'NTR (Vijayawada)', state: 'Andhra Pradesh' },
  guntur: { district: 'Guntur', state: 'Andhra Pradesh' },
  tirupati: { district: 'Tirupati', state: 'Andhra Pradesh' },
  nellore: { district: 'SPSR Nellore', state: 'Andhra Pradesh' },
  kurnool: { district: 'Kurnool', state: 'Andhra Pradesh' },
  rajahmundry: { district: 'East Godavari', state: 'Andhra Pradesh' },
  kakinada: { district: 'Kakinada', state: 'Andhra Pradesh' },
  anantapur: { district: 'Anantapur', state: 'Andhra Pradesh' },
  kadapa: { district: 'YSR Kadapa', state: 'Andhra Pradesh' },
  chittoor: { district: 'Chittoor', state: 'Andhra Pradesh' },
};

const STATE_PATTERNS = [
  {
    state: 'Tamil Nadu',
    patterns: [/\btamil\s*nadu\b/i, /\btamilnadu\b/i, /\btn\b/i, /தமிழ்நாடு/u, /தமிழகம்/u],
  },
  {
    state: 'Kerala',
    patterns: [/\bkerala\b/i, /\bkl\b/i, /கேரளா/u, /കേരളം/u, /കേരള/u],
  },
  {
    state: 'Andhra Pradesh',
    patterns: [
      /\bandhra\s*pradesh\b/i,
      /\bandhra\b/i,
      /\bap\b/i,
      /ஆந்திர\s*பிரதேசம்/u,
      /ஆந்திரா/u,
      /ఆంధ్రప్రదేశ్/u,
      /ఆంధ్ర/u,
    ],
  },
];

const SPOKEN_NUMBER_REPLACEMENTS = [
  ['அறுபத்தைந்து', '65'],
  ['पैंसठ', '65'],
  ['അറുപത്തഞ്ച്', '65'],
  ['అరవై ఐదు', '65'],
  ['அறுபது', '60'],
  ['साठ', '60'],
  ['അറുപത്', '60'],
  ['అరవై', '60'],
  ['ஒன்று', '1'],
  ['ஒரு', '1'],
  ['एक', '1'],
  ['ഒന്ന്', '1'],
  ['ഒരു', '1'],
  ['ఒకటి', '1'],
  ['ఒక', '1'],
  ['இரண்டு', '2'],
  ['ரெண்டு', '2'],
  ['दो', '2'],
  ['രണ്ട്', '2'],
  ['రెండు', '2'],
  ['மூன்று', '3'],
  ['மூணு', '3'],
  ['तीन', '3'],
  ['മൂന്ന്', '3'],
  ['మూడు', '3'],
  ['நான்கு', '4'],
  ['நாலு', '4'],
  ['चार', '4'],
  ['നാല്', '4'],
  ['నాలుగు', '4'],
  ['ஐந்து', '5'],
  ['அஞ்சு', '5'],
  ['पांच', '5'],
  ['पाँच', '5'],
  ['അഞ്ച്', '5'],
  ['ఐదు', '5'],
  ['அரை', '0.5'],
  ['आधा', '0.5'],
  ['അര', '0.5'],
  ['అర', '0.5'],
];

function normalizeSpokenNumbers(text) {
  let normalized = String(text || '');
  for (const [word, digit] of SPOKEN_NUMBER_REPLACEMENTS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[\\s,.;:!?()₹])(${escaped})(?=$|[\\s,.;:!?()])`, 'gu');
    normalized = normalized.replace(regex, `$1${digit}`);
  }
  return normalized;
}

function parseNumericToken(token) {
  if (!token) return null;
  const cleaned = String(token).toLowerCase().trim().replace(/,/g, '');
  if (cleaned in NUMBER_WORDS) return NUMBER_WORDS[cleaned];
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function extractStateAndDistrict(text) {
  let state;
  let district;

  for (const [key, info] of Object.entries(DISTRICT_TO_STATE)) {
    const regex = new RegExp(`\\b${key}\\b`, 'i');
    if (regex.test(text)) {
      district = info.district;
      state = info.state;
      break;
    }
  }

  for (const entry of STATE_PATTERNS) {
    if (entry.patterns.some((re) => re.test(text))) {
      state = entry.state;
      break;
    }
  }

  return { state, district };
}

function extractOccupation(text) {
  const isFarmer =
    /\b(farmer|farming|agriculture|agricultural|cultivat\w*|paddy|kisan|ryot|rythu|vivasayi|vivasayam|ulavar|kheti)\b/i.test(
      text
    ) || /(விவசாயி|விவசாயம்|உழவர்|கிருஷி|കർഷകൻ|കൃഷി|రైతు|వ్యవసాయం|किसान|खेती)/u.test(text);

  const isStudent =
    /\b(student|college|university|school|scholarship|studying|undergraduate|postgraduate|btech|degree|maanavar|vidyarthi|padhai)\b/i.test(
      text
    ) ||
    /(மாணவர்|மாணவன்|மாணவி|கல்லூரி|பள்ளி|വിദ്യാർത്ഥി|വിദ്യാർഥി|കോളേജ്|విద్యార్థి|కళాశాల|చదువు|छात्र|छात्रा|विद्यार्थी|कॉलेज)/u.test(
      text
    );

  const isSenior =
    /\b(senior\s*citizen|elderly|old\s*age|retired|pension|pensioner|muthiyor|vriddha)\b/i.test(
      text
    ) ||
    /(முதியோர்|மூத்த\s*குடிமகன்|ஓய்வூதியம்|பென்ஷன்|വയോജന|പെൻഷൻ|సీనియర్\s*సిటిజన్|వృద్ధాప్య|పెన్షన్|बुजुर्ग|वरिष्ठ|पेंशन)/u.test(
      text
    );

  const isWorker =
    /\b(worker|labourer|laborer|daily\s*wage|artisan|coolie|thozhilali|majdoor)\b/i.test(text) ||
    /(தொழிலாளர்|തൊഴിലാളി|కార్మికుడు|मजदूर)/u.test(text);

  if (isFarmer) return { occupation: 'farmer', isStudent: isStudent || undefined };
  if (isStudent) return { occupation: 'student', isStudent: true };
  if (isSenior) return { occupation: 'senior', isStudent: undefined };
  if (isWorker) return { occupation: 'worker', isStudent: undefined };
  return {};
}

function extractAge(text, currentProfile) {
  const patterns = [
    /(?:age|aged)\s*(?:is|:|=)?\s*(\d{1,3})\b/i,
    /\b(\d{1,3})\s*(?:years?\s*old|yrs?\s*old|years?|yrs?|y\/o|saal)\b/i,
    /(?:வயது|വയസ്സ്|వయస్సు|उम्र)\s*[:=-]?\s*(\d{1,3})/u,
    /(\d{1,3})\s*(?:வயது|വയസ്സ്|వయస్సు|ఏళ్ళు|साल)/u,
  ];

  for (const re of patterns) {
    const match = text.match(re);
    if (match) {
      const age = Number(match[1]);
      if (age > 0 && age <= 120) return age;
    }
  }

  // Handle bare age reply (e.g., "65") when age is not yet set
  const trimmed = text.trim();
  if (currentProfile.age == null && /^\d{1,3}$/.test(trimmed)) {
    const age = Number(trimmed);
    if (age >= 5 && age <= 120) return age;
  }

  return undefined;
}

function extractAnnualIncome(text, currentProfile) {
  if (/\b(no\s*income|zero\s*income|nil\s*income)\b/i.test(text)) {
    return 0;
  }

  // Match number + scale unit (lakh, crore, k, thousand, Tamil/Malayalam/Telugu/Hindi lakh)
  const unitRegex =
    /(?:₹|rs\.?|inr)?\s*(\d+(?:[.,]\d+)?)\s*(lakhs?|lacs?|l\b|crores?|cr\b|k\b|thousand|லட்சம்|ലക്ഷം|లక్షలు|లక్ష|लाख)/iu;
  const unitMatch = text.match(unitRegex);
  if (unitMatch) {
    const base = Number(unitMatch[1].replace(/,/g, ''));
    const unit = unitMatch[2].toLowerCase();
    if (Number.isFinite(base)) {
      if (unit.startsWith('cr')) return Math.round(base * 10000000);
      if (unit === 'k' || unit === 'thousand') return Math.round(base * 1000);
      return Math.round(base * 100000);
    }
  }

  // Match explicit income / salary / earning phrase with numeric amount
  const explicitRegex =
    /(?:income|salary|earning|earn|annual|வருமானம்|വരുമാനം|ఆదాయం|आय)\s*(?:is|of|:|=|around|about|₹|rs\.?)?\s*(\d[\d,]{2,})/iu;
  const explicitMatch = text.match(explicitRegex);
  if (explicitMatch) {
    const val = Number(explicitMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return val;
  }

  // Match currency prefix with numeric amount (e.g., "₹80,000", "Rs. 1,50,000")
  const currencyRegex = /(?:₹|rs\.?|inr)\s*(\d[\d,]{2,})/i;
  const currencyMatch = text.match(currencyRegex);
  if (currencyMatch) {
    const val = Number(currencyMatch[1].replace(/,/g, ''));
    if (Number.isFinite(val)) return val;
  }

  // Handle bare numeric income reply (e.g. "90000" or "1,20,000") when annualIncome is missing
  const trimmed = text.trim();
  if (currentProfile.annualIncome == null && /^\d[\d,]{3,}$/.test(trimmed)) {
    const val = Number(trimmed.replace(/,/g, ''));
    if (Number.isFinite(val)) return val;
  }

  return undefined;
}

function extractLand(text) {
  let landAcres;
  let landOwnership;

  const acreRegex =
    /(\d+(?:\.\d+)?|zero|half|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:acres?|acre|ekad|ஏக்கர்|ഏക്കർ|ఎకరాలు|ఎకరం|एकड़|एकर)/iu;
  const acreMatch = text.match(acreRegex);
  if (acreMatch) {
    const val = parseNumericToken(acreMatch[1]);
    if (val !== null) landAcres = val;
  }

  if (/\b(landless|no\s*land|without\s*land)\b/i.test(text) || /நிலமற்ற/u.test(text)) {
    landOwnership = 'none';
    if (landAcres === undefined) landAcres = 0;
  } else if (
    /\b(lease|leased|rented|tenant|kuthagai)\b/i.test(text) ||
    /(குத்தகை|പാട്ടം|కౌలు|बटाई|पट्टे)/u.test(text)
  ) {
    landOwnership = 'leased';
  } else if (
    /\b(own|owned|owning|my\s+land|patta|chitta)\b/i.test(text) ||
    /(சொந்த\s*நிலம்|சொந்த|பட்டா|സ്വന്തം|సొంత|अपनी\s*जमीन|स्वंत)/u.test(text) ||
    (landAcres !== undefined &&
      (/\b(land|irukku|have|has|hai)\b/i.test(text) || /(நிலம்|இருக்கு|उள்ளது|ഭൂമി|భూమి|जमीन)/u.test(text)))
  ) {
    landOwnership = 'owned';
  }

  return { landAcres, landOwnership };
}

function extractLocally(message, currentProfile = {}) {
  const text = normalizeSpokenNumbers(message);
  const extracted = {};

  const { state, district } = extractStateAndDistrict(text);
  if (state) extracted.state = state;
  if (district) extracted.district = district;

  const { occupation, isStudent } = extractOccupation(text);
  if (occupation) extracted.occupation = occupation;
  if (isStudent !== undefined) extracted.isStudent = isStudent;

  const age = extractAge(text, currentProfile);
  if (age !== undefined) extracted.age = age;

  if (!extracted.occupation && age !== undefined && age >= 60 && !currentProfile.occupation) {
    extracted.occupation = 'senior';
  }

  const annualIncome = extractAnnualIncome(text, currentProfile);
  if (annualIncome !== undefined) extracted.annualIncome = annualIncome;

  const { landAcres, landOwnership } = extractLand(text);
  if (landAcres !== undefined) extracted.landAcres = landAcres;
  if (landOwnership !== undefined) extracted.landOwnership = landOwnership;

  return extracted;
}

async function extractWithGemini(message, language, currentProfile) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract structured citizen profile fields from this user message for Indian government scheme eligibility checking.
Only extract fields explicitly stated or clearly implied by the message. Do not invent values or extract Aadhaar/bank/OTP details.
Language hint: ${language || 'en'}
Existing profile: ${JSON.stringify(currentProfile)}
User message: ${message}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            occupation: {
              type: Type.STRING,
              enum: ['farmer', 'student', 'senior', 'worker', 'other'],
            },
            state: {
              type: Type.STRING,
              enum: ['Tamil Nadu', 'Kerala', 'Andhra Pradesh', 'Other'],
            },
            district: { type: Type.STRING },
            age: { type: Type.NUMBER },
            annualIncome: { type: Type.NUMBER },
            landAcres: { type: Type.NUMBER },
            landOwnership: {
              type: Type.STRING,
              enum: ['owned', 'leased', 'none'],
            },
            isStudent: { type: Type.BOOLEAN },
            existingBenefits: { type: Type.BOOLEAN },
          },
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const cleaned = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v !== null && v !== undefined && v !== '') {
        cleaned[k] = v;
      }
    }
    return cleaned;
  } catch {
    return null;
  }
}

export async function extractProfile(message, language = 'en', currentProfile = {}) {
  const baseProfile = { ...currentProfile };
  const localExtracted = extractLocally(message, baseProfile);
  const geminiExtracted = await extractWithGemini(message, language, baseProfile);

  // Merge: local extraction provides deterministic baseline, Gemini refines when available
  const combined = { ...localExtracted, ...(geminiExtracted || {}) };

  const newlyExtracted = {};
  const updatedProfile = { ...baseProfile };

  for (const [key, value] of Object.entries(combined)) {
    if (value !== undefined && value !== null && value !== '' && updatedProfile[key] !== value) {
      updatedProfile[key] = value;
      newlyExtracted[key] = value;
    }
  }

  const confirmFields = Object.keys(newlyExtracted).filter((field) =>
    CONFIRM_SENSITIVE_FIELDS.includes(field)
  );

  return {
    updatedProfile,
    newlyExtracted,
    confirmFields,
  };
}
