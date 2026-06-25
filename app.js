// AgroShield Master Coordinator and State Manager
// Coordinates screen transitions, onboarding wizard validations, UI updates, and links other modules

// 1. Global Application State
const STATE = {
  currentScreen: "welcome", // Screen state
  farmerName: "Rajesh Patel",
  state: "Gujarat",
  district: "Anand",
  experienceLevel: "Beginner",
  language: "en",
  farmSize: 5,
  irrigationType: "Drip",
  selectedCrops: ["Rice (Paddy)", "Wheat"],
  accessibility: {
    largeText: false,
    highContrast: false,
    voiceNavigation: false,
    offlineMode: false,
    screenReader: false,
    tempUnit: "C"
  },
  pestSprayFrequency: "low",
  activeChartTab: "moisture",
  historyLogs: [
    { id: 1, date: "Today, 09:30 AM", type: "device", title: "IoT Sync Complete", desc: "Sensors calibrated. Soil moisture 42%, temperature 26.5°C.", icon: "fa-rotate" },
    { id: 2, date: "Today, 08:00 AM", type: "alert", title: "Low Moisture Warning", desc: "Sector C (Wheat) drops below 35%. Sprinkler recommendation triggered.", icon: "fa-droplet-slash" },
    { id: 3, date: "Yesterday, 06:15 PM", type: "irrigation", title: "Irrigation Triggered", desc: "Drip system active for 45 mins. Consumed 12,000L.", icon: "fa-faucet-drip" },
    { id: 4, date: "Yesterday, 10:00 AM", type: "scanner", title: "Crop Scan Diagnostic", desc: "Scan of Rice leaves complete. No pathogen detected.", icon: "fa-shield-halved" },
    { id: 5, date: "3 days ago", type: "ai", title: "AI Daily Summary Advice", desc: "Skip scheduled irrigation due to 65% precipitation probability.", icon: "fa-brain" }
  ]
};

// State options dictionary
const DISTRICTS_MAP = {
  "Gujarat": ["Anand", "Rajkot", "Mehsana", "Junagadh", "Surat"],
  "Maharashtra": ["Amravati", "Pune", "Nashik", "Nagpur", "Satara"],
  "Punjab": ["Jalandhar", "Ludhiana", "Patiala", "Amritsar", "Bathinda"],
  "Andhra Pradesh": ["Nellore", "Guntur", "Kurnool", "Vijayawada", "Anantapur"],
  "Uttar Pradesh": ["Meerut", "Hapur", "Lucknow", "Varanasi", "Bareilly"]
};

const CROP_CATALOG = [
  { name: "Rice (Paddy)", icon: "fa-wheat-awn" },
  { name: "Wheat", icon: "fa-wheat-light" },
  { name: "Cotton", icon: "fa-feather" },
  { name: "Sugarcane", icon: "fa-candy-cane" },
  { name: "Vegetables", icon: "fa-carrot" },
  { name: "Flowers", icon: "fa-flower" },
  { name: "Fruits", icon: "fa-apple-whole" },
  { name: "Groundnut", icon: "fa-seedling" },
  { name: "Soybean", icon: "fa-leaf" },
  { name: "Banana", icon: "fa-cubes" }
];

// 2. Initialize App
document.addEventListener("DOMContentLoaded", () => {
  loadSavedState();
  initDeviceClock();
  initUIRouters();
  populateDistricts();
  renderCropSetupList();
  renderActiveCropsDashboard();
  renderWeatherForecast();
  renderChartSelectorTabs();
  renderHistoryTimeline();
  setupSettingsInitialValues();
  
  // Register service worker
  if (window.registerServiceWorker) {
    window.registerServiceWorker();
  }

  // Load language settings
  const cachedLang = localStorage.getItem("agroshield_lang") || "en";
  STATE.language = cachedLang;
  if (window.updateLanguage) {
    window.updateLanguage(cachedLang);
  }

  // Draw initial charts
  setTimeout(() => {
    if (window.initAnalyticsCharts) {
      window.initAnalyticsCharts(STATE.selectedCrops[0] || "Rice (Paddy)");
    }
  }, 500);
});

// Device status bar time update
function initDeviceClock() {
  const updateClock = () => {
    const timeDisplay = document.getElementById("status-time");
    if (timeDisplay) {
      const now = new Date();
      timeDisplay.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    }
  };
  updateClock();
  setInterval(updateClock, 30000);
}

// 3. Navigation / Screen Routing
const SCREEN_IDS = {
  welcome: "screen-welcome",
  "profile-setup": "screen-profile-setup",
  "farm-setup": "screen-farm-setup",
  "crop-setup": "screen-crop-setup",
  "accessibility-setup": "screen-accessibility-setup",
  "device-setup": "screen-device-setup",
  "ready-setup": "screen-ready-setup",
  
  // Authenticated Dashboard pages
  dashboard: "screen-dashboard-page",
  "crop-detail-page": "screen-crop-detail-page",
  "ai-page": "screen-ai-page",
  "history-page": "screen-history-page",
  "profile-page": "screen-profile-page",
  "settings-page": "screen-settings-page",
  "scanner-page": "screen-scanner-page"
};

function navigateToScreen(screenKey) {
  // Hide all screens
  for (let key in SCREEN_IDS) {
    const el = document.getElementById(SCREEN_IDS[key]);
    if (el) el.classList.remove("active");
  }

  // Show selected screen
  const targetEl = document.getElementById(SCREEN_IDS[screenKey]);
  if (targetEl) {
    targetEl.classList.add("active");
    // Scroll screen back to top
    const container = targetEl.querySelector(".screen-container");
    if (container) container.scrollTop = 0;
  }

  STATE.currentScreen = screenKey;
  saveState();

  // Update Bottom Tab selection indicator
  updateBottomTabsHighlight(screenKey);

  // Custom setup triggers depending on navigated screen
  if (screenKey === "dashboard") {
    renderActiveCropsDashboard();
    renderChartSelectorTabs();
    setTimeout(() => {
      if (window.initAnalyticsCharts) {
        window.initAnalyticsCharts(STATE.selectedCrops[0] || "Rice (Paddy)");
      }
    }, 100);
  } else if (screenKey === "crop-detail-page") {
    populateCropsDetailPageDropdown();
  } else if (screenKey === "ai-page") {
    renderChatInterfaceHistory();
    renderQuickPromptsChips();
  } else if (screenKey === "history-page") {
    renderHistoryTimeline();
  } else if (screenKey === "scanner-page") {
    // Attempt camera access
    const video = document.getElementById("scanner-video-feed");
    if (video && window.startCameraStream) {
      window.startCameraStream(video);
    }
  }

  // Turn off camera if leaving disease scanner
  if (screenKey !== "scanner-page" && window.stopCameraStream) {
    window.stopCameraStream();
  }
}

