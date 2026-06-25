// AgroShield AI Advisor, Water Planner, Soil Intelligence, Mandi Prices, and Government Schemes Module
// Houses data engines for interactive agricultural recommendations

const AI_ADVISOR_STATE = {
  chatHistory: [
    { sender: "ai", text: "Namaste! I am your AgroShield AI Assistant. I can help you with crop health, water schedules, pest control, Mandi prices, and government schemes. Ask me anything!", time: "9:00 AM", confidence: 98 }
  ],
  samplePrompts: [
    { text: "My rice leaves have brown spots. What should I do?", category: "disease" },
    { text: "Mandi prices for Cotton in Maharashtra today?", category: "mandi" },
    { text: "How to apply for PM-KISAN scheme?", category: "scheme" },
    { text: "Create a 7-day watering plan for wheat.", category: "water" }
  ]
};

const CROP_ADVICE_DATABASE = {
  disease: {
    en: "Based on your crop selections, there is a moderate risk of **Blast Disease** in Rice due to high night-time humidity (88%). Keep the water levels in check. Spray Neem Oil if spots appear.",
    hi: "आपकी फसल के चयन के आधार पर, रात की उच्च आर्द्रता (88%) के कारण धान में **झोंका रोग (ब्लास्ट)** का मध्यम जोखिम है। पानी के स्तर को नियंत्रित रखें। यदि धब्बे दिखाई दें तो नीम के तेल का छिड़काव करें।"
  },
  water: {
    en: "Wheat is in the vegetative growth stage. Keep soil moisture around 40-45%. Based on the light rain forecast for Monday, you can skip watering on Sunday and Monday.",
    hi: "गेहूं वर्तमान में वानस्पतिक विकास (वेजिटेटिव) चरण में है। मिट्टी की नमी 40-45% के आसपास रखें। सोमवार को हल्की बारिश के पूर्वानुमान के आधार पर, आप रविवार और सोमवार को पानी देना छोड़ सकते हैं।"
  },
  fertilizer: {
    en: "Your soil analysis shows a slight Nitrogen deficiency. It is recommended to apply **Urea (45 kg/acre)** or organic vermicompost before the flowering stage begins.",
    hi: "आपके मिट्टी विश्लेषण से पता चलता है कि नाइट्रोजन की थोड़ी कमी है। पुष्पन चरण शुरू होने से पहले **यूरिया (45 किलोग्राम/एकड़)** या जैविक केंचुआ खाद डालने की सिफारिश की जाती है।"
  }
};

// Mandi Prices Database
const MANDI_PRICES = [
  { crop: "Rice (Paddy)", state: "Punjab", market: "Khanna", price: "₹2,200", unit: "per Quintal", trend: "up", change: "+1.2%" },
  { crop: "Rice (Paddy)", state: "Andhra Pradesh", market: "Nellore", price: "₹2,350", unit: "per Quintal", trend: "up", change: "+0.8%" },
  { crop: "Wheat", state: "Uttar Pradesh", market: "Hapur", price: "₹2,275", unit: "per Quintal", trend: "down", change: "-0.5%" },
  { crop: "Wheat", state: "Punjab", market: "Jalandhar", price: "₹2,300", unit: "per Quintal", trend: "stable", change: "0.0%" },
  { crop: "Cotton", state: "Gujarat", market: "Gondal", price: "₹7,200", unit: "per Quintal", trend: "up", change: "+2.4%" },
  { crop: "Cotton", state: "Maharashtra", market: "Amravati", price: "₹7,050", unit: "per Quintal", trend: "up", change: "+1.9%" },
  { crop: "Sugarcane", state: "Uttar Pradesh", market: "Meerut", price: "₹350", unit: "per Quintal", trend: "stable", change: "0.0%" },
  { crop: "Groundnut", state: "Gujarat", market: "Rajkot", price: "₹6,400", unit: "per Quintal", trend: "down", change: "-1.1%" },
  { crop: "Soybean", state: "Madhya Pradesh", market: "Indore", price: "₹4,800", unit: "per Quintal", trend: "up", change: "+0.5%" }
];

