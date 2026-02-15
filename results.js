// Results Page - UPDATED WITH EXAM NAME DISPLAY
let currentStudent = null;

document.addEventListener("DOMContentLoaded", () => {
  const stored = sessionStorage.getItem("lastStudent");

  if (!stored) {
    showEmptyState();
    return;
  }

  try {
    currentStudent = JSON.parse(stored);
    console.log("Loaded student data:", currentStudent);
  } catch (err) {
    console.error("Invalid student data:", err);
    showEmptyState();
    return;
  }

  displayResults();
});

function showEmptyState() {
  const container = document.getElementById("results-content");
  if (!container) return;

  container.innerHTML = `
    <div class="card">
      <div class="empty-state">
        <div class="empty-state-icon">📊</div>
        <h3>No Results Yet</h3>
        <p>Analyze a student to see results here</p>
        <a href="/" class="btn btn-primary">Go to Input</a>
      </div>
    </div>
  `;
}

function displayResults() {
  const s = currentStudent;
  if (!s || !s.subjects) {
    showEmptyState();
    return;
  }

  s.subjects = {
    major: s.subjects.major || [],
    "non-major": s.subjects["non-major"] || [],
    addon: s.subjects.addon || []
  };

  const container = document.getElementById("results-content");
  if (!container) return;

  container.innerHTML = `
    <div class="results-hero">
      <div class="student-info">
        <h2>${s.name}</h2>
        <div class="regno">Reg No: ${s.regNo}</div>
        <div class="program-info">${s.programType} - Year ${s.year}</div>
        <!-- NEW: Display Exam Name -->
        <div style="background: rgba(255, 255, 255, 0.25); backdrop-filter: blur(10px); border-radius: 20px; padding: 8px 20px; display: inline-block; margin-top: 10px; font-size: 1.1em; font-weight: 600;">
          📝 Exam: ${s.examName || 'N/A'}
        </div>
      </div>

      <div class="percentage-display">${Number(s.percentage).toFixed(2)}%</div>
      <div class="grade-badge">Grade: ${s.grade}</div>
      <div class="status-badge ${s.pass ? "pass" : "fail"}">
        ${s.pass ? "✅ PASS" : "❌ FAIL"}
      </div>

      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">Total Marks</div>
          <div class="stat-value">${s.totalObtained}/${s.totalMax}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Attendance</div>
          <div class="stat-value">${s.attendance}%</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Study Hours</div>
          <div class="stat-value">${s.studyHours}h</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Subjects</div>
          <div class="stat-value">${getTotalSubjects(s.subjects)}</div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="chart-card">
        <h3>📊 Overall Performance</h3>
        <div class="chart-container">
          <canvas id="overallChart"></canvas>
        </div>
      </div>
    </div>

    ${s.subjects.major.length > 0 ? `
    <div class="card">
      <div class="chart-card">
        <h3>🎯 Major Subjects Performance</h3>
        <div class="chart-container">
          <canvas id="majorChart"></canvas>
        </div>
      </div>
    </div>` : ""}

    ${s.subjects["non-major"].length > 0 ? `
    <div class="card">
      <div class="chart-card">
        <h3>📚 Non-Major Subjects Performance</h3>
        <div class="chart-container">
          <canvas id="nonMajorChart"></canvas>
        </div>
      </div>
    </div>` : ""}

    <div class="card">
      <div class="chart-card">
        <h3>📈 Category Comparison</h3>
        <div class="chart-container">
          <canvas id="categoryChart"></canvas>
        </div>
      </div>
    </div>

    ${generateRecommendations(s)}
  `;

  setTimeout(() => {
    createOverallChart();
    if (s.subjects.major.length > 0) createMajorChart();
    if (s.subjects["non-major"].length > 0) createNonMajorChart();
    createCategoryChart();
  }, 100);
}

