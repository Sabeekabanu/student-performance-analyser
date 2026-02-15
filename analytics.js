// Analytics page - MySQL version
let students = [];

document.addEventListener('DOMContentLoaded', () => {
  loadStudents();
});

async function loadStudents() {
  try {
    const response = await fetch('/api/students');
    const result = await response.json();
    
    if (result.success) {
      students = result.students;
      displayAnalytics();
    } else {
      console.error('Error loading students:', result.error);
      displayAnalytics(); // Show empty state
    }
  } catch (error) {
    console.error('Error:', error);
    displayAnalytics(); // Show empty state
  }
}

function displayAnalytics() {
  const content = document.getElementById('analytics-content');
  
  if (students.length === 0) {
    content.innerHTML = `
      <div class="card">
        <div class="empty-state">
          <div class="empty-state-icon">📈</div>
          <h3>No Analytics Data Available</h3>
          <p>Start analyzing students to unlock powerful insights and trends</p>
          <a href="/" class="btn btn-primary">Analyze First Student</a>
        </div>
      </div>
    `;
    return;
  }
  
  // Calculate statistics
  const totalStudents = students.length;
  const passCount = students.filter(s => s.pass).length;
  const failCount = totalStudents - passCount;
  const passRate = (passCount / totalStudents * 100).toFixed(1);
  const avgPercentage = (students.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / totalStudents).toFixed(2);
  const avgAttendance = (students.reduce((sum, s) => sum + parseFloat(s.attendance), 0) / totalStudents).toFixed(1);
  const excellentStudents = students.filter(s => s.percentage >= 80).length;
  const atRiskStudents = students.filter(s => s.percentage < 50 || s.attendance < 75).length;
  const avgStudyHours = (students.reduce((sum, s) => sum + parseFloat(s.studyHours), 0) / totalStudents).toFixed(1);
  
  content.innerHTML = `
    <div class="analytics-overview">
      <div class="analytics-stat">
        <div class="analytics-stat-label">Total Students</div>
        <div class="analytics-stat-value">${totalStudents}</div>
        <div class="analytics-stat-subtitle">Analyzed</div>
      </div>
      
      <div class="analytics-stat success">
        <div class="analytics-stat-label">Pass Rate</div>
        <div class="analytics-stat-value">${passRate}%</div>
        <div class="analytics-stat-subtitle">${passCount} passed / ${failCount} failed</div>
      </div>
      
      <div class="analytics-stat warning">
        <div class="analytics-stat-label">Average Score</div>
        <div class="analytics-stat-value">${avgPercentage}%</div>
        <div class="analytics-stat-subtitle">Class Average</div>
      </div>
      
      <div class="analytics-stat">
        <div class="analytics-stat-label">Attendance</div>
        <div class="analytics-stat-value">${avgAttendance}%</div>
        <div class="analytics-stat-subtitle">Average Attendance</div>
      </div>

      <div class="analytics-stat success">
        <div class="analytics-stat-label">Excellence</div>
        <div class="analytics-stat-value">${excellentStudents}</div>
        <div class="analytics-stat-subtitle">80%+ Scorers</div>
      </div>

      <div class="analytics-stat danger">
        <div class="analytics-stat-label">At Risk</div>
        <div class="analytics-stat-value">${atRiskStudents}</div>
        <div class="analytics-stat-subtitle">Need Attention</div>
      </div>
    </div>
    
    <div class="card">
      <div class="card-header">
        <div class="card-icon">🏆</div>
        <h3>Top 10 Performers - Honor Roll</h3>
      </div>
      <ul class="ranking-list" id="ranking-list"></ul>
    </div>

    <div class="grid-2-col">
      <div class="card">
        <div class="chart-card">
          <h3>📊 Performance Trend (Last 15 Students)</h3>
          <div class="chart-container">
            <canvas id="trendChart"></canvas>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="chart-card">
          <h3>📈 Grade Distribution</h3>
          <div class="chart-container">
            <canvas id="gradeChart"></canvas>
          </div>
        </div>
      </div>
    </div>
    
    <div class="card">
      <div class="chart-card">
        <h3>🎯 Attendance vs Performance Correlation</h3>
        <div class="chart-container">
          <canvas id="correlationChart"></canvas>
        </div>
      </div>
    </div>

    <div class="grid-2-col">
      <div class="card">
        <div class="chart-card">
          <h3>📚 Study Hours Impact Analysis</h3>
          <div class="chart-container">
            <canvas id="studyChart"></canvas>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="chart-card">
          <h3>🎓 Program-wise Performance</h3>
          <div class="chart-container">
            <canvas id="programChart"></canvas>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="chart-card">
        <h3>📊 Subject Category Performance Comparison</h3>
        <div class="chart-container">
          <canvas id="subjectCategoryChart"></canvas>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="recommendations">
        <h4>💡 Class-wide Insights & Recommendations</h4>
        <ul>
          ${generateClassInsights()}
        </ul>
      </div>
    </div>
  `;
  
  setTimeout(() => {
    displayRanking();
    createTrendChart();
    createGradeChart();
    createCorrelationChart();
    createStudyChart();
    createProgramChart();
    createSubjectCategoryChart();
  }, 100);
}