// Govt Schemes Database
const GOVT_SCHEMES = [
  {
    name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    desc: "Income support scheme providing ₹6,000 per year in three equal installments to all landholding farmer families.",
    eligibility: "All small and marginal farmer families holding cultivable land.",
    benefits: "Direct bank transfer of ₹2,000 every 4 months.",
    apply: "Apply online via PM-KISAN portal or visit your nearest Common Service Centre (CSC)."
  },
  {
    name: "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
    desc: "Crop insurance scheme protecting farmers against crop failure due to natural calamities, pests, and diseases.",
    eligibility: "All farmers growing notified crops in notified areas (both loanee and non-loanee).",
    benefits: "Low premium rates (1.5% for Rabi, 2% for Kharif crops) with high compensation coverage.",
    apply: "Enroll through your bank branch, authorized insurance agents, or the National Crop Insurance Portal."
  },
  {
    name: "Soil Health Card Scheme",
    desc: "Provides farmers with Soil Health Cards showing nutrient deficiencies and personalized fertilizer recommendations.",
    eligibility: "All Indian farmers are eligible for soil testing every 2 years.",
    benefits: "Reduces fertilizer cost by recommended dosage; improves crop productivity.",
    apply: "Submit soil samples to local agriculture testing labs or block level agriculture office."
  },
  {
    name: "PMKSY (Pradhan Mantri Krishi Sinchayee Yojana)",
    desc: "Focuses on 'Har Khet Ko Pani' and water-use efficiency through micro-irrigation systems (drip and sprinkler).",
    eligibility: "Farmers with cultivable land. Additional subsidies of up to 80% for small/marginal farmers.",
    benefits: "50% to 80% financial subsidy on installing drip and sprinkler irrigation kits.",
    apply: "Apply through the State Horticulture or Agriculture Department portal."
  }
];

// Chat Engine
function sendAIChatMessage(messageText, language = "en", callback) {
  const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  
  // 1. Add User Message to History
  AI_ADVISOR_STATE.chatHistory.push({
    sender: "user",
    text: messageText,
    time: timeStr
  });
  
  if (callback) callback(AI_ADVISOR_STATE.chatHistory);

  // 2. Process Response
  const query = messageText.toLowerCase();
  let aiText = "";
  let confidence = Math.floor(Math.random() * 10) + 88; // 88% to 98%

  // Simple rule-based intelligent routing
  if (query.includes("disease") || query.includes("spot") || query.includes("pest") || query.includes("बीमारी") || query.includes("कीट")) {
    aiText = CROP_ADVICE_DATABASE.disease[language] || CROP_ADVICE_DATABASE.disease.en;
  } else if (query.includes("water") || query.includes("irrigation") || query.includes("schedule") || query.includes("पानी") || query.includes("सिंचाई")) {
    aiText = CROP_ADVICE_DATABASE.water[language] || CROP_ADVICE_DATABASE.water.en;
  } else if (query.includes("fertilizer") || query.includes("urea") || query.includes("npk") || query.includes("खाद") || query.includes("यूरिया")) {
    aiText = CROP_ADVICE_DATABASE.fertilizer[language] || CROP_ADVICE_DATABASE.fertilizer.en;
  } else if (query.includes("price") || query.includes("mandi") || query.includes("भाव") || query.includes("बाजार")) {
    aiText = language === "hi" 
      ? "महाराष्ट्र में आज कपास का भाव ₹7,050 प्रति क्विंटल है, और गुजरात में यह ₹7,200 है। धान (चावल) का भाव पंजाब में ₹2,200 है। आप नीचे मंडी कीमतों के पैनल में अन्य फसलों के भाव देख सकते हैं।"
      : "Today's Mandi price for Cotton in Maharashtra (Amravati) is ₹7,050 per Quintal. Wheat in UP (Hapur) is ₹2,275 per Quintal. Check the Mandi section for local prices.";
  } else if (query.includes("scheme") || query.includes("yojana") || query.includes("पीएम") || query.includes("योजना")) {
    aiText = language === "hi"
      ? "पीएम-किसान योजना के तहत आपको प्रति वर्ष ₹6,000 की वित्तीय सहायता मिलती है। आपकी चुनी गई फसलों के अनुसार, आप प्रधानमंत्री फसल बीमा योजना (PMFBY) के लिए भी पात्र हैं।"
      : "You qualify for PM-KISAN (direct benefit of ₹6,000/year) and PMFBY (crop insurance with low premiums). Details are available in the 'Govt Schemes' actions tab.";
  } else {
    // General fallback responses
    if (language === "hi") {
      aiText = "मैंने आपका प्रश्न समझ लिया है। आपकी फसल सुरक्षा और पैदावार बढ़ाने के लिए, वर्तमान मौसम और नमी के स्तर के अनुसार कृषि विशेषज्ञ की सलाह लें या नियमित जल नियोजन का पालन करें।";
    } else {
      aiText = "I have processed your farm query. To maximize yields, ensure regular monitoring of soil moisture, calibrate your AgroShield sensors, and refer to our daily advisory reports.";
    }
  }

  // Simulate AI Typing response with latency
  setTimeout(() => {
    AI_ADVISOR_STATE.chatHistory.push({
      sender: "ai",
      text: aiText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      confidence: confidence
    });
    if (callback) callback(AI_ADVISOR_STATE.chatHistory);
  }, 1200);
}

