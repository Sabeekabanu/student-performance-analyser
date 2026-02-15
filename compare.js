// Compare page - MySQL version - FULLY FIXED
let students = [];
let selectedForCompare = [];

document.addEventListener('DOMContentLoaded', () => {
  loadStudents();
});

async function loadStudents() {
  try {
    const response = await fetch('/api/students');
    const result = await response.json();
    
    if (result.success) {
      students = result.students;
      
      // ✅ FIXED: Transform database format to frontend format
      students = students.map(s => {
        // Parse subjects if it's a string
        if (typeof s.subjects === 'string') {
          try {
            s.subjects = JSON.parse(s.subjects);
          } catch (e) {
            console.error('Error parsing subjects:', e);
            s.subjects = { major: [], 'non-major': [], addon: [] };
          }
        }
        
        // Ensure all categories exist
        s.subjects = {
          major: s.subjects.major || [],
          'non-major': s.subjects['non-major'] || [],
          addon: s.subjects.addon || []
        };
        
        // Transform to match frontend naming convention
        return {
          id: s.id,
          name: s.name || 'N/A',
          regNo: s.reg_no || 'N/A',
          programType: s.program_type || 'N/A',
          year: s.year || 'N/A',
          attendance: s.attendance || 0,
          studyHours: s.study_hours || 0,
          totalObtained: s.total_obtained || 0,
          totalMax: s.total_max || 0,
          percentage: s.percentage || 0,
          grade: s.grade || 'N/A',
          pass: s.pass || false,
          subjects: s.subjects
        };
      });
      
      displayCompare();
    } else {
      console.error('Error loading students:', result.error);
      displayCompare(); // Show empty state
    }
  } catch (error) {
    console.error('Error:', error);
    displayCompare(); // Show empty state
  }
}

function getTotalSubjects(subjects) {
  if (!subjects) return 0;
  return Object.values(subjects).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
}