function updateBottomTabsHighlight(screenKey) {
  const tabs = ["dashboard", "crop-detail-page", "ai-page", "history-page"];
  tabs.forEach(tabKey => {
    let tabId = "";
    if (tabKey === "dashboard") tabId = "tab-dashboard";
    else if (tabKey === "crop-detail-page") tabId = "tab-crops";
    else if (tabKey === "ai-page") tabId = "tab-ai";
    else if (tabKey === "history-page") tabId = "tab-history";

    const tabBtn = document.getElementById(tabId);
    if (tabBtn) {
      if (screenKey === tabKey) {
        tabBtn.classList.add("active");
      } else {
        tabBtn.classList.remove("active");
      }
    }
  });
}

function initUIRouters() {
  // Check if onboarding completed, if so navigate straight to dashboard
  const completed = localStorage.getItem("agroshield_onboarding_complete");
  if (completed === "true") {
    document.getElementById("main-app-layout").style.display = "flex";
    navigateToScreen("dashboard");
  } else {
    navigateToScreen("welcome");
  }
}

// 4. Onboarding wizard operations
function goToOnboardingStep(stepNumber) {
  const stepKeys = [
    "welcome",
    "profile-setup",
    "farm-setup",
    "crop-setup",
    "accessibility-setup",
    "device-setup",
    "ready-setup"
  ];
  
  const targetScreen = stepKeys[stepNumber - 1];
  
  // Save onboarding configurations before continuing
  if (STATE.currentScreen === "profile-setup") {
    STATE.farmerName = document.getElementById("setup-farmer-name").value || "Farmer";
    STATE.state = document.getElementById("setup-state").value;
    STATE.district = document.getElementById("setup-district").value;
  } else if (STATE.currentScreen === "farm-setup") {
    STATE.farmSize = parseFloat(document.getElementById("setup-farm-size").value) || 5;
  } else if (STATE.currentScreen === "device-setup") {
    // Connect simulation starts in device-setup, check if connected
    if (window.DEVICE_STATE && !window.DEVICE_STATE.connected) {
      alert("Please connect the AgroShield sensor device to proceed.");
      return;
    }
  } else if (STATE.currentScreen === "ready-setup") {
    // Generate AI ready summary
    let summaryText = `Your farm in ${STATE.district}, ${STATE.state} is ready. Selected crops: ${STATE.selectedCrops.join(", ")}. Using ${STATE.irrigationType} irrigation over ${STATE.farmSize} acres. Connected IoT Hub calibrating sensor logs successfully.`;
    document.getElementById("ready-summary-text").textContent = summaryText;
  }

  navigateToScreen(targetScreen);
}

function completeOnboardingFlow() {
  localStorage.setItem("agroshield_onboarding_complete", "true");
  document.getElementById("main-app-layout").style.display = "flex";
  
  // Feed custom profile states
  document.getElementById("dashboard-user-greeting").textContent = `Namaste, ${STATE.farmerName}!`;
  document.getElementById("profile-user-name").textContent = STATE.farmerName;
  document.getElementById("profile-user-location").innerHTML = `<i class="fas fa-location-dot"></i> ${STATE.district}, ${STATE.state}`;
  
  saveState();
  navigateToScreen("dashboard");
}

// Profile setup state-district linkage
function populateDistricts() {
  const stateSelect = document.getElementById("setup-state");
  const districtSelect = document.getElementById("setup-district");
  if (!stateSelect || !districtSelect) return;
  
  const selectedState = stateSelect.value;
  const districts = DISTRICTS_MAP[selectedState] || [];
  
  districtSelect.innerHTML = "";
  districts.forEach(dist => {
    const opt = document.createElement("option");
    opt.value = dist;
    opt.textContent = dist;
    districtSelect.appendChild(opt);
  });
}

function selectExperience(level) {
  STATE.experienceLevel = level;
  const btnBeg = document.getElementById("exp-beginner");
  const btnInt = document.getElementById("exp-intermediate");
  const btnAdv = document.getElementById("exp-advanced");

  [btnBeg, btnInt, btnAdv].forEach(btn => {
    if (btn) btn.classList.remove("selected");
  });

  if (level === "Beginner" && btnBeg) btnBeg.classList.add("selected");
  else if (level === "Intermediate" && btnInt) btnInt.classList.add("selected");
  else if (level === "Advanced" && btnAdv) btnAdv.classList.add("selected");
}

function selectIrrigation(type) {
  STATE.irrigationType = type;
  const btnDrip = document.getElementById("irr-drip");
  const btnSpr = document.getElementById("irr-sprinkler");
  const btnFld = document.getElementById("irr-flood");
  const btnMan = document.getElementById("irr-manual");

  [btnDrip, btnSpr, btnFld, btnMan].forEach(btn => {
    if (btn) btn.classList.remove("selected");
  });

  if (type === "Drip" && btnDrip) btnDrip.classList.add("selected");
  else if (type === "Sprinkler" && btnSpr) btnSpr.classList.add("selected");
  else if (type === "Flood" && btnFld) btnFld.classList.add("selected");
  else if (type === "Manual" && btnMan) btnMan.classList.add("selected");

  // Update irrigation dynamic tips
  const tips = {
    Drip: "Drip irrigation saves up to 60% water compared to flood irrigation, reducing root diseases and fertilizer washouts.",
    Sprinkler: "Sprinkler irrigation provides overhead moisture simulation, ideal for cereals like wheat, but raises mildew risks during high humidity.",
    Flood: "Flood irrigation consumes heavy water volumes (often wasteful). Consider upgrading to drip to reduce costs by 40%.",
    Manual: "Manual bucket watering is highly labor intensive. Maintain a strict daily planner to keep roots damp.",
    Mixed: "Mixed irrigation leverages both overhead sprinkles and subsoil line drips across different quadrants of the land."
  };
  
  document.getElementById("irrigation-tip-text").textContent = tips[type] || tips.Drip;
}