// Smart Water Planner Calculations
function calculateWaterSchedule(cropType, areaAcres, soilMoisture, rainProbability) {
  let waterNeedLiters = 0;
  let frequencyDays = 1;
  let efficiencyScore = 95;
  let waterSavedLiters = 0;

  // Base constants per acre per day
  const baseWater = {
    "Rice (Paddy)": 15000,
    "Wheat": 6000,
    "Cotton": 7000,
    "Sugarcane": 18000,
    "Vegetables": 4500,
    "Fruits": 5000,
    "Banana": 12000,
    "Groundnut": 5500,
    "Soybean": 5800,
    "default": 6000
  };

  const cropBase = baseWater[cropType] || baseWater.default;
  let rawNeed = cropBase * areaAcres;

  // Reduce water requirement based on soil moisture
  if (soilMoisture > 50) {
    waterNeedLiters = rawNeed * 0.2; // minimal watering needed
    frequencyDays = 3;
    waterSavedLiters = rawNeed * 0.8;
  } else if (soilMoisture > 35) {
    waterNeedLiters = rawNeed * 0.6;
    frequencyDays = 2;
    waterSavedLiters = rawNeed * 0.4;
  } else {
    waterNeedLiters = rawNeed;
    frequencyDays = 1;
    waterSavedLiters = rawNeed * 0.1; // only savings from targeted drip
  }

  // Adjust for rain probability
  if (rainProbability > 60) {
    waterNeedLiters = 0; // Let rain handle it
    waterSavedLiters = rawNeed;
    efficiencyScore = 99;
  } else if (rainProbability > 30) {
    waterNeedLiters = waterNeedLiters * 0.5;
    waterSavedLiters += (waterNeedLiters * 0.5);
    efficiencyScore = 97;
  }

  return {
    litersRequired: Math.round(waterNeedLiters),
    frequency: frequencyDays === 1 ? "Everyday" : `Every ${frequencyDays} days`,
    efficiencyScore: efficiencyScore,
    waterSaved: Math.round(waterSavedLiters),
    advice: rainProbability > 60 
      ? "High chance of rain. Skip scheduled watering to prevent root rot."
      : soilMoisture > 45 
        ? "Soil moisture is optimal. Delay irrigation by 24 hours." 
        : "Moisture levels are low. Run drip irrigation system for 45 minutes."
  };
}

// Soil Intelligence Calculator
function getSoilHealthRating(n, p, k, ph) {
  let score = 100;
  let status = "Excellent";
  let recommendations = [];

  // Optimal ranges: N: 30-60, P: 20-40, K: 40-80, pH: 6.0-7.2
  if (n < 30) {
    score -= 15;
    recommendations.push("Apply nitrogen-rich fertilizer like Urea (40 kg/acre) or add cattle manure.");
  } else if (n > 65) {
    score -= 5;
    recommendations.push("Nitrogen level is high. Skip nitrogen fertilizers to avoid leggy stems.");
  }

  if (p < 20) {
    score -= 15;
    recommendations.push("Apply Single Super Phosphate (SSP) or bone meal to boost roots.");
  }

  if (k < 40) {
    score -= 15;
    recommendations.push("Apply Muriate of Potash (MOP) to increase resistance against disease.");
  }

  if (ph < 6.0) {
    score -= 15;
    recommendations.push("Soil is acidic. Add agricultural lime (Calcium Carbonate) to balance pH.");
  } else if (ph > 7.5) {
    score -= 15;
    recommendations.push("Soil is alkaline. Apply gypsum or compost to lower pH.");
  }

  if (score >= 85) status = "Optimal";
  else if (score >= 60) status = "Moderate";
  else status = "Deficient";

  return {
    score: score,
    status: status,
    recommendations: recommendations
  };
}

// Mandi Price Search
function searchMandiPrices(query, state = "") {
  let results = MANDI_PRICES;
  if (query) {
    const q = query.toLowerCase();
    results = results.filter(p => p.crop.toLowerCase().includes(q) || p.state.toLowerCase().includes(q) || p.market.toLowerCase().includes(q));
  }
  if (state) {
    results = results.filter(p => p.state === state);
  }
  return results;
}

// Government Schemes Matcher
function getRecommendedSchemes(crops, farmSizeAcres) {
  let recommended = [...GOVT_SCHEMES];
  
  // Personalize order or recommendations
  // Example: if farmSize is small (< 5 acres) PM-KISAN is critical
  // If crops include high value (like cotton/paddy), PMFBY crop insurance is recommended
  if (farmSizeAcres > 10) {
    // PM-KISAN is still eligible but less prioritized over micro irrigation subsidies
    recommended = recommended.sort((a,b) => b.name.includes("Sinchayee") ? 1 : -1);
  }
  
  return recommended;
}

// Export modules
window.AI_ADVISOR_STATE = AI_ADVISOR_STATE;
window.sendAIChatMessage = sendAIChatMessage;
window.calculateWaterSchedule = calculateWaterSchedule;
window.getSoilHealthRating = getSoilHealthRating;
window.searchMandiPrices = searchMandiPrices;
window.getRecommendedSchemes = getRecommendedSchemes;
console.log("AI Intelligence Module Loaded.");