function displayCompare() {
  const selection = document.getElementById('compare-selection');
  
  if (students.length < 2) {
    selection.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚖️</div>
        <h3>Need More Students</h3>
        <p>You need at least 2 students to perform comparison analysis</p>
        <a href="/" class="btn btn-primary">Analyze More Students</a>
      </div>
    `;
    document.getElementById('compare-results').innerHTML = '';
    return;
  }
  
  selection.innerHTML = `
    <div class="compare-header">
      <div class="compare-count">
        <strong style="font-size: 1.1em;">Selected: ${selectedForCompare.length} / 4</strong>
        <span style="color: #64748b; margin-left: 15px; font-size: 0.95em;">
          ${selectedForCompare.length >= 2 ? '✅ Ready to compare' : '⚠️ Select at least 2 students'}
        </span>
      </div>
      ${selectedForCompare.length > 0 ? `
        <button class="btn btn-secondary btn-sm" onclick="clearCompare()">
          🔄 Clear Selection
        </button>
      ` : ''}
    </div>
    
    <div class="compare-student-list">
      ${students.map((s, i) => `
        <label class="compare-student-card ${selectedForCompare.includes(i) ? 'selected' : ''}">
          <input type="checkbox" ${selectedForCompare.includes(i) ? 'checked' : ''} 
                 onchange="toggleCompare(${i})"${selectedForCompare.length >= 4 && !selectedForCompare.includes(i) ? ' disabled' : ''}>
          <div class="compare-student-info">
            <div class="compare-student-header">
              <div class="compare-student-details">
                <h4>${s.name}</h4>
                <p>${s.regNo} • ${s.programType} Year ${s.year}</p>
              </div>
              <div class="compare-student-score">
                <div class="score-percentage">${parseFloat(s.percentage).toFixed(2)}%</div>
                <div class="score-grade">${s.grade}</div>
              </div>
            </div>
            <div class="compare-student-stats">
              <span class="stat-badge ${s.pass ? 'success' : 'danger'}">
                ${s.pass ? '✅ Pass' : '❌ Fail'}
              </span>
              <span class="stat-badge">📅 ${s.attendance}%</span>
              <span class="stat-badge">📚 ${s.studyHours}h</span>
              <span class="stat-badge">📖 ${getTotalSubjects(s.subjects)} subjects</span>
            </div>
          </div>
        </label>
      `).join('')}
    </div>
    
    <button class="btn btn-primary btn-block" onclick="compareStudents()" 
            ${selectedForCompare.length < 2 ? 'disabled' : ''} style="margin-top: 20px;">
      ⚖️ Compare Selected Students
    </button>
  `;
}

function toggleCompare(index) {
  if (selectedForCompare.includes(index)) {
    selectedForCompare = selectedForCompare.filter(i => i !== index);
  } else {
    if (selectedForCompare.length < 4) {
      selectedForCompare.push(index);
    } else {
      alert('Maximum 4 students can be compared at once');
      return;
    }
  }
  displayCompare();
}

function clearCompare() {
  selectedForCompare = [];
  displayCompare();
  document.getElementById('compare-results').innerHTML = '';
}

function compareStudents() {
  if (selectedForCompare.length < 2) {
    alert('Please select at least 2 students to compare');
    return;
  }
  
  const selected = selectedForCompare.map(i => students[i]);
  const results = document.getElementById('compare-results');
  
  results.innerHTML = `
    <div class="compare-results-section">
      <h3 class="compare-results-title">📊 Detailed Comparison Analysis</h3>
      
      <div class="compare-cards-grid">
        ${selected.map((s, idx) => {
          const borderColors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
          return `
            <div class="compare-detail-card" style="border-left-color: ${borderColors[idx]}">
              <div class="compare-card-header">
                <h4>${s.name}</h4>
                <p class="regno-text">${s.regNo}</p>
                <p style="color: #94a3b8; font-size: 0.9em; margin-top: 5px;">${s.programType} Year ${s.year}</p>
              </div>
              
              <div class="compare-stat-list">
                <div class="compare-stat-item">
                  <span class="stat-label">Overall Percentage</span>
                  <span class="stat-value primary">${parseFloat(s.percentage).toFixed(2)}%</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Grade</span>
                  <span class="stat-value">${s.grade}</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Status</span>
                  <span class="stat-value ${s.pass ? 'success' : 'danger'}">
                    ${s.pass ? '✅ Pass' : '❌ Fail'}
                  </span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Total Marks</span>
                  <span class="stat-value">${s.totalObtained}/${s.totalMax}</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Attendance</span>
                  <span class="stat-value">${s.attendance}%</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Study Hours/Day</span>
                  <span class="stat-value">${s.studyHours}h</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Major Subjects</span>
                  <span class="stat-value">${s.subjects.major ? s.subjects.major.length : 0}</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Non-Major Subjects</span>
                  <span class="stat-value">${s.subjects['non-major'] ? s.subjects['non-major'].length : 0}</span>
                </div>
                <div class="compare-stat-item">
                  <span class="stat-label">Add-On Subjects</span>
                  <span class="stat-value">${s.subjects.addon ? s.subjects.addon.length : 0}</span>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      
      <div class="compare-charts-section">
        <div class="card">
          <div class="chart-card">
            <h3>📊 Multi-Dimensional Performance Radar</h3>
            <p style="color: #64748b; margin-bottom: 15px; font-size: 0.95em;">
              Comprehensive comparison across key performance indicators
            </p>
            <div class="chart-container">
              <canvas id="compareRadarChart"></canvas>
            </div>
          </div>
        </div>
        
        <div class="card">
          <div class="chart-card">
            <h3>🎯 Subject Category Performance</h3>
            <p style="color: #64748b; margin-bottom: 15px; font-size: 0.95em;">
              Average performance by subject category
            </p>
            <div class="chart-container">
              <canvas id="categoryCompareChart"></canvas>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="chart-card">
            <h3>📈 Individual Subject Comparison</h3>
            <p style="color: #64748b; margin-bottom: 15px; font-size: 0.95em;">
              Subject-by-subject performance breakdown (Top 10 subjects)
            </p>
            <div class="chart-container">
              <canvas id="subjectCompareChart"></canvas>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="chart-card">
            <h3>📊 Performance Distribution</h3>
            <p style="color: #64748b; margin-bottom: 15px; font-size: 0.95em;">
              Overall score comparison with visual distribution
            </p>
            <div class="chart-container">
              <canvas id="distributionChart"></canvas>
            </div>
          </div>
        </div>
      </div>
      
      <div class="card">
        <div class="recommendations">
          <h4>💡 Detailed Comparison Insights & Analysis</h4>
          <ul>
            ${generateComparisonInsights(selected)}
          </ul>
        </div>
      </div>

      <div style="text-align: center; margin-top: 25px;">
        <button class="btn btn-success" onclick="exportComparison()">📥 Export Comparison Report (JSON)</button>
        <button class="btn btn-secondary" onclick="clearCompare()">🔄 New Comparison</button>
      </div>
    </div>
  `;
  
  setTimeout(() => {
    createCompareRadarChart(selected);
    createCategoryCompareChart(selected);
    createSubjectCompareChart(selected);
    createDistributionChart(selected);
  }, 100);
  
  results.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function createCompareRadarChart(selected) {
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
  
  new Chart(document.getElementById('compareRadarChart'), {
    type: 'radar',
    data: {
      labels: ['Overall %', 'Attendance', 'Study Hours (×10)', 'Major Avg', 'Non-Major Avg'],
      datasets: selected.map((s, i) => {
        const majorAvg = s.subjects.major && s.subjects.major.length > 0 
          ? s.subjects.major.reduce((sum, sub) => sum + parseFloat(sub.percentage), 0) / s.subjects.major.length 
          : 0;
        const nonMajorAvg = s.subjects['non-major'] && s.subjects['non-major'].length > 0 
          ? s.subjects['non-major'].reduce((sum, sub) => sum + parseFloat(sub.percentage), 0) / s.subjects['non-major'].length 
          : 0;
        
        return {
          label: s.name,
          data: [
            parseFloat(s.percentage), 
            parseFloat(s.attendance), 
            parseFloat(s.studyHours) * 10, 
            majorAvg, 
            nonMajorAvg
          ],
          borderColor: colors[i],
          backgroundColor: colors[i].replace(')', ', 0.15)').replace('rgb', 'rgba'),
          pointBackgroundColor: colors[i],
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: colors[i],
          borderWidth: 3,
          pointRadius: 5,
          pointHoverRadius: 7
        };
      })
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          ticks: { stepSize: 20 }
        }
      },
      plugins: {
        legend: { 
          display: true,
          position: 'top'
        }
      }
    }
  });
}

function createCategoryCompareChart(selected) {
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
  const categories = ['Major', 'Non-Major', 'Add-On'];
  
  const datasets = selected.map((s, i) => {
    const data = [
      s.subjects.major && s.subjects.major.length > 0 
        ? s.subjects.major.reduce((sum, sub) => sum + parseFloat(sub.percentage), 0) / s.subjects.major.length 
        : 0,
      s.subjects['non-major'] && s.subjects['non-major'].length > 0 
        ? s.subjects['non-major'].reduce((sum, sub) => sum + parseFloat(sub.percentage), 0) / s.subjects['non-major'].length 
        : 0,
      s.subjects.addon && s.subjects.addon.length > 0 
        ? s.subjects.addon.reduce((sum, sub) => sum + parseFloat(sub.percentage), 0) / s.subjects.addon.length 
        : 0
    ];
    
    return {
      label: s.name,
      data,
      backgroundColor: colors[i],
      borderRadius: 10,
      borderWidth: 0
    };
  });
  
  new Chart(document.getElementById('categoryCompareChart'), {
    type: 'bar',
    data: {
      labels: categories,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(2)}%`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: (val) => val + '%' }
        }
      }
    }
  });
}

function createSubjectCompareChart(selected) {
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
  
  const allSubjects = new Set();
  selected.forEach(s => {
    Object.values(s.subjects).forEach(category => {
      if (Array.isArray(category)) {
        category.forEach(sub => allSubjects.add(sub.name));
      }
    });
  });
  
  const subjectNames = Array.from(allSubjects).slice(0, 10);
  
  const datasets = selected.map((s, i) => {
    const data = subjectNames.map(subName => {
      let found = null;
      Object.values(s.subjects).forEach(category => {
        if (Array.isArray(category)) {
          const sub = category.find(subject => subject.name === subName);
          if (sub) found = parseFloat(sub.percentage);
        }
      });
      return found || 0;
    });
    
    return {
      label: s.name,
      data,
      borderColor: colors[i],
      backgroundColor: colors[i].replace(')', ', 0.1)').replace('rgb', 'rgba'),
      tension: 0.4,
      fill: true,
      borderWidth: 3,
      pointRadius: 5,
      pointHoverRadius: 7
    };
  });
  
  new Chart(document.getElementById('subjectCompareChart'), {
    type: 'line',
    data: {
      labels: subjectNames,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: (val) => val + '%' }
        }
      }
    }
  });
}

function createDistributionChart(selected) {
  const colors = ['#6366f1', '#10b981', '#f59e0b', '#ec4899'];
  
  new Chart(document.getElementById('distributionChart'), {
    type: 'bar',
    data: {
      labels: selected.map(s => s.name),
      datasets: [{
        label: 'Overall Percentage',
        data: selected.map(s => parseFloat(s.percentage)),
        backgroundColor: colors,
        borderRadius: 10,
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => [
              `Percentage: ${ctx.parsed.y.toFixed(2)}%`,
              `Grade: ${selected[ctx.dataIndex].grade}`,
              `Status: ${selected[ctx.dataIndex].pass ? 'Pass' : 'Fail'}`
            ]
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: (val) => val + '%' }
        }
      }
    }
  });
}

function generateComparisonInsights(selected) {
  const insights = [];
  
  // Top performer
  const highest = selected.reduce((max, s) => parseFloat(s.percentage) > parseFloat(max.percentage) ? s : max);
  insights.push(`<li>🏆 <strong>Top Performer:</strong> ${highest.name} with ${parseFloat(highest.percentage).toFixed(2)}% (${highest.totalObtained}/${highest.totalMax} marks, Grade: ${highest.grade})</li>`);
  
  // Best attendance
  const bestAttendance = selected.reduce((max, s) => parseFloat(s.attendance) > parseFloat(max.attendance) ? s : max);
  insights.push(`<li>📅 <strong>Best Attendance:</strong> ${bestAttendance.name} with ${bestAttendance.attendance}% attendance record</li>`);
  
  // Most studious
  const mostStudious = selected.reduce((max, s) => parseFloat(s.studyHours) > parseFloat(max.studyHours) ? s : max);
  insights.push(`<li>📚 <strong>Highest Study Hours:</strong> ${mostStudious.name} dedicates ${mostStudious.studyHours} hours/day to studies</li>`);
  
  // Group statistics
  const avgPerf = (selected.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / selected.length).toFixed(2);
  const avgAttendance = (selected.reduce((sum, s) => sum + parseFloat(s.attendance), 0) / selected.length).toFixed(1);
  const avgStudyHours = (selected.reduce((sum, s) => sum + parseFloat(s.studyHours), 0) / selected.length).toFixed(1);
  
  insights.push(`<li>📊 <strong>Group Average Performance:</strong> ${avgPerf}% overall</li>`);
  insights.push(`<li>📅 <strong>Group Average Attendance:</strong> ${avgAttendance}%</li>`);
  insights.push(`<li>⏰ <strong>Group Average Study Hours:</strong> ${avgStudyHours} hours/day</li>`);
  
  // Pass rate
  const passCount = selected.filter(s => s.pass).length;
  const passRate = ((passCount / selected.length) * 100).toFixed(1);
  insights.push(`<li>✅ <strong>Pass Rate:</strong> ${passRate}% (${passCount} out of ${selected.length} students)</li>`);
  
  // Major subjects analysis
  const majorPerfs = selected.map(s => {
    if (!s.subjects.major || s.subjects.major.length === 0) return { name: s.name, avg: 0 };
    const avg = s.subjects.major.reduce((sum, sub) => sum + parseFloat(sub.percentage), 0) / s.subjects.major.length;
    return { name: s.name, avg };
  });
  const bestMajor = majorPerfs.reduce((max, s) => s.avg > max.avg ? s : max);
  if (bestMajor.avg > 0) {
    insights.push(`<li>🎯 <strong>Best Major Performance:</strong> ${bestMajor.name} with ${bestMajor.avg.toFixed(2)}% average in major subjects</li>`);
  }
  
  // Performance gap
  const lowest = selected.reduce((min, s) => parseFloat(s.percentage) < parseFloat(min.percentage) ? s : min);
  const perfGap = (parseFloat(highest.percentage) - parseFloat(lowest.percentage)).toFixed(2);
  insights.push(`<li>📉 <strong>Performance Gap:</strong> ${perfGap}% difference between highest (${highest.name}) and lowest (${lowest.name}) scorer</li>`);
  
  // Study hours correlation
  const highStudyStudents = selected.filter(s => parseFloat(s.studyHours) >= 4);
  if (highStudyStudents.length > 0) {
    const highStudyAvg = highStudyStudents.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / highStudyStudents.length;
    if (highStudyAvg > avgPerf) {
      insights.push(`<li>💡 <strong>Study Hours Impact:</strong> Students with 4+ study hours average ${highStudyAvg.toFixed(2)}% (above group average)</li>`);
    }
  }
  
  // Attendance correlation
  const highAttendanceStudents = selected.filter(s => parseFloat(s.attendance) >= 85);
  if (highAttendanceStudents.length > 0) {
    const highAttAvg = highAttendanceStudents.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / highAttendanceStudents.length;
    if (highAttAvg > avgPerf) {
      insights.push(`<li>📈 <strong>Attendance Correlation:</strong> Students with 85%+ attendance average ${highAttAvg.toFixed(2)}% (strong positive correlation)</li>`);
    }
  }
  
  return insights.join('');
}

function exportComparison() {
  if (selectedForCompare.length < 2) {
    alert('Please compare students first');
    return;
  }

  const selected = selectedForCompare.map(i => students[i]);
  
  const comparisonData = {
    comparisonDate: new Date().toISOString(),
    studentsCompared: selected.length,
    students: selected.map(s => ({
      name: s.name,
      regNo: s.regNo,
      programType: s.programType,
      year: s.year,
      percentage: parseFloat(s.percentage),
      grade: s.grade,
      pass: s.pass,
      attendance: parseFloat(s.attendance),
      studyHours: parseFloat(s.studyHours),
      totalObtained: s.totalObtained,
      totalMax: s.totalMax,
      subjects: s.subjects
    })),
    summary: {
      topPerformer: selected.reduce((max, s) => parseFloat(s.percentage) > parseFloat(max.percentage) ? s : max).name,
      bestAttendance: selected.reduce((max, s) => parseFloat(s.attendance) > parseFloat(max.attendance) ? s : max).name,
      mostStudious: selected.reduce((max, s) => parseFloat(s.studyHours) > parseFloat(max.studyHours) ? s : max).name,
      averagePercentage: (selected.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / selected.length).toFixed(2),
      averageAttendance: (selected.reduce((sum, s) => sum + parseFloat(s.attendance), 0) / selected.length).toFixed(1),
      passRate: ((selected.filter(s => s.pass).length / selected.length) * 100).toFixed(1)
    }
  };

  const dataStr = JSON.stringify(comparisonData, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `comparison_report_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  alert('Comparison report exported successfully!');
}