// Crop Multi-Select list
function renderCropSetupList() {
  const container = document.getElementById("crop-selection-list");
  if (!container) return;
  container.innerHTML = "";
  
  CROP_CATALOG.forEach(crop => {
    const isSelected = STATE.selectedCrops.includes(crop.name);
    
    const div = document.createElement("div");
    div.className = `crop-select-item ${isSelected ? 'selected' : ''}`;
    div.setAttribute("onclick", `toggleCropSelection('${crop.name}')`);
    div.innerHTML = `
      <div class="crop-details">
        <div class="crop-avatar"><i class="fas ${crop.icon}"></i></div>
        <strong style="font-size: 0.95rem;">${crop.name}</strong>
      </div>
      <i class="${isSelected ? 'fas fa-circle-check' : 'far fa-circle'}" style="color: var(--primary-color);"></i>
    `;
    container.appendChild(div);
  });
}

function toggleCropSelection(cropName) {
  const idx = STATE.selectedCrops.indexOf(cropName);
  if (idx > -1) {
    if (STATE.selectedCrops.length > 1) { // Require at least 1 crop
      STATE.selectedCrops.splice(idx, 1);
    } else {
      alert("Please select at least one crop.");
      return;
    }
  } else {
    STATE.selectedCrops.push(cropName);
  }
  renderCropSetupList();
}

function addCustomCropItem() {
  const input = document.getElementById("custom-crop-input");
  if (!input || !input.value.trim()) return;

  const customName = input.value.trim();
  
  // Check if exists
  if (STATE.selectedCrops.includes(customName)) return;

  // Add to active selection
  STATE.selectedCrops.push(customName);
  
  // Add to catalogs list representation
  if (!CROP_CATALOG.some(c => c.name === customName)) {
    CROP_CATALOG.push({ name: customName, icon: "fa-leaf" });
  }

  input.value = "";
  renderCropSetupList();
}

function filterCropSelectionList() {
  const query = document.getElementById("crop-search-input").value.toLowerCase();
  const items = document.querySelectorAll("#crop-selection-list .crop-select-item");
  
  items.forEach(item => {
    const cropName = item.querySelector("strong").textContent.toLowerCase();
    if (cropName.includes(query)) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });
}

// 5. Accessibility toggles
function toggleLargeTextSetting(isChecked) {
  STATE.accessibility.largeText = isChecked;
  document.getElementById("toggle-large-text").checked = isChecked;
  document.getElementById("settings-large-text").checked = isChecked;
  
  if (isChecked) {
    document.body.classList.add("large-text-mode");
  } else {
    document.body.classList.remove("large-text-mode");
  }
  saveState();
}

function toggleHighContrastSetting(isChecked) {
  STATE.accessibility.highContrast = isChecked;
  document.getElementById("toggle-high-contrast").checked = isChecked;
  document.getElementById("settings-high-contrast").checked = isChecked;
  
  if (isChecked) {
    document.body.classList.add("high-contrast-mode");
  } else {
    document.body.classList.remove("high-contrast-mode");
  }
  saveState();
}

function toggleDarkModeSetting(isChecked) {
  document.getElementById("settings-dark-mode").checked = isChecked;
  
  if (isChecked) {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }
  saveState();
}

function toggleOfflineModeSetting(isChecked) {
  STATE.accessibility.offlineMode = isChecked;
  document.getElementById("toggle-offline-mode").checked = isChecked;
  
  if (window.toggleSimulatedOffline) {
    window.toggleSimulatedOffline(isChecked);
  }
  saveState();
}

// 6. Device Discovery Pairing simulation
let connectionType = "bluetooth";

function selectConnectionType(type) {
  connectionType = type;
  const btnBt = document.getElementById("conn-bluetooth");
  const btnUsb = document.getElementById("conn-usb");
  
  if (type === "bluetooth") {
    btnBt.classList.add("selected");
    btnUsb.classList.remove("selected");
    startDeviceScanningSim();
  } else {
    btnBt.classList.remove("selected");
    btnUsb.classList.add("selected");
    startDeviceScanningSim();
  }
}

// Starts auto bluetooth scanning simulation
function startDeviceScanningSim() {
  const statusTxt = document.getElementById("device-discovery-status");
  const progressBox = document.getElementById("device-progress-bar-container");
  const progressVal = document.getElementById("device-progress-bar");
  const deviceList = document.getElementById("discovered-devices-list");

  if (!statusTxt || !progressBox || !progressVal || !deviceList) return;

  statusTxt.textContent = "Scanning for devices...";
  progressBox.style.display = "block";
  progressVal.style.style = "0%";
  deviceList.innerHTML = "";

  let pct = 0;
  const timer = setInterval(() => {
    pct += 25;
    progressVal.style.width = `${pct}%`;

    if (pct >= 100) {
      clearInterval(timer);
      progressBox.style.display = "none";
      statusTxt.textContent = "Devices Discovered";

      if (connectionType === "bluetooth") {
        window.AVAILABLE_DEVICES.forEach(dev => {
          const div = document.createElement("div");
          div.className = "crop-select-item interactive";
          div.setAttribute("onclick", `triggerDeviceConnectionPair('${dev.name}')`);
          div.innerHTML = `
            <div class="crop-details">
              <div class="crop-avatar"><i class="fab fa-bluetooth"></i></div>
              <div style="text-align: left;">
                <strong style="font-size: 0.9rem; display: block;">${dev.name}</strong>
                <span style="font-size: 0.65rem; color: var(--text-muted);">Signal: ${dev.signal}/5 bars</span>
              </div>
            </div>
            <i class="fas fa-link" style="color: var(--primary-color);"></i>
          `;
          deviceList.appendChild(div);
        });
      } else {
        // USB Direct connection
        const div = document.createElement("div");
        div.className = "crop-select-item interactive";
        div.setAttribute("onclick", `triggerDeviceConnectionPair('AgroShield USB Link')`);
        div.innerHTML = `
          <div class="crop-details">
            <div class="crop-avatar"><i class="fas fa-usb"></i></div>
            <div style="text-align: left;">
              <strong style="font-size: 0.9rem; display: block;">USB OTG Cable Detected</strong>
              <span style="font-size: 0.65rem; color: var(--text-muted);">Direct connection link ready</span>
            </div>
          </div>
          <i class="fas fa-link" style="color: var(--primary-color);"></i>
        `;
        deviceList.appendChild(div);
      }
    }
  }, 300);
}

