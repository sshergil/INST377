const SAMPLE_APIS = [
  {
    name: "Open Library",
    description: "Access book metadata, covers, and author records.",
    category: "Books",
    https: true,
    auth: "No",
    cors: "Yes",
    link: "https://openlibrary.org/developers/api"
  },
  {
    name: "Frankfurter Exchange Rates",
    description: "Track current and historical foreign exchange rates.",
    category: "Finance",
    https: true,
    auth: "No",
    cors: "Yes",
    link: "https://www.frankfurter.app/"
  },
  {
    name: "OpenWeatherMap",
    description: "Current weather data, forecasts, and historical weather.",
    category: "Weather",
    https: true,
    auth: "apiKey",
    cors: "Unknown",
    link: "https://openweathermap.org/api"
  },
  {
    name: "Cat Facts",
    description: "Daily random facts about cats.",
    category: "Animals",
    https: true,
    auth: "No",
    cors: "No",
    link: "https://alexwohlbruck.github.io/cat-facts/"
  }
];

let allApis = [];
let distributionChartInstance = null;
let accessibilityChartInstance = null;

// DOM Elements (may be null depending on which page is open)
const searchInput = document.getElementById("api-search");
const categoryFilter = document.getElementById("category-filter");
const apiListContainer = document.getElementById("api-list");
const addApiForm = document.getElementById("add-api-form");

const statTotal = document.getElementById("stat-total");
const statHttps = document.getElementById("stat-https");
const statAuth = document.getElementById("stat-auth");
const statCors = document.getElementById("stat-cors");

// 1. Load data from Supabase via Express (GET /api/entries)
async function loadApiData() {
  try {
    const response = await fetch("/api/entries");
    if (!response.ok) throw new Error("Backend endpoint not ready yet");
    const data = await response.json();
    allApis = Array.isArray(data) && data.length > 0 ? data : SAMPLE_APIS;
  } catch (err) {
    console.warn("Using fallback sample API data:", err.message);
    allApis = SAMPLE_APIS;
  }

  populateCategories(allApis);
  updateDashboard(allApis);
}

// 2. Call external API via Express (GET /api/external)
async function checkExternalApi() {
  try {
    const response = await fetch("/api/external");
    if (!response.ok) return;
    const data = await response.json();
    const count = Object.keys(data).length;

    const badge = document.getElementById("external-count");
    if (badge) {
      badge.textContent = `${count} live currencies loaded from Frankfurter API`;
    }
    console.log("External API data loaded:", data);
  } catch (err) {
    console.warn("External API check skipped:", err.message);
  }
}

// 3. Populate category dropdown (only on pages with #category-filter)
function populateCategories(apis) {
  if (!categoryFilter) return;

  const categories = [...new Set(apis.map((api) => api.category).filter(Boolean))].sort();
  categoryFilter.innerHTML = `<option value="all">All Categories</option>`;

  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });
}

// 4. Refresh only the sections that exist on the current page
function updateDashboard(filteredApis) {
  renderStats(filteredApis);
  renderApiCards(filteredApis);
  renderCharts(filteredApis);
}

// 5. Render stats (index.html)
function renderStats(apis) {
  if (!statTotal || !statHttps || !statAuth || !statCors) return;

  const total = apis.length;
  const httpsCount = apis.filter((api) => api.https === true || api.https === "Yes").length;
  const authCount = apis.filter((api) => api.auth && api.auth.toLowerCase() !== "no").length;
  const corsCount = apis.filter((api) => api.cors && api.cors.toLowerCase() === "yes").length;

  statTotal.textContent = total;
  statHttps.textContent = httpsCount;
  statAuth.textContent = authCount;
  statCors.textContent = corsCount;
}

// 6. Render API cards (directory.html)
function renderApiCards(apis) {
  if (!apiListContainer) return;

  if (apis.length === 0) {
    apiListContainer.innerHTML = `<p class="empty-state">No APIs match your current search or filter.</p>`;
    return;
  }

  apiListContainer.innerHTML = apis
    .map(
      (api) => `
      <article class="api-card">
        <div class="api-card-header">
          <h3>${escapeHtml(api.name)}</h3>
          <span class="badge category-badge">${escapeHtml(api.category || "General")}</span>
        </div>
        <p class="api-description">${escapeHtml(api.description || "No description provided.")}</p>
        <div class="api-meta">
          <span><strong>HTTPS:</strong> ${api.https ? "Yes" : "No"}</span>
          <span><strong>Auth:</strong> ${escapeHtml(api.auth || "No")}</span>
          <span><strong>CORS:</strong> ${escapeHtml(api.cors || "Unknown")}</span>
        </div>
        ${
          api.link
            ? `<a href="${escapeHtml(api.link)}" target="_blank" rel="noopener noreferrer" class="api-link">View Docs →</a>`
            : ""
        }
      </article>
    `
    )
    .join("");
}