function getTotalSubjects(subjects) {
  return Object.values(subjects).reduce(
    (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
    0
  );
}

function createOverallChart() {
  const canvas = document.getElementById("overallChart");
  if (!canvas || !window.Chart) return;

  const s = currentStudent;
  const labels = [];
  const data = [];
  const colors = [];

  const colorMap = {
    major: "#6366f1",
    "non-major": "#10b981",
    addon: "#f59e0b"
  };

  Object.entries(s.subjects).forEach(([cat, subs]) => {
    if (Array.isArray(subs)) {
      subs.forEach(sub => {
        labels.push(sub.name);
        data.push(parseFloat(sub.percentage));
        colors.push(colorMap[cat] || "#999");
      });
    }
  });

  new Chart(canvas, {
    type: "bar",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: v => v + "%" }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function createMajorChart() {
  const canvas = document.getElementById("majorChart");
  if (!canvas || !window.Chart) return;

  const s = currentStudent;
  if (!s.subjects.major || s.subjects.major.length === 0) return;

  new Chart(canvas, {
    type: "line",
    data: {
      labels: s.subjects.major.map(x => x.name),
      datasets: [{
        data: s.subjects.major.map(x => parseFloat(x.percentage)),
        borderColor: "#6366f1",
        backgroundColor: "rgba(99,102,241,0.15)",
        fill: true,
        tension: 0.4,
        pointRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: v => v + "%" }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function createNonMajorChart() {
  const canvas = document.getElementById("nonMajorChart");
  if (!canvas || !window.Chart) return;

  const s = currentStudent;
  if (!s.subjects["non-major"] || s.subjects["non-major"].length === 0) return;

  new Chart(canvas, {
    type: "line",
    data: {
      labels: s.subjects["non-major"].map(x => x.name),
      datasets: [{
        data: s.subjects["non-major"].map(x => parseFloat(x.percentage)),
        borderColor: "#10b981",
        backgroundColor: "rgba(16,185,129,0.15)",
        fill: true,
        tension: 0.4,
        pointRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: v => v + "%" }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function createCategoryChart() {
  const canvas = document.getElementById("categoryChart");
  if (!canvas || !window.Chart) return;

  const s = currentStudent;
  const labels = [];
  const data = [];
  const colors = [];

  const map = {
    major: { label: "Major Subjects", color: "#6366f1" },
    "non-major": { label: "Non-Major Subjects", color: "#10b981" },
    addon: { label: "Add-On Subjects", color: "#f59e0b" }
  };

  Object.entries(s.subjects).forEach(([cat, subs]) => {
    if (Array.isArray(subs) && subs.length > 0) {
      const avg = subs.reduce((a, b) => a + parseFloat(b.percentage), 0) / subs.length;
      labels.push(map[cat].label);
      data.push(avg);
      colors.push(map[cat].color);
    }
  });

  new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: colors
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "right" } }
    }
  });
}

function generateRecommendations(s) {
  const recs = [];

  if (s.attendance < 75) recs.push("🚨 Attendance below 75% - Immediate improvement needed");
  else if (s.attendance < 85) recs.push("📅 Improve attendance to 85%+ for better performance");
  else recs.push("✨ Excellent attendance - Keep it up!");

  if (s.studyHours < 2) recs.push("📚 Increase daily study time to at least 3-4 hours");
  else if (s.studyHours >= 5) recs.push("🌟 Excellent study discipline - Outstanding dedication!");
  else recs.push("📖 Good study hours - Consider increasing slightly for better results");

  if (s.percentage < 50) recs.push("💪 Extra coaching and support recommended");
  else if (s.percentage < 60) recs.push("📈 Focus on weak subjects to improve overall performance");
  else if (s.percentage >= 80) recs.push("🎉 Outstanding performance - Excellent work!");
  else recs.push("✅ Good performance - Keep working towards excellence");

  const weakSubjects = [];
  Object.values(s.subjects).forEach(subs => {
    if (Array.isArray(subs)) {
      subs.forEach(sub => {
        if (parseFloat(sub.percentage) < 60) {
          weakSubjects.push(sub.name);
        }
      });
    }
  });

  if (weakSubjects.length > 0) {
    recs.push(`⚠️ Focus on improving: ${weakSubjects.join(", ")}`);
  }

  return `
    <div class="card">
      <div class="recommendations">
        <h4>💡 Personalized Recommendations</h4>
        <ul>${recs.map(r => `<li>${r}</li>`).join("")}</ul>
      </div>
    </div>
  `;
}