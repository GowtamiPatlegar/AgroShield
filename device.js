// AgroShield IoT Device Simulation Module
// Manages Bluetooth/USB pairing states, real-time sensor streams, and troubleshooting logs

const DEVICE_STATE = {
  connected: false,
  connectionType: null, // 'bluetooth' or 'usb'
  name: "AgroShield Smart Hub v2",
  id: "AS-HUB-9021",
  battery: 88,
  signal: 4, // 1 to 5 bars
  calibrationStatus: "Calibrated", // 'Calibrated', 'Needs Calibration', 'Calibrating...'
  lastSync: "Just Now",
  sensors: {
    soilMoisture: 42, // in %
    soilTemp: 26.5,   // in °C
    nitrogen: 45,     // mg/kg
    phosphorus: 32,   // mg/kg
    potassium: 55,    // mg/kg
    ph: 6.8
  }
};

const AVAILABLE_DEVICES = [
  { name: "AgroShield Smart Hub v2", id: "AS-HUB-9021", type: "bluetooth", signal: 4 },
  { name: "AgroShield Soil Probe #12", id: "AS-PROBE-1022", type: "bluetooth", signal: 3 },
  { name: "AgroShield Node Sensor #04", id: "AS-NODE-0004", type: "bluetooth", signal: 5 }
];

function connectDevice(type, deviceName, progressCallback, completionCallback) {
  DEVICE_STATE.connectionType = type;
  DEVICE_STATE.name = deviceName || (type === "usb" ? "AgroShield USB Cable Link" : "AgroShield Smart Hub v2");
  
  let progress = 0;
  const interval = setInterval(() => {
    progress += 20;
    if (progressCallback) progressCallback(progress);
    
    if (progress >= 100) {
      clearInterval(interval);
      DEVICE_STATE.connected = true;
      DEVICE_STATE.lastSync = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      DEVICE_STATE.battery = Math.floor(Math.random() * 20) + 80; // 80% to 100%
      DEVICE_STATE.signal = Math.floor(Math.random() * 2) + 4; // 4 or 5 bars
      
      // Save to localStorage
      localStorage.setItem("agroshield_device", JSON.stringify(DEVICE_STATE));
      
      if (completionCallback) completionCallback(DEVICE_STATE);
      
      // Dispatch sync event
      document.dispatchEvent(new CustomEvent("deviceConnected", { detail: DEVICE_STATE }));
    }
  }, 400);
}

function disconnectDevice() {
  DEVICE_STATE.connected = false;
  DEVICE_STATE.connectionType = null;
  localStorage.setItem("agroshield_device", JSON.stringify(DEVICE_STATE));
  document.dispatchEvent(new CustomEvent("deviceDisconnected"));
}

function runCalibration(progressCallback, completionCallback) {
  DEVICE_STATE.calibrationStatus = "Calibrating...";
  document.dispatchEvent(new CustomEvent("deviceCalibrationStart"));

  let progress = 0;
  const interval = setInterval(() => {
    progress += 25;
    if (progressCallback) progressCallback(progress);

    if (progress >= 100) {
      clearInterval(interval);
      DEVICE_STATE.calibrationStatus = "Calibrated";
      DEVICE_STATE.sensors.soilMoisture = Math.floor(Math.random() * 10) + 38; // Recalibrate with slightly new values
      DEVICE_STATE.sensors.nitrogen = Math.floor(Math.random() * 15) + 40;
      DEVICE_STATE.sensors.phosphorus = Math.floor(Math.random() * 10) + 28;
      DEVICE_STATE.sensors.potassium = Math.floor(Math.random() * 15) + 50;
      DEVICE_STATE.sensors.ph = parseFloat((Math.random() * 0.8 + 6.2).toFixed(1));

      localStorage.setItem("agroshield_device", JSON.stringify(DEVICE_STATE));
      
      if (completionCallback) completionCallback(DEVICE_STATE);
      document.dispatchEvent(new CustomEvent("deviceCalibrationComplete", { detail: DEVICE_STATE }));
    }
  }, 500);
}

function getTroubleshootingSteps() {
  return [
    {
      title: "Device Not Found",
      desc: "Ensure the AgroShield Smart Hub is turned on. The green indicator LED should be blinking. Keep it within 5 meters of your smartphone."
    },
    {
      title: "Calibration Error",
      desc: "If calibration fails, clean the metal sensor probes with a dry cloth, insert them completely into the soil, and ensure the soil is slightly damp."
    },
    {
      title: "Connection Drops Frequently",
      desc: "Check if the battery level is low (less than 15%). Charge the device using the provided USB Solar Charger, or position the hub closer to your fields."
    },
    {
      title: "USB Connection Issue",
      desc: "If using USB OTG, check that your phone settings allow USB OTG connections. Try disconnecting and reconnecting the cable."
    }
  ];
}

// Load cached device state on startup
const cachedDevice = localStorage.getItem("agroshield_device");
if (cachedDevice) {
  Object.assign(DEVICE_STATE, JSON.parse(cachedDevice));
}

// Export modules
window.DEVICE_STATE = DEVICE_STATE;
window.AVAILABLE_DEVICES = AVAILABLE_DEVICES;
window.connectDevice = connectDevice;
window.disconnectDevice = disconnectDevice;
window.runCalibration = runCalibration;
window.getTroubleshootingSteps = getTroubleshootingSteps;
console.log("Device Module Loaded.");