function displayRanking() {
  const sorted = [...students].sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage));
  const list = document.getElementById('ranking-list');
  
  list.innerHTML = sorted.slice(0, 10).map((s, i) => {
    const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
    const rankClass = i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : '';
    
    return `
      <li class="ranking-item">
        <div class="ranking-left">
          <div class="rank-badge ${rankClass}">${medal || (i + 1)}</div>
          <div class="ranking-info">
            <h4>${s.name}</h4>
            <p>${s.regNo} • ${s.programType} Year ${s.year}</p>
          </div>
        </div>
        <div class="ranking-score">
          <div class="percentage">${parseFloat(s.percentage).toFixed(2)}%</div>
          <div class="grade">Grade: ${s.grade}</div>
        </div>
      </li>
    `;
  }).join('');
}

function createTrendChart() {
  const recentStudents = students.slice(-15);
  
  new Chart(document.getElementById('trendChart'), {
    type: 'line',
    data: {
      labels: recentStudents.map((s, i) => s.name.split(' ')[0] || `#${i + 1}`),
      datasets: [{
        label: 'Performance',
        data: recentStudents.map(s => parseFloat(s.percentage)),
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 3
      }, {
        label: 'Attendance',
        data: recentStudents.map(s => parseFloat(s.attendance)),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'top' },
        tooltip: { mode: 'index', intersect: false }
      },
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { callback: (val) => val + '%' } }
      }
    }
  });
}

function createGradeChart() {
  const gradeCounts = { 'A+': 0, 'A': 0, 'B+': 0, 'B': 0, 'C': 0, 'D': 0, 'F': 0 };
  students.forEach(s => gradeCounts[s.grade]++);
  
  new Chart(document.getElementById('gradeChart'), {
    type: 'doughnut',
    data: {
      labels: Object.keys(gradeCounts),
      datasets: [{
        data: Object.values(gradeCounts),
        backgroundColor: ['#10b981', '#38ef7d', '#3b82f6', '#fbbf24', '#fb923c', '#ef4444', '#6c757d'],
        borderWidth: 4,
        borderColor: '#fff'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right' },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              const percent = ((ctx.parsed / total) * 100).toFixed(1);
              return `${ctx.label}: ${ctx.parsed} students (${percent}%)`;
            }
          }
        }
      }
    }
  });
}

