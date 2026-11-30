const QUESTION_TEMPLATES = {
  annualIncome: {
    en: {
      question: 'What is your approximate annual household income?',
      reason: 'Many welfare schemes have an income limit to check eligibility.',
    },
    ta: {
      question: 'உங்கள் குடும்பத்தின் ஆண்டு வருமானம் சுமார் எவ்வளவு?',
      reason: 'பல நலத்திட்டங்களுக்கு தகுதி பெற ஆண்டு வருமான வரம்பு பார்க்கப்படுகிறது.',
    },
    ml: {
      question: 'നിങ്ങളുടെ കുടുംബത്തിന്റെ ഏകദേശ വാർഷിക വരുമാനം എത്രയാണ്?',
      reason: 'പല ക്ഷേമ പദ്ധതികൾക്കും അർഹത പരിശോധിക്കാൻ വരുമാന പരിധി ആവശ്യമാണ്.',
    },
    te: {
      question: 'మీ కుటుంబం యొక్క వార్షిక ఆదాయం సుమారు ఎంత ఉంటుంది?',
      reason: 'అనేక సంక్షేమ పథకాలకు అర్హతను నిర్ధారించడానికి ఆదాయ పరిమితి ఉంటుంది.',
    },
    hi: {
      question: 'आपके परिवार की अनुमानित वार्षिक आय कितनी है?',
      reason: 'कई कल्याणकारी योजनाओं की पात्रता जांचने के लिए आय सीमा देखी जाती है।',
    },
  },
  age: {
    en: {
      question: 'What is your current age (in years)?',
      reason: 'Age helps check senior citizen pensions and age-specific scholarships.',
    },
    ta: {
      question: 'உங்கள் தற்போதைய வயது என்ன?',
      reason: 'முதியோர் ஓய்வூதியம் மற்றும் கல்வி உதவித்தொகை தகுதியை சரிபார்க்க வயது உதவுகிறது.',
    },
    ml: {
      question: 'നിങ്ങളുടെ ഇപ്പോഴത്തെ പ്രായം എത്രയാണ്?',
      reason: 'പെൻഷൻ, സ്കോളർഷിപ്പ് പദ്ധതികളുടെ അർഹത പരിശോധിക്കാൻ പ്രായം ആവശ്യമാണ്.',
    },
    te: {
      question: 'మీ ప్రస్తుత వయస్సు ఎంత?',
      reason: 'పెన్షన్ మరియు స్కాలర్‌షిప్ పథకాల అర్హతను తనిఖీ చేయడానికి వయస్సు అవసరం.',
    },
    hi: {
      question: 'आपकी वर्तमान उम्र (वर्षों में) क्या है?',
      reason: 'पेंशन और छात्रवृत्ति योजनाओं की पात्रता जांचने के लिए उम्र आवश्यक है।',
    },
  },
  landOwnership: {
    en: {
      question: 'Do you own agricultural land, lease it, or have no land?',
      reason: 'Farmer schemes distinguish between landowning and tenant farmers.',
    },
    ta: {
      question: 'நீங்கள் விவசாய நிலம் சொந்தமாக வைத்துள்ளீர்களா அல்லது குத்தகைக்கு எடுத்துள்ளீர்களா?',
      reason: 'விவசாயத் திட்டங்கள் சொந்த நிலம் மற்றும் குத்தகை விவசாயிகளை வேறுபடுத்துகின்றன.',
    },
    ml: {
      question: 'നിങ്ങൾക്ക് സ്വന്തമായി കൃഷിഭൂമി ഉണ്ടോ അതോ പാട്ടത്തിനെടുത്തതാണോ?',
      reason: 'കർഷക പദ്ധതികൾ സ്വന്തം ഭൂമിയും പാട്ടഭൂമിയും വേർതിരിച്ചു കാണുന്നു.',
    },
    te: {
      question: 'మీకు సొంత వ్యవసాయ భూమి ఉందా లేదా కౌలుకు తీసుకున్నారా?',
      reason: 'రైతు పథకాలు సొంత భూమి మరియు కౌలు రైతులను వేరుగా పరిశీలిస్తాయి.',
    },
    hi: {
      question: 'क्या आपके पास अपनी कृषि भूमि है, पट्टे पर है, या कोई भूमि नहीं है?',
      reason: 'किसान योजनाएं भूमि मालिक और बटाईदार किसानों के बीच अंतर करती हैं।',
    },
  },
  landAcres: {
    en: {
      question: 'Approximately how many acres of agricultural land do you cultivate?',
      reason: 'Some state farmer schemes are limited to small and marginal landholdings.',
    },
    ta: {
      question: 'நீங்கள் சுமார் எத்தனை ஏக்கர் நிலத்தில் விவசாயம் செய்கிறீர்கள்?',
      reason: 'சில மாநில விவசாயத் திட்டங்கள் சிறு மற்றும் குறு விவசாயிகளுக்கு மட்டுமே பொருந்தும்.',
    },
    ml: {
      question: 'നിങ്ങൾ ഏകദേശം എത്ര ഏക്കർ ഭൂമിയിലാണ് കൃഷി ചെയ്യുന്നത്?',
      reason: 'ചില സംസ്ഥാന കർഷക പദ്ധതികൾ ചെറുകിട കർഷകർക്കായി പരിമിതപ്പെടുത്തിയിരിക്കുന്നു.',
    },
    te: {
      question: 'మీరు సుమారు ఎన్ని ఎకరాల భూమిలో వ్యవసాయం చేస్తున్నారు?',
      reason: 'కొన్ని రాష్ట్ర రైతు పథకాలు చిన్న మరియు సన్నకారు రైతులకు మాత్రమే పరిమితం.',
    },
    hi: {
      question: 'आप लगभग कितने एकड़ कृषि भूमि पर खेती करते हैं?',
      reason: 'कुछ राज्य किसान योजनाएं छोटे और सीमांत किसानों तक सीमित हैं।',
    },
  },
  occupation: {
    en: {
      question: 'What is your primary occupation (e.g., farmer, student, worker, or senior citizen)?',
      reason: 'Most welfare schemes target specific beneficiary groups.',
    },
    ta: {
      question: 'உங்கள் முதன்மை தொழில் என்ன (எ.கா. விவசாயி, மாணவர், தொழிலாளர், முதியவர்)?',
      reason: 'பெரும்பாலான நலத்திட்டங்கள் குறிப்பிட்ட பயனாளி குழுக்களை இலக்காகக் கொண்டுள்ளன.',
    },
    ml: {
      question: 'നിങ്ങളുടെ പ്രധാന തൊഴിൽ എന്താണ് (ഉദാ. കർഷകൻ, വിദ്യാർത്ഥി, തൊഴിലാളി, മുതിർന്ന പൗരൻ)?',
      reason: 'മിക്ക ക്ഷേമ പദ്ധതികളും പ്രത്യേക വിഭാഗങ്ങളെ ലക്ഷ്യമിട്ടുള്ളതാണ്.',
    },
    te: {
      question: 'మీ ప్రధాన వృత్తి ఏమిటి (ఉదా. రైతు, విద్యార్థి, కార్మికుడు, సీనియర్ సిటిజన్)?',
      reason: 'చాలా సంక్షేమ పథకాలు నిర్దిష్ట లబ్ధిదారుల కోసం ఉద్దేశించబడ్డాయి.',
    },
    hi: {
      question: 'आपका मुख्य व्यवसाय क्या है (जैसे किसान, छात्र, श्रमिक, या वरिष्ठ नागरिक)?',
      reason: 'अधिकांश कल्याणकारी योजनाएं विशिष्ट लाभार्थी समूहों के लिए होती हैं।',
    },
  },
  isStudent: {
    en: {
      question: 'Are you currently enrolled as a school or college student?',
      reason: 'Scholarship schemes require active student enrollment.',
    },
    ta: {
      question: 'நீங்கள் தற்போது பள்ளி அல்லது கல்லூரி மாணவராக உள்ளீர்களா?',
      reason: 'கல்வி உதவித்தொகை திட்டங்களுக்கு தற்போதைய மாணவர் சேர்க்கை அவசியம்.',
    },
    ml: {
      question: 'നിങ്ങൾ നിലവിൽ സ്കൂൾ അല്ലെങ്കിൽ കോളേജ് വിദ്യാർത്ഥിയാണോ?',
      reason: 'സ്കോളർഷിപ്പ് പദ്ധതികൾക്ക് നിലവിലെ വിദ്യാർത്ഥി പ്രവേശനം ആവശ്യമാണ്.',
    },
    te: {
      question: 'మీరు ప్రస్తుతం పాఠశాల లేదా కళాశాల విద్యార్థిగా చదువుతున్నారా?',
      reason: 'స్కాలర్‌షిప్ పథకాలకు ప్రస్తుత విద్యార్థి నమోదు అవసరం.',
    },
    hi: {
      question: 'क्या आप वर्तमान में स्कूल या कॉलेज के छात्र हैं?',
      reason: 'छात्रवृत्ति योजनाओं के लिए सक्रिय छात्र नामांकन आवश्यक है।',
    },
  },
};