// Auto starts scan when device setup screen loads
document.addEventListener("deviceScreenInit", () => {
  startDeviceScanningSim();
});

function triggerDeviceConnectionPair(deviceName) {
  const statusTxt = document.getElementById("device-discovery-status");
  const progressBox = document.getElementById("device-progress-bar-container");
  const progressVal = document.getElementById("device-progress-bar");
  const deviceList = document.getElementById("discovered-devices-list");

  statusTxt.textContent = `Connecting to ${deviceName}...`;
  progressBox.style.display = "block";
  progressVal.style.width = "0%";
  deviceList.innerHTML = "";

  if (window.connectDevice) {
    window.connectDevice(connectionType, deviceName, 
      (progress) => {
        progressVal.style.width = `${progress}%`;
      },
      (deviceState) => {
        progressBox.style.display = "none";
        statusTxt.innerHTML = `<i class="fas fa-check" style="color: var(--primary-color);"></i> Connected to ${deviceName}`;
        document.getElementById("device-setup-continue-btn").removeAttribute("disabled");
        document.getElementById("device-setup-continue-btn").style.opacity = "1";
        
        // Sync values to Dashboard Device Card
        syncDeviceDataToDashboardCards(deviceState);
      }
    );
  }
}

function syncDeviceDataToDashboardCards(deviceState) {
  document.getElementById("dash-device-name").textContent = deviceState.name;
  document.getElementById("dash-device-sync").textContent = deviceState.lastSync;
  document.getElementById("dash-device-battery").textContent = `${deviceState.battery}%`;
  document.getElementById("dash-device-signal").textContent = deviceState.signal >= 4 ? "Excellent" : "Good";
  document.getElementById("dash-device-calibration").textContent = deviceState.calibrationStatus;

  const badge = document.getElementById("dash-device-badge");
  if (deviceState.connected) {
    badge.className = "card-badge badge-success";
    badge.textContent = "Connected";
  } else {
    badge.className = "card-badge badge-danger";
    badge.textContent = "Disconnected";
  }
}

// 7. Dashboard elements rendering
function renderActiveCropsDashboard() {
  const container = document.getElementById("dashboard-active-crops-list");
  if (!container) return;
  container.innerHTML = "";

  STATE.selectedCrops.forEach(crop => {
    // Generate realistic status per crop
    let stage = "Vegetative";
    let waterNeed = "Optimal";
    let risk = "Low";

    if (crop === "Rice (Paddy)") {
      stage = "Vegetative";
      waterNeed = "Optimal (42%)";
    } else if (crop === "Wheat") {
      stage = "Seedling";
      waterNeed = "Irrigate (32%)";
      risk = "Medium Pest";
    }

    const div = document.createElement("div");
    div.className = "dashboard-crop-card interactive";
    div.setAttribute("onclick", `navigateToCropDetails('${crop}')`);
    div.innerHTML = `
      <div class="crop-header">
        <span>${crop}</span>
        <i class="fas fa-chevron-right" style="font-size: 0.75rem; opacity: 0.5;"></i>
      </div>
      <div class="crop-param" style="margin-top: 6px;">
        <span style="opacity: 0.7;">Stage:</span>
        <span class="crop-param-value">${stage}</span>
      </div>
      <div class="crop-param">
        <span style="opacity: 0.7;">Moisture:</span>
        <span class="crop-param-value">${waterNeed}</span>
      </div>
      <div class="crop-param">
        <span style="opacity: 0.7;">Risk:</span>
        <span class="crop-param-value" style="color: ${risk.includes('Pest') ? '#FF9800' : 'var(--primary-color)'};">${risk}</span>
      </div>
    `;
    container.appendChild(div);
  });
}

function navigateToCropDetails(cropName) {
  navigateToScreen("crop-detail-page");
  const dropdown = document.getElementById("crop-page-selector");
  if (dropdown) {
    dropdown.value = cropName;
    loadCropDetailPage(cropName);
  }
}

function renderWeatherForecast() {
  const container = document.getElementById("weather-forecast-list");
  if (!container) return;
  container.innerHTML = "";

  const forecast = window.OFFLINE_STATE.offlineDB.weatherCached.forecast;
  forecast.forEach(day => {
    let icon = "fa-sun";
    let color = "#FFB300";

    if (day.condition.includes("Cloudy")) {
      icon = "fa-cloud-sun";
      color = "#90A4AE";
    } else if (day.condition.includes("Rain")) {
      icon = "fa-cloud-showers-heavy";
      color = "var(--secondary-color)";
    } else if (day.condition.includes("Thunderstorms")) {
      icon = "fa-cloud-bolt";
      color = "var(--danger-color)";
    }

    const div = document.createElement("div");
    div.style = "display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; border-bottom: 1.5px solid var(--border-color); padding-bottom: 6px;";
    div.innerHTML = `
      <span style="font-weight: 700; width: 80px;">${day.day}</span>
      <div style="display: flex; align-items: center; gap: 8px; width: 120px;">
        <i class="fas ${icon}" style="color: ${color}; font-size: 0.95rem;"></i>
        <span>${day.condition}</span>
      </div>
      <div style="width: 50px; text-align: right; font-weight: 700;">${day.temp}</div>
      <div style="width: 40px; text-align: right; color: var(--secondary-color); font-weight: 600;">${day.rain}</div>
    `;
    container.appendChild(div);
  });
}

// Interactive Analytics tabs
function renderChartSelectorTabs() {
  const container = document.getElementById("chart-toggle-buttons");
  if (!container) return;
  container.innerHTML = "";

  const tabs = [
    { key: "moisture", label: "Moisture Trend", canvasId: "moistureChart" },
    { key: "temp", label: "Temperature", canvasId: "tempChart" },
    { key: "water", label: "Water Used", canvasId: "waterChart" },
    { key: "yield", label: "Yield History", canvasId: "yieldChart" }
  ];

  tabs.forEach(tab => {
    const isSelected = STATE.activeChartTab === tab.key;
    const btn = document.createElement("button");
    btn.className = `option-btn ${isSelected ? 'selected' : ''}`;
    btn.style = "padding: 6px 12px; font-size: 0.75rem; border-radius: 30px; white-space: nowrap;";
    btn.textContent = tab.label;
    btn.onclick = () => {
      // Toggle charts visibility in DOM
      tabs.forEach(t => {
        const c = document.getElementById(t.canvasId);
        if (c) c.style.display = t.canvasId === tab.canvasId ? "block" : "none";
      });
      
      STATE.activeChartTab = tab.key;
      renderChartSelectorTabs();
    };
    container.appendChild(btn);
  });
}

