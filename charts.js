// AgroShield Analytics Visualization Module
// Coordinates Chart.js rendering for soil conditions and farm water efficiency trends

let chartInstances = {};

function initAnalyticsCharts(cropType = "Rice (Paddy)") {
  // Safe check if Chart.js CDN is loaded
  if (typeof Chart === 'undefined') {
    console.warn("Chart.js is not loaded. Skipping chart initializations.");
    renderFallbackCharts();
    return;
  }

  // Destroy previous instances to prevent canvas collisions
  destroyAllCharts();

  // Crop-specific simulated data points
  const datasets = {
    "Rice (Paddy)": {
      moisture: [45, 52, 48, 55, 42, 48, 50],
      temp: [28, 29, 31, 30, 29, 32, 30],
      water: [14, 15, 12, 16, 11, 14, 15], // in kiloliters
      yield: [4.2, 4.4, 4.5, 4.8, 5.1, 5.2] // Tons/Acre
    },
    "Wheat": {
      moisture: [38, 40, 37, 42, 35, 39, 41],
      temp: [18, 19, 21, 22, 20, 21, 19],
      water: [5.8, 6.0, 5.5, 6.2, 5.2, 5.9, 6.1],
      yield: [3.1, 3.2, 3.4, 3.5, 3.8, 3.9]
    },
    "Cotton": {
      moisture: [32, 35, 31, 36, 30, 33, 34],
      temp: [30, 32, 33, 31, 32, 34, 32],
      water: [6.8, 7.0, 6.5, 7.2, 6.0, 6.9, 7.1],
      yield: [1.8, 1.9, 2.1, 2.2, 2.4, 2.5]
    },
    "default": {
      moisture: [35, 40, 38, 45, 37, 41, 42],
      temp: [25, 26, 28, 27, 26, 29, 27],
      water: [8.0, 8.5, 7.8, 9.0, 7.5, 8.2, 8.6],
      yield: [2.5, 2.7, 2.8, 3.0, 3.2, 3.3]
    }
  };

  const cropData = datasets[cropType] || datasets.default;
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const seasons = ["2021", "2022", "2023", "2024", "2025", "2026"];

  // 1. Soil Moisture Trend Chart
  const ctxMoisture = document.getElementById("moistureChart");
  if (ctxMoisture) {
    chartInstances.moisture = new Chart(ctxMoisture, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Moisture (%)',
          data: cropData.moisture,
          borderColor: '#1E7A34',
          backgroundColor: 'rgba(30, 122, 52, 0.1)',
          fill: true,
          tension: 0.4,
          borderWidth: 3,
          pointBackgroundColor: '#1E7A34',
          pointRadius: 4
        }]
      },
      options: getCommonChartOptions("Soil Moisture Level (%)")
    });
  }

  // 2. Temperature Trend Chart
  const ctxTemp = document.getElementById("tempChart");
  if (ctxTemp) {
    chartInstances.temp = new Chart(ctxTemp, {
      type: 'line',
      data: {
        labels: days,
        datasets: [{
          label: 'Temp (°C)',
          data: cropData.temp,
          borderColor: '#1976D2',
          backgroundColor: 'rgba(25, 118, 210, 0.1)',
          fill: true,
          tension: 0.3,
          borderWidth: 3,
          pointBackgroundColor: '#1976D2',
          pointRadius: 4
        }]
      },
      options: getCommonChartOptions("Soil Temp (°C)")
    });
  }

  // 3. Water Consumption Chart
  const ctxWater = document.getElementById("waterChart");
  if (ctxWater) {
    chartInstances.water = new Chart(ctxWater, {
      type: 'bar',
      data: {
        labels: days,
        datasets: [{
          label: 'Water Used (kL)',
          data: cropData.water,
          backgroundColor: 'rgba(25, 118, 210, 0.75)',
          borderColor: '#1976D2',
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: getCommonChartOptions("Water Consumed (Kiloliters)")
    });
  }

  // 4. Yield History Chart
  const ctxYield = document.getElementById("yieldChart");
  if (ctxYield) {
    chartInstances.yield = new Chart(ctxYield, {
      type: 'bar',
      data: {
        labels: seasons,
        datasets: [{
          label: 'Yield (Tons/Acre)',
          data: cropData.yield,
          backgroundColor: 'rgba(30, 122, 52, 0.75)',
          borderColor: '#1E7A34',
          borderWidth: 1.5,
          borderRadius: 6
        }]
      },
      options: getCommonChartOptions("Historical Crop Yields")
    });
  }
}

function destroyAllCharts() {
  for (let key in chartInstances) {
    if (chartInstances[key]) {
      chartInstances[key].destroy();
    }
  }
  chartInstances = {};
}

function getCommonChartOptions(titleText) {
  const isDark = document.body.classList.contains("dark-mode");
  const textColor = isDark ? "#E0E0E0" : "#424242";
  const gridColor = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.05)";

  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: {
        display: true,
        text: titleText,
        color: textColor,
        font: { family: 'Outfit', size: 13, weight: '600' },
        padding: { bottom: 10 }
      }
    },
    scales: {
      x: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
      },
      y: {
        grid: { color: gridColor },
        ticks: { color: textColor, font: { family: 'Inter', size: 10 } }
      }
    }
  };
}

function renderFallbackCharts() {
  // If Chart.js CDN is unavailable (e.g. blocked, offline), create SVG/CSS simulated charts
  const fallbacks = document.querySelectorAll(".chart-canvas-fallback");
  fallbacks.forEach(container => {
    container.innerHTML = `
      <div class="fallback-chart-ui">
        <i class="fas fa-chart-line" style="font-size: 2.5rem; color: var(--primary-color); opacity: 0.6; margin-bottom: 0.8rem;"></i>
        <p style="font-family: 'Outfit'; font-size: 0.9rem; font-weight: 600;">Offline Visualizer Active</p>
        <span style="font-size: 0.75rem; opacity: 0.7;">Charts pre-rendered in local cache</span>
        <div style="display: flex; gap: 0.4rem; width: 100%; height: 60px; align-items: flex-end; margin-top: 1rem; justify-content: center;">
          <div style="width: 15px; height: 30%; background: var(--accent-gradient); border-radius: 4px;"></div>
          <div style="width: 15px; height: 50%; background: var(--accent-gradient); border-radius: 4px;"></div>
          <div style="width: 15px; height: 45%; background: var(--accent-gradient); border-radius: 4px;"></div>
          <div style="width: 15px; height: 75%; background: var(--accent-gradient); border-radius: 4px;"></div>
          <div style="width: 15px; height: 60%; background: var(--accent-gradient); border-radius: 4px;"></div>
          <div style="width: 15px; height: 90%; background: var(--accent-gradient); border-radius: 4px;"></div>
        </div>
      </div>
    `;
  });
}

// Expose modules
window.initAnalyticsCharts = initAnalyticsCharts;
window.destroyAllCharts = destroyAllCharts;
console.log("Charts Module Loaded.");