function evaluateRule(rule, profile) {
  const actual = profile[rule.field];
  if (actual === null || actual === undefined || actual === '') {
    return 'missing';
  }

  let passed = false;
  switch (rule.op) {
    case 'eq':
      passed = actual === rule.value;
      break;
    case 'in':
      passed = Array.isArray(rule.value) && rule.value.includes(actual);
      break;
    case 'lte':
      passed = typeof actual === 'number' && actual <= rule.value;
      break;
    case 'gte':
      passed = typeof actual === 'number' && actual >= rule.value;
      break;
    case 'boolean':
      passed = Boolean(actual) === Boolean(rule.value);
      break;
    default:
      passed = false;
  }

  return passed ? 'matched' : 'failed';
}

function buildLocalizedQuestion(field, language = 'en') {
  const lang = ['en', 'ta', 'ml', 'te', 'hi'].includes(language) ? language : 'en';
  const entry = QUESTION_TEMPLATES[field];
  if (entry) {
    const localized = entry[lang] || entry.en;
    return {
      field,
      question: localized.question,
      reason: localized.reason,
      canSkip: true,
    };
  }

  return {
    field,
    question: `Could you share your ${field}?`,
    reason: 'This detail helps confirm eligibility for remaining schemes.',
    canSkip: true,
  };
}