function createCorrelationChart() {
  new Chart(document.getElementById('correlationChart'), {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Students',
        data: students.map(s => ({ 
          x: parseFloat(s.attendance), 
          y: parseFloat(s.percentage) 
        })),
        backgroundColor: students.map(s => s.pass ? 'rgba(16, 185, 129, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
        borderColor: students.map(s => s.pass ? '#10b981' : '#ef4444'),
        borderWidth: 2,
        pointRadius: 7,
        pointHoverRadius: 10
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (ctx) => students[ctx[0].dataIndex].name,
            label: (ctx) => [
              `Reg: ${students[ctx.dataIndex].regNo}`,
              `Attendance: ${ctx.parsed.x}%`,
              `Performance: ${ctx.parsed.y.toFixed(2)}%`,
              `Status: ${students[ctx.dataIndex].pass ? 'Pass ✅' : 'Fail ❌'}`
            ]
          }
        }
      },
      scales: {
        x: { 
          title: { display: true, text: 'Attendance (%)' }, 
          min: 0, 
          max: 100,
          grid: { color: 'rgba(0, 0, 0, 0.05)' }
        },
        y: { 
          title: { display: true, text: 'Performance (%)' }, 
          min: 0, 
          max: 100,
          grid: { color: 'rgba(0, 0, 0, 0.05)' }
        }
      }
    }
  });
}

function createStudyChart() {
  const studyGroups = {
    '0-2h': { count: 0, avgPerf: 0 },
    '2-4h': { count: 0, avgPerf: 0 },
    '4-6h': { count: 0, avgPerf: 0 },
    '6+h': { count: 0, avgPerf: 0 }
  };
  
  students.forEach(s => {
    const hours = parseFloat(s.studyHours);
    if (hours < 2) {
      studyGroups['0-2h'].count++;
      studyGroups['0-2h'].avgPerf += parseFloat(s.percentage);
    } else if (hours < 4) {
      studyGroups['2-4h'].count++;
      studyGroups['2-4h'].avgPerf += parseFloat(s.percentage);
    } else if (hours < 6) {
      studyGroups['4-6h'].count++;
      studyGroups['4-6h'].avgPerf += parseFloat(s.percentage);
    } else {
      studyGroups['6+h'].count++;
      studyGroups['6+h'].avgPerf += parseFloat(s.percentage);
    }
  });
  
  Object.keys(studyGroups).forEach(key => {
    if (studyGroups[key].count > 0) {
      studyGroups[key].avgPerf /= studyGroups[key].count;
    }
  });
  
  new Chart(document.getElementById('studyChart'), {
    type: 'bar',
    data: {
      labels: Object.keys(studyGroups),
      datasets: [{
        label: 'Average Performance',
        data: Object.values(studyGroups).map(g => g.avgPerf),
        backgroundColor: ['#ef4444', '#fb923c', '#10b981', '#6366f1'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const group = Object.keys(studyGroups)[ctx.dataIndex];
              const count = studyGroups[group].count;
              return [
                `Avg: ${ctx.parsed.y.toFixed(2)}%`,
                `Students: ${count}`
              ];
            }
          }
        }
      },
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { callback: (val) => val + '%' } }
      }
    }
  });
}

function createProgramChart() {
  const programs = {};
  
  students.forEach(s => {
    const key = `${s.programType} Year ${s.year}`;
    if (!programs[key]) {
      programs[key] = { count: 0, totalPerf: 0 };
    }
    programs[key].count++;
    programs[key].totalPerf += parseFloat(s.percentage);
  });
  
  const labels = Object.keys(programs);
  const data = labels.map(key => programs[key].totalPerf / programs[key].count);
  
  new Chart(document.getElementById('programChart'), {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Average Performance',
        data,
        backgroundColor: '#8b5cf6',
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const key = labels[ctx.dataIndex];
              return [
                `Avg: ${ctx.parsed.y.toFixed(2)}%`,
                `Students: ${programs[key].count}`
              ];
            }
          }
        }
      },
      scales: {
        y: { beginAtZero: true, max: 100, ticks: { callback: (val) => val + '%' } }
      }
    }
  });
}