// 8. Crop Details Page Calculations
function populateCropsDetailPageDropdown() {
  const dropdown = document.getElementById("crop-page-selector");
  if (!dropdown) return;
  dropdown.innerHTML = "";

  STATE.selectedCrops.forEach(crop => {
    const opt = document.createElement("option");
    opt.value = crop;
    opt.textContent = crop;
    dropdown.appendChild(opt);
  });
  
  loadCropDetailPage(STATE.selectedCrops[0] || "Rice (Paddy)");
}

let activeStageIndex = 1; // Vegetative default

function setGrowthStageIndex(idx) {
  activeStageIndex = idx;
  
  const steps = document.querySelectorAll("#crop-growth-timeline .stage-step");
  steps.forEach((step, sIdx) => {
    step.className = "stage-step";
    if (sIdx === idx) step.classList.add("active");
    else if (sIdx < idx) step.classList.add("completed");
  });

  // Load custom stage recommendations
  const adviceList = [
    "Seedling: Roots are tender. Keep soil moisture at 35-40%. Drip feed trace phosphate fertilizers.",
    "Vegetative: Active stem growth. Soil moisture should stay at 42-45%. Apply Nitrogen (Urea) boosters.",
    "Flowering: Highest water need. Keep soil damp at 50%. Avoid pesticide spraying to prevent flower drops.",
    "Fruiting: High potassium need (MOP) to weight the grains. Maintain moisture at 40%.",
    "Harvest: Stop irrigation 10 days before harvest to dry soil. Collect grain moisture metrics (target <14%)."
  ];
  
  document.getElementById("crop-stage-advice-text").textContent = adviceList[idx] || adviceList[1];
}

function loadCropDetailPage(cropName) {
  // Reset sliders NPK based on crop
  const defaults = {
    "Rice (Paddy)": { n: 45, p: 32, k: 55, ph: 6.8 },
    "Wheat": { n: 38, p: 26, k: 45, ph: 6.5 },
    "Cotton": { n: 50, p: 35, k: 60, ph: 7.2 },
    "default": { n: 40, p: 30, k: 50, ph: 6.8 }
  };

  const cVals = defaults[cropName] || defaults.default;
  document.getElementById("npk-n-slider").value = cVals.n;
  document.getElementById("npk-p-slider").value = cVals.p;
  document.getElementById("npk-k-slider").value = cVals.k;
  document.getElementById("npk-ph-slider").value = cVals.ph;

  updateSoilIntelligenceCalcs();
  runWaterPlannerCalcs(cropName);
  runYieldPredictionCalcs(cropName);
}

function updateSoilIntelligenceCalcs() {
  const n = parseInt(document.getElementById("npk-n-slider").value);
  const p = parseInt(document.getElementById("npk-p-slider").value);
  const k = parseInt(document.getElementById("npk-k-slider").value);
  const ph = parseFloat(document.getElementById("npk-ph-slider").value);

  document.getElementById("npk-n-val").textContent = n;
  document.getElementById("npk-p-val").textContent = p;
  document.getElementById("npk-k-val").textContent = k;
  document.getElementById("npk-ph-val").textContent = ph;

  if (window.getSoilHealthRating) {
    const report = window.getSoilHealthRating(n, p, k, ph);
    
    const badge = document.getElementById("soil-health-rating-badge");
    badge.textContent = `${report.status} (${report.score}/100)`;
    
    if (report.status === "Optimal") badge.className = "card-badge badge-success";
    else if (report.status === "Moderate") badge.className = "card-badge badge-warning";
    else badge.className = "card-badge badge-danger";

    // render recommendations
    const adviceList = document.getElementById("soil-npk-advices-list");
    adviceList.innerHTML = "";
    if (report.recommendations.length === 0) {
      adviceList.innerHTML = `<i class="fas fa-check-circle" style="color: var(--primary-color);"></i> Nutrients are well balanced. Maintain organic vermicompost addition.`;
    } else {
      report.recommendations.forEach(rec => {
        const li = document.createElement("div");
        li.style = "margin-bottom: 6px; display: flex; align-items: flex-start; gap: 8px;";
        li.innerHTML = `<i class="fas fa-circle-exclamation" style="color: #FF9800; margin-top: 2px;"></i> <span>${rec}</span>`;
        adviceList.appendChild(li);
      });
    }
  }
}

function runWaterPlannerCalcs(cropName) {
  const moisture = 42; // Simulated device moisture
  const rainProb = 12; // Simulated weather probability
  
  if (window.calculateWaterSchedule) {
    const calc = window.calculateWaterSchedule(cropName, STATE.farmSize, moisture, rainProb);
    
    document.getElementById("water-planner-liters").textContent = `${calc.litersRequired.toLocaleString()} L`;
    document.getElementById("water-planner-frequency").textContent = calc.frequency;
    document.getElementById("water-planner-advice").textContent = calc.advice;
    document.getElementById("water-planner-score-badge").textContent = `${calc.efficiencyScore}% Efficiency`;
  }
}

function selectPestFrequency(freq) {
  STATE.pestSprayFrequency = freq;
  
  const btnL = document.getElementById("pest-freq-low");
  const btnM = document.getElementById("pest-freq-mid");
  const btnH = document.getElementById("pest-freq-high");

  [btnL, btnM, btnH].forEach(btn => {
    if (btn) btn.classList.remove("selected");
  });

  if (freq === "low") btnL.classList.add("selected");
  else if (freq === "medium") btnM.classList.add("selected");
  else if (freq === "high") btnH.classList.add("selected");

  const cropDropdown = document.getElementById("crop-page-selector");
  runYieldPredictionCalcs(cropDropdown.value || "Rice (Paddy)");
}