export function evaluateEligibility(profile = {}, schemes = [], skippedFields = [], language = 'en') {
  const skippedSet = new Set(skippedFields || []);
  const matchedSchemes = [];
  let excludedCount = 0;

  for (const scheme of schemes) {
    // State filter: exclude if user's state is known and scheme doesn't cover ALL or user's state
    if (
      profile.state &&
      Array.isArray(scheme.states) &&
      !scheme.states.includes('ALL') &&
      !scheme.states.includes(profile.state)
    ) {
      excludedCount += 1;
      continue;
    }

    const matchedConditions = [];
    const missingConditions = [];
    const failedConditions = [];

    for (const rule of scheme.rules || []) {
      const outcome = evaluateRule(rule, profile);
      const conditionInfo = {
        field: rule.field,
        label: rule.label,
        mandatory: Boolean(rule.mandatory),
      };

      if (outcome === 'matched') {
        matchedConditions.push(conditionInfo);
      } else if (outcome === 'missing') {
        missingConditions.push(conditionInfo);
      } else {
        failedConditions.push(conditionInfo);
      }
    }

    const hasMandatoryFailure = failedConditions.some((c) => c.mandatory);
    if (hasMandatoryFailure) {
      excludedCount += 1;
      continue;
    }

    const status = missingConditions.length === 0 ? 'likely_eligible' : 'needs_confirmation';

    matchedSchemes.push({
      ...scheme,
      status,
      matchedConditions,
      missingConditions,
      failedConditions,
    });
  }

  // Sort likely_eligible first, then needs_confirmation with fewest missing conditions first
  matchedSchemes.sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === 'likely_eligible' ? -1 : 1;
    }
    return a.missingConditions.length - b.missingConditions.length;
  });

  // One-at-a-time information-gain follow-up selector
  const missingFieldCounts = new Map();
  for (const scheme of matchedSchemes) {
    if (scheme.status !== 'needs_confirmation') continue;
    const seenInScheme = new Set();
    for (const cond of scheme.missingConditions) {
      if (skippedSet.has(cond.field) || seenInScheme.has(cond.field)) continue;
      seenInScheme.add(cond.field);
      missingFieldCounts.set(cond.field, (missingFieldCounts.get(cond.field) || 0) + 1);
    }
  }

  let bestField = null;
  let bestCount = 0;
  for (const [field, count] of missingFieldCounts.entries()) {
    if (count > bestCount) {
      bestCount = count;
      bestField = field;
    }
  }

  const nextQuestion = bestField ? buildLocalizedQuestion(bestField, language) : null;

  return {
    matchedSchemes,
    excludedCount,
    nextQuestion,
  };
}
