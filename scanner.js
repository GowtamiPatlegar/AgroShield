// AgroShield Crop Disease Diagnosis Scanner Module
// Simulates computer-vision analysis of leaf images using camera or uploaded pictures

const DISEASE_DIAGNOSTICS = {
  "Rice (Paddy)": {
    disease: "Rice Blast (Magnaporthe oryzae)",
    confidence: 94,
    severity: "Moderate",
    affectedArea: "15% of crop canopy",
    description: "Characterized by spindle-shaped lesions on leaves with grey centers and brown borders.",
    organic: "Spray 5% Neem Seed Kernel Extract (NSKE) or Pseudomona fluorescens formulation.",
    chemical: "Apply Tricyclazole 75% WP @ 120g per acre in 200 liters of water.",
    waterAdvice: "Maintain a thin layer of standing water (2-3cm). Avoid drying the field completely during infestation.",
    isolation: "Uproot and burn severely infected hills. Keep field borders clear of grassy weeds."
  },
  "Wheat": {
    disease: "Yellow Rust (Puccinia striiformis)",
    confidence: 91,
    severity: "High",
    affectedArea: "22% of crop canopy",
    description: "Yellow-orange powdery pustules forming linear stripes on the leaves, reducing photosynthesis.",
    organic: "Apply fermented cow urine mixed with garlic extract at 10-day intervals.",
    chemical: "Spray Propiconazole 25% EC @ 200ml per acre mixed with water.",
    waterAdvice: "Avoid sprinkler irrigation as wet foliage accelerates fungal spore dispersal.",
    isolation: "Construct 1-meter buffer zones around infected patches. Clean all tools before moving to healthy sectors."
  },
  "Cotton": {
    disease: "Leaf Curl Virus (CLCuV)",
    confidence: 96,
    severity: "Severe",
    affectedArea: "35% of crop canopy",
    description: "Leaves curl upwards or downwards, accompanied by thickening of leaf veins. Transmitted by Whiteflies.",
    organic: "Spray neem oil soap emulsion to control whitefly populations. Introduce natural predators like ladybugs.",
    chemical: "Spray Imidacloprid 17.8% SL @ 50ml per acre to control vector pests.",
    waterAdvice: "Maintain regular irrigation schedules. Stressed crops are more vulnerable to vector transmission.",
    isolation: "Uproot infected cotton plants immediately and bury them outside the farm. Eliminate alternate weed hosts."
  },
  "Sugarcane": {
    disease: "Red Rot (Colletotrichum falcatum)",
    confidence: 89,
    severity: "Severe",
    affectedArea: "8% of crop canopy",
    description: "Reddening of internal pith tissues with white transverse patches, visible when the stalk is split.",
    organic: "Apply Trichoderma viride bio-fertilizer to soil. Rotate crops with green manure.",
    chemical: "Soak setts in Carbendazim 0.1% solution before planting. Spray copper oxychloride on soil.",
    waterAdvice: "Avoid waterlogging in sugarcane fields. Ensure excellent sub-soil drainage.",
    isolation: "Completely uproot infected clumps. Do not use infected fields for seed cane production next season."
  },
  "Healthy": {
    disease: "No Pathogen Detected (Healthy Crop)",
    confidence: 97,
    severity: "None",
    affectedArea: "0%",
    description: "The crop leaf exhibits optimal chlorophyll density, uniform vein structure, and no visible lesions.",
    organic: "Continue spraying vermiwash or liquid organic seaweed extract every 15 days as a preventative tonic.",
    chemical: "No chemical fungicides or pesticides required. Maintain current management.",
    waterAdvice: "Follow the standard schedule recommended by the AgroShield Smart Water Planner.",
    isolation: "No isolation needed. Crop is fit for standard rotation."
  }
};

let scannerStream = null;

function startCameraStream(videoElement, successCallback, errorCallback) {
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
      .then(stream => {
        scannerStream = stream;
        videoElement.srcObject = stream;
        videoElement.play();
        if (successCallback) successCallback();
      })
      .catch(err => {
        console.warn("Camera hardware access denied/unavailable. Using simulation.", err);
        if (errorCallback) errorCallback(err);
      });
  } else {
    if (errorCallback) errorCallback("Devices API not supported");
  }
}

function stopCameraStream() {
  if (scannerStream) {
    scannerStream.getTracks().forEach(track => track.stop());
    scannerStream = null;
  }
}

function simulateDiseaseScan(cropType, progressCallback, completionCallback) {
  let progress = 0;
  const interval = setInterval(() => {
    progress += 10;
    if (progressCallback) progressCallback(progress);

    if (progress >= 100) {
      clearInterval(interval);
      
      // Select disease metadata based on crop, fallback to Healthy or Rice Blast
      let scanResult = DISEASE_DIAGNOSTICS[cropType];
      if (!scanResult) {
        // Fallback: 60% chance healthy, 40% chance Rice Blast
        scanResult = Math.random() > 0.4 ? DISEASE_DIAGNOSTICS["Healthy"] : DISEASE_DIAGNOSTICS["Rice (Paddy)"];
      }

      // Add record to history log
      const record = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        crop: cropType || "General Leaf",
        disease: scanResult.disease,
        severity: scanResult.severity,
        confidence: scanResult.confidence,
        treatment: scanResult.organic
      };

      // Save to localStorage history
      saveScanRecord(record);

      if (completionCallback) completionCallback(scanResult);
    }
  }, 200);
}

function saveScanRecord(record) {
  let scanHistory = [];
  const cached = localStorage.getItem("agroshield_scan_history");
  if (cached) {
    scanHistory = JSON.parse(cached);
  }
  scanHistory.unshift(record);
  localStorage.setItem("agroshield_scan_history", JSON.stringify(scanHistory));
  
  // Dispatch event for History page to reload
  document.dispatchEvent(new CustomEvent("scanHistoryUpdated", { detail: scanHistory }));
}

function getScanHistory() {
  const cached = localStorage.getItem("agroshield_scan_history");
  return cached ? JSON.parse(cached) : [];
}

// Export modules
window.startCameraStream = startCameraStream;
window.stopCameraStream = stopCameraStream;
window.simulateDiseaseScan = simulateDiseaseScan;
window.getScanHistory = getScanHistory;
console.log("Scanner Module Loaded.");