function runYieldPredictionCalcs(cropName) {
  // Yield estimator math logic
  const bases = {
    "Rice (Paddy)": 4.5,
    "Wheat": 3.4,
    "Cotton": 2.1,
    "Sugarcane": 30.0,
    "default": 3.0
  };

  const base = bases[cropName] || bases.default;
  let multiplier = 1.0;

  if (STATE.pestSprayFrequency === "medium") multiplier = 1.15; // standard gives optimal boost
  else if (STATE.pestSprayFrequency === "high") multiplier = 1.05; // high gives slight decrease due to soil chemical toxicity

  const result = (base * multiplier).toFixed(1);
  document.getElementById("yield-predict-val").textContent = `${result} Tons / Acre`;
}

// 9. AI Advisor Chat Interface
function renderChatInterfaceHistory() {
  const container = document.getElementById("chat-history-box");
  if (!container) return;
  container.innerHTML = "";

  window.AI_ADVISOR_STATE.chatHistory.forEach(chat => {
    const isAI = chat.sender === "ai";
    const div = document.createElement("div");
    div.className = `chat-bubble ${isAI ? 'ai' : 'user'}`;
    
    let confidenceHtml = "";
    if (isAI && chat.confidence) {
      confidenceHtml = `<div style="font-size: 0.65rem; color: var(--primary-color); font-weight: 700; margin-top: 4px;"><i class="fas fa-brain"></i> AI Confidence: ${chat.confidence}%</div>`;
    }

    div.innerHTML = `
      <div>${chat.text}</div>
      ${confidenceHtml}
      <div class="bubble-time">${chat.time}</div>
    `;
    container.appendChild(div);
  });

  // Scroll to bottom
  container.scrollTop = container.scrollHeight;
}

function renderQuickPromptsChips() {
  const container = document.getElementById("chat-prompt-chips");
  if (!container) return;
  container.innerHTML = "";

  window.AI_ADVISOR_STATE.samplePrompts.forEach(p => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.style = "padding: 6px 12px; font-size: 0.72rem; border-radius: 30px; white-space: nowrap;";
    btn.textContent = p.text;
    btn.onclick = () => {
      triggerQuickPrompt(p.text);
    };
    container.appendChild(btn);
  });
}

function triggerQuickPrompt(promptText) {
  const input = document.getElementById("chat-input");
  if (input) {
    input.value = promptText;
    sendMessage();
  }
}

function sendMessage() {
  const input = document.getElementById("chat-input");
  if (!input || !input.value.trim()) return;

  const msg = input.value.trim();
  input.value = "";

  if (window.sendAIChatMessage) {
    // Show user message immediately
    window.sendAIChatMessage(msg, STATE.language, (updatedHistory) => {
      renderChatInterfaceHistory();
    });

    // Render typing loader bubble
    const container = document.getElementById("chat-history-box");
    const loader = document.createElement("div");
    loader.className = "chat-bubble ai";
    loader.id = "chat-typing-loader";
    loader.innerHTML = `<i class="fas fa-ellipsis fa-fade" style="font-size: 1.25rem;"></i>`;
    container.appendChild(loader);
    container.scrollTop = container.scrollHeight;
  }
}

