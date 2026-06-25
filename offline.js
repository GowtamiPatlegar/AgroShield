// AgroShield Offline Sync and Cache Manager
// Simulates offline data storage and queues operations when internet connectivity is lost

const OFFLINE_STATE = {
  isOffline: !navigator.onLine,
  syncQueue: [],
  offlineDB: {
    weatherCached: {
      temp: "32°C",
      humidity: "68%",
      rainProb: "12%",
      wind: "14 km/h",
      forecast: [
        { day: "Today", temp: "32°C", condition: "Sunny", rain: "10%" },
        { day: "Tomorrow", temp: "31°C", condition: "Sunny", rain: "15%" },
        { day: "Sun", temp: "30°C", condition: "Partly Cloudy", rain: "20%" },
        { day: "Mon", temp: "29°C", condition: "Light Rain", rain: "65%" },
        { day: "Tue", temp: "30°C", condition: "Thunderstorms", rain: "80%" },
        { day: "Wed", temp: "31°C", condition: "Partly Cloudy", rain: "30%" },
        { day: "Thu", temp: "32°C", condition: "Sunny", rain: "10%" }
      ]
    },
    emergencyInstructions: [
      {
        title: "Heat Wave Advice",
        steps: [
          "Irrigate early in the morning (5:00 AM - 7:00 AM) or late in the evening.",
          "Apply mulch (dry leaves, straw) to preserve soil moisture.",
          "Construct temporary shade structures for delicate nursery crops."
        ]
      },
      {
        title: "Heavy Rain / Flood Warning",
        steps: [
          "Ensure clear drainage channels throughout the fields to prevent waterlogging.",
          "Delay fertilizer and pesticide sprays until heavy rain stops.",
          "Move harvested crops and equipment to elevated dry storage units."
        ]
      },
      {
        title: "Sudden Pest Swarm",
        steps: [
          "Isolate the infected sector immediately by netting or clearing buffer rows.",
          "Spray natural Neem Seed Kernel Extract (5% NSKE) as an organic deterrent.",
          "Coordinate with neighboring farmers to treat border rows simultaneously."
        ]
      }
    ]
  }
};

// Listen to network status changes
window.addEventListener("online", () => handleConnectionChange(true));
window.addEventListener("offline", () => handleConnectionChange(false));

function handleConnectionChange(isOnline) {
  OFFLINE_STATE.isOffline = !isOnline;
  
  const statusBanner = document.getElementById("offline-banner");
  if (statusBanner) {
    if (!isOnline) {
      statusBanner.classList.add("active");
      statusBanner.textContent = "Offline Mode Active (Using Cached Sensor Data)";
    } else {
      statusBanner.classList.remove("active");
      processSyncQueue();
    }
  }

  // Dispatch global event
  document.dispatchEvent(new CustomEvent("connectionStateChange", { detail: { isOnline } }));
}

function toggleSimulatedOffline(forceOffline) {
  handleConnectionChange(!forceOffline);
}

function queueForSync(actionType, data) {
  if (OFFLINE_STATE.isOffline) {
    OFFLINE_STATE.syncQueue.push({
      id: Date.now(),
      type: actionType,
      data: data
    });
    localStorage.setItem("agroshield_sync_queue", JSON.stringify(OFFLINE_STATE.syncQueue));
    console.log("Action queued for sync:", actionType, data);
    return true;
  }
  return false;
}

function processSyncQueue() {
  if (OFFLINE_STATE.syncQueue.length === 0) return;
  
  console.log(`Processing ${OFFLINE_STATE.syncQueue.length} queued actions...`);
  
  // Simulate API sync with a brief loading state
  OFFLINE_STATE.syncQueue.forEach(item => {
    console.log("Synced item:", item.type, item.data);
    // Trigger event for UI components to know an item has synced
    document.dispatchEvent(new CustomEvent("actionSynced", { detail: item }));
  });
  
  OFFLINE_STATE.syncQueue = [];
  localStorage.removeItem("agroshield_sync_queue");
  
  // Show sync toast
  showSyncToast();
}

function showSyncToast() {
  const toast = document.createElement("div");
  toast.className = "sync-toast";
  toast.innerHTML = `<i class="fas fa-check-circle"></i> Connected. Offline actions synced successfully.`;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.classList.add("show");
  }, 100);
  
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 500);
  }, 3000);
}

// Register PWA Service Worker (only if supported and on https/localhost)
function registerServiceWorker() {
  if ('serviceWorker' in navigator && (window.location.hostname === 'localhost' || window.location.protocol === 'https:')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('ServiceWorker registration successful with scope: ', reg.scope))
        .catch(err => console.log('ServiceWorker registration failed: ', err));
    });
  }
}

// Initial Sync Queue load
const savedQueue = localStorage.getItem("agroshield_sync_queue");
if (savedQueue) {
  OFFLINE_STATE.syncQueue = JSON.parse(savedQueue);
}

// Export modules
window.OFFLINE_STATE = OFFLINE_STATE;
window.toggleSimulatedOffline = toggleSimulatedOffline;
window.queueForSync = queueForSync;
window.registerServiceWorker = registerServiceWorker;
console.log("Offline Module Loaded.");