function createSubjectCategoryChart() {
  const categories = {
    major: { total: 0, count: 0 },
    'non-major': { total: 0, count: 0 },
    addon: { total: 0, count: 0 }
  };
  
  students.forEach(s => {
    Object.entries(s.subjects).forEach(([cat, subs]) => {
      if (subs) {
        subs.forEach(sub => {
          categories[cat].total += parseFloat(sub.percentage);
          categories[cat].count++;
        });
      }
    });
  });
  
  const data = Object.keys(categories).map(cat => 
    categories[cat].count > 0 ? categories[cat].total / categories[cat].count : 0
  );
  
  new Chart(document.getElementById('subjectCategoryChart'), {
    type: 'polarArea',
    data: {
      labels: ['Major Subjects', 'Non-Major Subjects', 'Add-On Subjects'],
      datasets: [{
        data,
        backgroundColor: [
          'rgba(99, 102, 241, 0.7)',
          'rgba(16, 185, 129, 0.7)',
          'rgba(245, 158, 11, 0.7)'
        ],
        borderColor: ['#6366f1', '#10b981', '#f59e0b'],
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'right' },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const cat = ['major', 'non-major', 'addon'][ctx.dataIndex];
              const count = categories[cat].count;
              return [
                `${ctx.label}`,
                `Avg: ${ctx.parsed.r.toFixed(2)}%`,
                `Total Subjects: ${count}`
              ];
            }
          }
        }
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          ticks: { callback: (val) => val + '%' }
        }
      }
    }
  });
}

function generateClassInsights() {
  const insights = [];
  const totalStudents = students.length;
  const passCount = students.filter(s => s.pass).length;
  const avgPercentage = students.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / totalStudents;
  const avgAttendance = students.reduce((sum, s) => sum + parseFloat(s.attendance), 0) / totalStudents;
  const excellentStudents = students.filter(s => s.percentage >= 80).length;
  const atRiskStudents = students.filter(s => s.percentage < 50 || s.attendance < 75).length;
  const avgStudyHours = students.reduce((sum, s) => sum + parseFloat(s.studyHours), 0) / totalStudents;
  
  const passRate = (passCount / totalStudents) * 100;
  if (passRate >= 90) {
    insights.push('<li>🎉 <strong>Exceptional pass rate!</strong> The class is performing exceptionally well</li>');
  } else if (passRate >= 75) {
    insights.push('<li>✅ <strong>Good pass rate</strong> with room for improvement in at-risk students</li>');
  } else if (passRate >= 50) {
    insights.push('<li>⚠️ <strong>Moderate pass rate</strong> - significant intervention needed for struggling students</li>');
  } else {
    insights.push('<li>🚨 <strong>Critical: Low pass rate</strong> - immediate class-wide support required</li>');
  }
  
  if (excellentStudents > totalStudents * 0.3) {
    insights.push(`<li>🌟 <strong>Strong excellence rate:</strong> ${excellentStudents} students (${((excellentStudents/totalStudents)*100).toFixed(1)}%) scoring 80%+</li>`);
  }
  
  if (atRiskStudents > 0) {
    insights.push(`<li>⚠️ <strong>${atRiskStudents} students at risk</strong> - recommend targeted intervention and support programs</li>`);
  }
  
  const highAttendanceStudents = students.filter(s => s.attendance >= 85);
  const highAttendanceAvgPerf = highAttendanceStudents.length > 0 
    ? highAttendanceStudents.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / highAttendanceStudents.length 
    : 0;
  
  if (highAttendanceAvgPerf > avgPercentage + 10) {
    insights.push('<li>📅 <strong>Strong attendance-performance correlation:</strong> Students with 85%+ attendance perform significantly better</li>');
  }
  
  if (avgStudyHours < 2) {
    insights.push(`<li>📚 <strong>Low average study hours</strong> (${avgStudyHours.toFixed(1)}h/day) - encourage students to increase study time</li>`);
  } else if (avgStudyHours >= 4) {
    insights.push(`<li>💪 <strong>Good study dedication:</strong> Average ${avgStudyHours.toFixed(1)} hours/day shows strong commitment</li>`);
  }
  
  if (avgPercentage >= 75 && avgAttendance >= 85) {
    insights.push('<li>🏆 <strong>Healthy class overall:</strong> Strong performance and attendance metrics</li>');
  }
  
  return insights.join('');
}

function calculateCategoryAverage(category) {
  let total = 0;
  let count = 0;
  
  students.forEach(s => {
    if (s.subjects[category]) {
      s.subjects[category].forEach(sub => {
        total += parseFloat(sub.percentage);
        count++;
      });
    }
  });
  
  return count > 0 ? total / count : 0;
}