function clearChatHistory() {
  window.AI_ADVISOR_STATE.chatHistory = [
    { sender: "ai", text: "History cleared. Ask me a question about weather, mandi, or crop protection.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  ];
  renderChatInterfaceHistory();
}

// 10. Farm History logs list
let historyFilter = "all";

function renderHistoryTimeline() {
  const container = document.getElementById("history-timeline-list");
  if (!container) return;
  container.innerHTML = "";

  // Combine static logs + scanner records
  let allLogs = [...STATE.historyLogs];
  
  if (window.getScanHistory) {
    const scanRecs = window.getScanHistory();
    scanRecs.forEach(rec => {
      allLogs.push({
        id: rec.id,
        date: rec.date,
        type: "scanner",
        title: `Leaf Scan: ${rec.crop}`,
        desc: `${rec.disease} detected. Confidence: ${rec.confidence}%. Action: ${rec.treatment}`,
        icon: "fa-camera"
      });
    });
  }

  // Sort logs by id/date descending
  allLogs = allLogs.sort((a,b) => b.id - a.id);

  // Filter logs
  if (historyFilter === "today") {
    allLogs = allLogs.filter(log => log.date.includes("Today"));
  } else if (historyFilter === "7days") {
    allLogs = allLogs.filter(log => !log.date.includes("30 days") && !log.date.includes("3 days"));
  }

  allLogs.forEach(log => {
    const div = document.createElement("div");
    div.className = "app-card";
    div.style = "display: flex; gap: 12px; align-items: flex-start;";
    
    let color = "var(--primary-color)";
    if (log.type === "alert") color = "var(--danger-color)";
    else if (log.type === "irrigation") color = "var(--secondary-color)";

    div.innerHTML = `
      <div class="crop-avatar" style="color: ${color};"><i class="fas ${log.icon}"></i></div>
      <div style="flex: 1;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong style="font-size: 0.88rem;">${log.title}</strong>
          <span style="font-size: 0.65rem; color: var(--text-muted); font-weight: 600;">${log.date}</span>
        </div>
        <p style="font-size: 0.76rem; color: var(--text-muted); margin-top: 4px; line-height: 1.4;">${log.desc}</p>
      </div>
    `;
    container.appendChild(div);
  });
}

function filterHistoryTimeline(filterKey) {
  historyFilter = filterKey;
  
  const buttons = ["all", "today", "7days", "30days"];
  buttons.forEach(k => {
    const btn = document.getElementById(`filter-history-${k}`);
    if (btn) {
      if (k === filterKey) btn.classList.add("selected");
      else btn.classList.remove("selected");
    }
  });

  renderHistoryTimeline();
}

function filterHistoryLogs() {
  const query = document.getElementById("history-search-input").value.toLowerCase();
  const items = document.querySelectorAll("#history-timeline-list .app-card");
  
  items.forEach(item => {
    const text = item.textContent.toLowerCase();
    if (text.includes(query)) {
      item.style.display = "flex";
    } else {
      item.style.display = "none";
    }
  });
}

function exportHistoryLogsReport() {
  alert("Generating PDF Report... \nDownloaded: AgroShield_Farm_Report.pdf (Offline Backup Saved)");
}

// 11. Settings initial triggers
function setupSettingsInitialValues() {
  document.getElementById("settings-large-text").checked = STATE.accessibility.largeText;
  document.getElementById("settings-high-contrast").checked = STATE.accessibility.highContrast;
  
  const langNames = {
    en: "English", hi: "Hindi", mr: "Marathi", gu: "Gujarati", te: "Telugu", ta: "Tamil"
  };
  document.getElementById("settings-lang-button-text").textContent = `Selected Language: ${langNames[STATE.language] || 'English'}`;
}

function backupFarmDatabase() {
  alert("Cloud Sync Successful!\nAll local database sensor configs backed up successfully.");
}

function clearCacheAndReset() {
  if (confirm("Reset application? All onboarding data, device configurations, and history logs will be cleared.")) {
    localStorage.clear();
    location.reload();
  }
}

// 12. Modal dialog panels controls
function openLanguageSelectModal() {
  const modal = document.getElementById("language-select-modal");
  const list = document.getElementById("language-options-list");
  if (!modal || !list) return;

  list.innerHTML = "";
  
  // Load languages
  for (let key in window.LANGUAGES) {
    const lang = window.LANGUAGES[key];
    const isSelected = STATE.language === key;
    
    const btn = document.createElement("button");
    btn.className = `crop-select-item ${isSelected ? 'selected' : ''}`;
    btn.style = "width: 100%; text-align: left;";
    btn.onclick = () => {
      STATE.language = key;
      if (window.updateLanguage) {
        window.updateLanguage(key);
      }
      closeLanguageSelectModal();
      setupSettingsInitialValues();
    };

    btn.innerHTML = `
      <div style="text-align: left;">
        <strong>${lang.native}</strong>
        <span style="font-size: 0.72rem; color: var(--text-muted); display: block;">${lang.name}</span>
      </div>
      ${isSelected ? '<i class="fas fa-circle-check" style="color: var(--primary-color);"></i>' : ''}
    `;
    list.appendChild(btn);
  }

  modal.style.display = "flex";
}

function closeLanguageSelectModal() {
  document.getElementById("language-select-modal").style.display = "none";
}

// Mandi Commodity Pricing modal
function openMandiModal() {
  const modal = document.getElementById("mandi-price-modal");
  const list = document.getElementById("mandi-prices-modal-list");
  if (!modal || !list) return;

  list.innerHTML = "";
  
  if (window.searchMandiPrices) {
    const prices = window.searchMandiPrices("", STATE.state);
    prices.forEach(item => {
      const isUp = item.trend === "up";
      const trendColor = isUp ? "var(--primary-color)" : item.trend === "down" ? "var(--danger-color)" : "var(--text-muted)";
      const trendIcon = isUp ? "fa-arrow-trend-up" : item.trend === "down" ? "fa-arrow-trend-down" : "fa-equals";

      const div = document.createElement("div");
      div.className = "app-card";
      div.style = "margin-bottom: 0; padding: 10px;";
      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <strong style="font-size: 0.88rem; display: block;">${item.crop}</strong>
            <span style="font-size: 0.65rem; color: var(--text-muted);">${item.state} | Market: ${item.market}</span>
          </div>
          <div style="text-align: right;">
            <strong style="font-size: 0.95rem; display: block; color: var(--primary-color);">${item.price}</strong>
            <span style="font-size: 0.65rem; color: ${trendColor}; font-weight: 700;">
              <i class="fas ${trendIcon}"></i> ${item.change}
            </span>
          </div>
        </div>
      `;
      list.appendChild(div);
    });
  }

  modal.style.display = "flex";
}

function closeMandiModal() {
  document.getElementById("mandi-price-modal").style.display = "none";
}

function filterMandiPricesModal() {
  const query = document.getElementById("mandi-search-input").value;
  const list = document.getElementById("mandi-prices-modal-list");
  if (!list || !window.searchMandiPrices) return;

  list.innerHTML = "";
  const filtered = window.searchMandiPrices(query, STATE.state);
  
  filtered.forEach(item => {
    const isUp = item.trend === "up";
    const trendColor = isUp ? "var(--primary-color)" : item.trend === "down" ? "var(--danger-color)" : "var(--text-muted)";
    const trendIcon = isUp ? "fa-arrow-trend-up" : item.trend === "down" ? "fa-arrow-trend-down" : "fa-equals";

    const div = document.createElement("div");
    div.className = "app-card";
    div.style = "margin-bottom: 0; padding: 10px;";
    div.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <strong style="font-size: 0.88rem; display: block;">${item.crop}</strong>
          <span style="font-size: 0.65rem; color: var(--text-muted);">${item.state} | Market: ${item.market}</span>
        </div>
        <div style="text-align: right;">
          <strong style="font-size: 0.95rem; display: block; color: var(--primary-color);">${item.price}</strong>
          <span style="font-size: 0.65rem; color: ${trendColor}; font-weight: 700;">
            <i class="fas ${trendIcon}"></i> ${item.change}
          </span>
        </div>
      </div>
    `;
    list.appendChild(div);
  });
}

// Government Schemes modal
function openSchemesModal() {
  const modal = document.getElementById("schemes-modal");
  const list = document.getElementById("schemes-modal-list");
  if (!modal || !list) return;

  list.innerHTML = "";

  if (window.getRecommendedSchemes) {
    const schemes = window.getRecommendedSchemes(STATE.selectedCrops, STATE.farmSize);
    schemes.forEach(sc => {
      const div = document.createElement("div");
      div.className = "app-card";
      div.style = "margin-bottom: 0; padding: 12px;";
      div.innerHTML = `
        <strong style="font-size: 0.88rem; color: var(--primary-color); display: block; margin-bottom: 4px;">${sc.name}</strong>
        <p style="font-size: 0.74rem; line-height: 1.4; color: var(--text-color); margin-bottom: 8px;">${sc.desc}</p>
        <div style="font-size: 0.7rem; background-color: var(--bg-color); padding: 8px; border-radius: 6px; display: flex; flex-direction: column; gap: 4px;">
          <div><strong style="opacity: 0.8;">Eligibility:</strong> ${sc.eligibility}</div>
          <div><strong style="opacity: 0.8;">Benefits:</strong> ${sc.benefits}</div>
          <div style="border-top: 1px solid var(--border-color); padding-top: 4px; margin-top: 4px; color: var(--secondary-color);">
            <strong>How to Apply:</strong> ${sc.apply}
          </div>
        </div>
      `;
      list.appendChild(div);
    });
  }

  modal.style.display = "flex";
}

function closeSchemesModal() {
  document.getElementById("schemes-modal").style.display = "none";
}

// 13. AI Crop Disease Scanner Triggers
function triggerDiseaseScan() {
  const pBox = document.getElementById("scanner-progress-bar-container");
  const pVal = document.getElementById("scanner-progress-bar");
  const statusTxt = document.getElementById("scanner-status-text");
  const resultsCard = document.getElementById("scanner-results-card");
  const captureBtn = document.getElementById("scanner-capture-btn");

  if (!pBox || !pVal || !statusTxt || !resultsCard || !captureBtn) return;

  pBox.style.display = "block";
  pVal.style.width = "0%";
  statusTxt.textContent = "Analyzing leaf image with Computer Vision...";
  resultsCard.style.display = "none";
  captureBtn.setAttribute("disabled", "true");

  // Add scanning visual overlays sweeps to camera
  document.getElementById("scanner-viewport").classList.add("scanning");

  const cropDropdown = document.getElementById("crop-page-selector");
  const currentCrop = cropDropdown ? cropDropdown.value : STATE.selectedCrops[0];

  if (window.simulateDiseaseScan) {
    window.simulateDiseaseScan(currentCrop, 
      (progress) => {
        pVal.style.width = `${progress}%`;
      },
      (report) => {
        // Complete
        pBox.style.display = "none";
        document.getElementById("scanner-viewport").classList.remove("scanning");
        statusTxt.innerHTML = `<i class="fas fa-circle-check" style="color: var(--primary-color);"></i> Leaf Analysis Complete!`;
        captureBtn.removeAttribute("disabled");

        // Fill results card
        document.getElementById("scan-result-disease-name").textContent = report.disease;
        document.getElementById("scan-result-confidence").textContent = `${report.confidence}%`;
        document.getElementById("scan-result-affected").textContent = report.affectedArea;
        document.getElementById("scan-result-severity").textContent = report.severity;
        document.getElementById("scan-result-description").textContent = report.description;
        document.getElementById("scan-result-organic").textContent = report.organic;
        document.getElementById("scan-result-chemical").textContent = report.chemical;
        document.getElementById("scan-result-water").textContent = report.waterAdvice;
        document.getElementById("scan-result-isolation").textContent = report.isolation;

        // Severity badge design
        const severityBadge = document.getElementById("scan-result-severity");
        severityBadge.className = "card-badge";
        if (report.severity === "Severe") severityBadge.classList.add("badge-danger");
        else if (report.severity === "High" || report.severity === "Moderate") severityBadge.classList.add("badge-warning");
        else severityBadge.classList.add("badge-success");

        resultsCard.style.display = "block";
        resultsCard.scrollIntoView({ behavior: "smooth" });
      }
    );
  }
}

function triggerFilePicker() {
  document.getElementById("scanner-file-input").click();
}

function triggerUploadDiseaseScan(files) {
  if (files.length === 0) return;
  triggerDiseaseScan();
}

// 14. Emergency SOS Overlay Hub
function toggleSOSOverlay(show) {
  const overlay = document.getElementById("emergency-overlay");
  if (!overlay) return;

  if (show) {
    overlay.classList.add("active");
    // Render SOS offline guides list
    const list = document.getElementById("sos-offline-guides-list");
    if (list && window.OFFLINE_STATE) {
      list.innerHTML = "";
      window.OFFLINE_STATE.offlineDB.emergencyInstructions[0].steps.forEach(step => {
        const li = document.createElement("li");
        li.style.marginBottom = "6px";
        li.textContent = step;
        list.appendChild(li);
      });
    }
  } else {
    overlay.classList.remove("active");
  }
}

// 15. Persistence Save / Load
function saveState() {
  localStorage.setItem("agroshield_app_state", JSON.stringify(STATE));
}

function loadSavedState() {
  const cached = localStorage.getItem("agroshield_app_state");
  if (cached) {
    Object.assign(STATE, JSON.parse(cached));
    
    // Auto restore accessibility CSS rules
    toggleLargeTextSetting(STATE.accessibility.largeText);
    toggleHighContrastSetting(STATE.accessibility.highContrast);
  }
}

// Expose state and navigate function globally for HTML links
window.STATE = STATE;
window.navigateToScreen = navigateToScreen;
window.goToOnboardingStep = goToOnboardingStep;
window.completeOnboardingFlow = completeOnboardingFlow;
window.selectExperience = selectExperience;
window.selectIrrigation = selectIrrigation;
window.toggleCropSelection = toggleCropSelection;
window.addCustomCropItem = addCustomCropItem;
window.filterCropSelectionList = filterCropSelectionList;
window.toggleLargeTextSetting = toggleLargeTextSetting;
window.toggleHighContrastSetting = toggleHighContrastSetting;
window.toggleDarkModeSetting = toggleDarkModeSetting;
window.toggleOfflineModeSetting = toggleOfflineModeSetting;
window.selectConnectionType = selectConnectionType;
window.triggerDeviceConnectionPair = triggerDeviceConnectionPair;
window.navigateToCropDetails = navigateToCropDetails;
window.setGrowthStageIndex = setGrowthStageIndex;
window.updateSoilIntelligenceCalcs = updateSoilIntelligenceCalcs;
window.selectPestFrequency = selectPestFrequency;
window.sendMessage = sendMessage;
window.clearChatHistory = clearChatHistory;
window.filterHistoryTimeline = filterHistoryTimeline;
window.filterHistoryLogs = filterHistoryLogs;
window.exportHistoryLogsReport = exportHistoryLogsReport;
window.openLanguageSelectModal = openLanguageSelectModal;
window.closeLanguageSelectModal = closeLanguageSelectModal;
window.openMandiModal = openMandiModal;
window.closeMandiModal = closeMandiModal;
window.filterMandiPricesModal = filterMandiPricesModal;
window.openSchemesModal = openSchemesModal;
window.closeSchemesModal = closeSchemesModal;
window.triggerDiseaseScan = triggerDiseaseScan;
window.triggerFilePicker = triggerFilePicker;
window.triggerUploadDiseaseScan = triggerUploadDiseaseScan;
window.toggleSOSOverlay = toggleSOSOverlay;
window.populateDistricts = populateDistricts;
console.log("App Master Coordinator Loaded.");
