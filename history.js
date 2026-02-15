// History page with MySQL - UPDATED WITH EXAM DISPLAY
let students = [];
let filteredStudents = [];

document.addEventListener('DOMContentLoaded', () => {
  loadStudents();
});

async function loadStudents() {
  try {
    const response = await fetch('/api/students');
    const result = await response.json();
    
    if (result.success) {
      students = result.students;
      
      // Transform data
      students = students.map(student => {
        if (typeof student.subjects === 'string') {
          try {
            student.subjects = JSON.parse(student.subjects);
          } catch (e) {
            console.error('Error parsing subjects:', e);
            student.subjects = { major: [], 'non-major': [], addon: [] };
          }
        }
        
        student.subjects = {
          major: student.subjects.major || [],
          'non-major': student.subjects['non-major'] || [],
          addon: student.subjects.addon || []
        };
        
        return student;
      });
      
      filteredStudents = [...students];
      displayHistory();
    } else {
      console.error('Error loading students:', result.error);
      displayHistory();
    }
  } catch (error) {
    console.error('Error:', error);
    displayHistory();
  }
}

function displayHistory() {
  const list = document.getElementById('history-list');
  const recordCount = document.getElementById('recordCount');
  
  if (students.length === 0) {
    list.innerHTML = `
      <div style="grid-column: 1/-1;">
        <div class="empty-state">
          <div class="empty-state-icon">📚</div>
          <h3>No History Yet</h3>
          <p>Analyzed students will appear here for future reference and tracking</p>
          <a href="/" class="btn btn-primary">Analyze First Student</a>
        </div>
      </div>
    `;
    recordCount.textContent = '';
    return;
  }
  
  if (filteredStudents.length === 0) {
    list.innerHTML = `
      <div style="grid-column: 1/-1;">
        <div class="empty-state">
          <div class="empty-state-icon">🔍</div>
          <h3>No Results Found</h3>
          <p>No students match your search criteria</p>
          <button class="btn btn-secondary" onclick="clearAllFilters()">Clear Filters</button>
        </div>
      </div>
    `;
    recordCount.textContent = `Showing 0 of ${students.length} records`;
    return;
  }
  
  recordCount.textContent = `Showing ${filteredStudents.length} of ${students.length} records`;
  
  list.innerHTML = filteredStudents.map((s) => {
    const date = new Date(s.created_at);
    const formattedDate = date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    let accentColor = '#6366f1';
    if (s.grade === 'A+' || s.grade === 'A') accentColor = '#10b981';
    else if (s.grade === 'B+' || s.grade === 'B') accentColor = '#3b82f6';
    else if (s.grade === 'C') accentColor = '#f59e0b';
    else if (s.grade === 'D' || s.grade === 'F') accentColor = '#ef4444';
    
    const majorCount = (s.subjects && s.subjects.major) ? s.subjects.major.length : 0;
    const nonMajorCount = (s.subjects && s.subjects['non-major']) ? s.subjects['non-major'].length : 0;
    const addonCount = (s.subjects && s.subjects.addon) ? s.subjects.addon.length : 0;
    
    return `
      <div class="history-card" onclick="viewStudent(${s.id})" style="border-left: 5px solid ${accentColor};">
        <div class="history-header">
          <div>
            <div class="history-name">${s.name || 'N/A'}</div>
            <div class="history-regno">${s.reg_no || 'N/A'}</div>
            <!-- NEW: Display Exam Name -->
            <div style="background: rgba(99, 102, 241, 0.1); color: #6366f1; padding: 4px 12px; border-radius: 12px; display: inline-block; font-size: 0.85em; font-weight: 600; margin-top: 8px;">
              📝 ${s.exam_name || 'N/A'}
            </div>
            <div style="color: #94a3b8; font-size: 0.85em; margin-top: 5px;">
              ${s.program_type || 'N/A'} - Year ${s.year || 'N/A'}
            </div>
          </div>
          <div style="text-align: right;">
            <div class="history-percentage">${parseFloat(s.percentage || 0).toFixed(1)}%</div>
            <div style="color: #64748b; font-size: 0.9em; margin-top: 5px;">${formattedDate}</div>
          </div>
        </div>
        
        <div class="history-stats">
          <div class="history-stat">
            <span>🎓</span>
            <span><strong>${s.grade || 'N/A'}</strong></span>
          </div>
          <div class="history-stat">
            <span>${s.pass ? '✅' : '❌'}</span>
            <span>${s.pass ? 'Pass' : 'Fail'}</span>
          </div>
          <div class="history-stat">
            <span>📅</span>
            <span>${s.attendance || 0}%</span>
          </div>
          <div class="history-stat">
            <span>📚</span>
            <span>${s.study_hours || 0}h/day</span>
          </div>
        </div>
        
        <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
          <span class="stat-badge" style="background: rgba(99, 102, 241, 0.1); color: #6366f1;">
            ${majorCount} Major
          </span>
          <span class="stat-badge" style="background: rgba(16, 185, 129, 0.1); color: #10b981;">
            ${nonMajorCount} Non-Major
          </span>
          <span class="stat-badge" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b;">
            ${addonCount} Add-On
          </span>
        </div>
      </div>
    `;
  }).join('');
}