// 7. Filter logic
function handleFilterChange() {
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const selectedCategory = categoryFilter ? categoryFilter.value : "all";

  const filtered = allApis.filter((api) => {
    const matchesCategory = selectedCategory === "all" || api.category === selectedCategory;
    const matchesSearch =
      !query ||
      (api.name && api.name.toLowerCase().includes(query)) ||
      (api.description && api.description.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  updateDashboard(filtered);
}

// 8. Handle new API submission (POST /api/entries on directory.html)
async function handleAddApi(event) {
  event.preventDefault();

  const newEntry = {
    name: document.getElementById("api-name").value.trim(),
    category: document.getElementById("api-category").value.trim(),
    link: document.getElementById("api-link").value.trim(),
    description: document.getElementById("api-description").value.trim(),
    https: document.getElementById("api-https").checked,
    auth: document.getElementById("api-auth").value,
    cors: document.getElementById("api-cors").value
  };

  try {
    const response = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newEntry)
    });

    if (!response.ok) throw new Error("Failed to save API entry");

    addApiForm.reset();
    await loadApiData(); // Reload list with the new entry

    if (typeof Swal !== "undefined") {
      Swal.fire({
        icon: "success",
        title: "API Added!",
        text: `${newEntry.name} has been saved to Supabase.`,
        confirmButtonColor: "#7c3aed"
      });
    } else {
      alert("API added successfully!");
    }
  } catch (err) {
    console.error("POST Error:", err);

    if (typeof Swal !== "undefined") {
      Swal.fire({
        icon: "error",
        title: "Oops!",
        text: "Could not save API right now. Check your Supabase connection.",
        confirmButtonColor: "#ec4899"
      });
    } else {
      alert("Could not save API right now. Check your Supabase connection.");
    }
  }
}

// 9. Render Chart.js charts (index.html only)
function renderCharts(apis) {
  if (typeof Chart === "undefined") return;

  const distCtx = document.getElementById("distribution-chart");
  if (distCtx) {
    const categoryCounts = {};
    apis.forEach((api) => {
      const cat = api.category || "Uncategorized";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    if (distributionChartInstance) distributionChartInstance.destroy();
    distributionChartInstance = new Chart(distCtx, {
      type: "doughnut",
      data: {
        labels: Object.keys(categoryCounts),
        datasets: [
          {
            data: Object.values(categoryCounts),
            backgroundColor: ["#7c3aed", "#ec4899", "#a855f7", "#3b82f6", "#10b981", "#f59e0b"]
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { position: "bottom" } }
      }
    });
  }

  const accCtx = document.getElementById("accessibility-chart");
  if (accCtx) {
    const httpsCount = apis.filter((api) => api.https === true || api.https === "Yes").length;
    const openAuthCount = apis.filter((api) => !api.auth || api.auth.toLowerCase() === "no").length;
    const corsYesCount = apis.filter((api) => api.cors && api.cors.toLowerCase() === "yes").length;

    if (accessibilityChartInstance) accessibilityChartInstance.destroy();
    accessibilityChartInstance = new Chart(accCtx, {
      type: "bar",
      data: {
        labels: ["HTTPS Supported", "No Auth Required", "CORS Supported"],
        datasets: [
          {
            label: "Number of APIs",
            data: [httpsCount, openAuthCount, corsYesCount],
            backgroundColor: ["#8b5cf6", "#ec4899", "#c084fc"],
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
        plugins: { legend: { display: false } }
      }
    });
  }
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Safely attach event listeners only if the elements exist on the page
if (searchInput) searchInput.addEventListener("input", handleFilterChange);
if (categoryFilter) categoryFilter.addEventListener("change", handleFilterChange);
if (addApiForm) addApiForm.addEventListener("submit", handleAddApi);

document.addEventListener("DOMContentLoaded", () => {
  loadApiData();
  checkExternalApi();
});