function filterHistory() {
  const searchTerm = document.getElementById('historySearch').value.toLowerCase();
  const gradeFilter = document.getElementById('filterGrade').value;
  const statusFilter = document.getElementById('filterStatus').value;
  
  filteredStudents = students.filter(s => {
    // Enhanced search - matches name, reg no, OR exam name
    const matchesSearch = !searchTerm || 
      (s.name && s.name.toLowerCase().includes(searchTerm)) || 
      (s.reg_no && s.reg_no.toLowerCase().includes(searchTerm)) ||
      (s.exam_name && s.exam_name.toLowerCase().includes(searchTerm));
    
    const matchesGrade = gradeFilter === 'all' || s.grade === gradeFilter;
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'pass' && s.pass) || 
      (statusFilter === 'fail' && !s.pass);
    
    return matchesSearch && matchesGrade && matchesStatus;
  });
  
  displayHistory();
}

function clearAllFilters() {
  document.getElementById('historySearch').value = '';
  document.getElementById('filterGrade').value = 'all';
  document.getElementById('filterStatus').value = 'all';
  filteredStudents = [...students];
  displayHistory();
}

async function viewStudent(studentId) {
  try {
    const response = await fetch(`/api/students/${studentId}`);
    const result = await response.json();
    
    if (result.success) {
      const student = result.student;
      
      if (typeof student.subjects === 'string') {
        try {
          student.subjects = JSON.parse(student.subjects);
        } catch (e) {
          console.error('Error parsing subjects:', e);
          student.subjects = { major: [], 'non-major': [], addon: [] };
        }
      }
      
      student.subjects = {
        major: student.subjects.major || [],
        'non-major': student.subjects['non-major'] || [],
        addon: student.subjects.addon || []
      };
      
      // Transform to frontend format
      const studentData = {
        name: student.name || 'N/A',
        regNo: student.reg_no || 'N/A',
        examName: student.exam_name || 'N/A',  // NEW: Include exam name
        programType: student.program_type || 'N/A',
        year: student.year || 'N/A',
        attendance: student.attendance || 0,
        studyHours: student.study_hours || 0,
        totalObtained: student.total_obtained || 0,
        totalMax: student.total_max || 0,
        percentage: student.percentage || 0,
        grade: student.grade || 'N/A',
        pass: student.pass || false,
        subjects: student.subjects
      };
      
      sessionStorage.setItem('lastStudent', JSON.stringify(studentData));
      window.location.href = '/results';
    } else {
      alert('Error loading student: ' + result.error);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Failed to load student details');
  }
}

async function clearAllHistory() {
  if (students.length === 0) {
    alert('No history to clear!');
    return;
  }
  
  const confirmMessage = `Are you sure you want to delete all ${students.length} student records?\n\nThis action cannot be undone!`;
  
  if (confirm(confirmMessage)) {
    const doubleConfirm = confirm('Final confirmation: This will permanently delete ALL student data. Continue?');
    
    if (doubleConfirm) {
      try {
        const response = await fetch('/api/students/clear', {
          method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (result.success) {
          students = [];
          filteredStudents = [];
          displayHistory();
          alert('All student records have been cleared successfully!');
        } else {
          alert('Error: ' + result.error);
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Failed to clear history');
      }
    }
  }
}

function exportHistory() {
  if (students.length === 0) {
    alert('No data to export!');
    return;
  }
  
  // NEW: Include exam_name in CSV export
  let csv = 'Name,Registration No,Exam Name,Program,Year,Percentage,Grade,Pass/Fail,Attendance,Study Hours,Major Subjects,Non-Major Subjects,Add-On Subjects,Total Marks,Date\n';
  
  students.forEach(s => {
    const majorCount = (s.subjects && s.subjects.major) ? s.subjects.major.length : 0;
    const nonMajorCount = (s.subjects && s.subjects['non-major']) ? s.subjects['non-major'].length : 0;
    const addonCount = (s.subjects && s.subjects.addon) ? s.subjects.addon.length : 0;
    
    const row = [
      `"${s.name || 'N/A'}"`,
      `"${s.reg_no || 'N/A'}"`,
      `"${s.exam_name || 'N/A'}"`,  // NEW: Include exam name
      s.program_type || 'N/A',
      s.year || 'N/A',
      parseFloat(s.percentage || 0).toFixed(2),
      s.grade || 'N/A',
      s.pass ? 'Pass' : 'Fail',
      s.attendance || 0,
      s.study_hours || 0,
      majorCount,
      nonMajorCount,
      addonCount,
      `${s.total_obtained || 0}/${s.total_max || 0}`,
      new Date(s.created_at).toLocaleString()
    ].join(',');
    
    csv += row + '\n';
  });
  
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `student_history_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  alert(`Successfully exported ${students.length} student records to CSV!`);
}