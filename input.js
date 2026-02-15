// Global Variables
let currentMarksType = 100;

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  updateMarksType();
  addSubject('major');
  addSubject('non-major');
  
  // Show/hide custom exam name field
  document.getElementById('examName').addEventListener('change', function() {
    const customGroup = document.getElementById('customExamGroup');
    customGroup.style.display = this.value === 'Other' ? 'block' : 'none';
  });
});

// Update Year Options
function updateYearOptions() {
  const programType = document.getElementById('programType').value;
  const yearSelect = document.getElementById('year');
  yearSelect.innerHTML = '<option value="">Select Year</option>';

  if (programType === 'UG') {
    for (let i = 1; i <= 4; i++) {
      yearSelect.innerHTML += `<option value="${i}">Year ${i}</option>`;
    }
  } else if (programType === 'PG') {
    for (let i = 1; i <= 2; i++) {
      yearSelect.innerHTML += `<option value="${i}">Year ${i}</option>`;
    }
  }
}

// Update Marks Type
function updateMarksType() {
  const selected = document.getElementById('totalMarks');
  currentMarksType = parseInt(selected.value);

  document.querySelectorAll('.marks-display').forEach(el => {
    el.textContent = `/ ${currentMarksType}`;
  });

  document.querySelectorAll('.marks-obtained').forEach(input => {
    input.max = currentMarksType;
    if (parseFloat(input.value) > currentMarksType) {
      input.value = '';
    }
  });
}

// Renamed to avoid conflict
function updateAllTotals() {
  updateMarksType();
}

// Add Subject
function addSubject(category) {
  const container = document.getElementById(`${category}-subjects`);

  const div = document.createElement('div');
  div.className = 'subject-item';
  div.innerHTML = `
    <input type="text" class="subject-name" placeholder="Subject Name">
    <input type="number" class="marks-obtained" min="0" max="${currentMarksType}" placeholder="Marks">
    <div class="marks-display">/ ${currentMarksType}</div>
    <button class="btn btn-danger" onclick="this.parentElement.remove()">✖</button>
  `;

  container.appendChild(div);
}

// Clear Form
function clearForm() {
  document.getElementById('studentName').value = '';
  document.getElementById('regNo').value = '';
  document.getElementById('examName').value = '';
  document.getElementById('customExamName').value = '';
  document.getElementById('customExamGroup').style.display = 'none';
  document.getElementById('programType').value = '';
  document.getElementById('year').innerHTML = '<option value="">Select Year</option>';
  document.getElementById('attendance').value = '';
  document.getElementById('studyHours').value = '';

  ['major', 'non-major', 'addon'].forEach(cat => {
    document.getElementById(`${cat}-subjects`).innerHTML = '';
  });

  addSubject('major');
  addSubject('non-major');
}

// Analyze Performance - UPDATED WITH EXAM NAME
async function analyzePerformance() {
  const studentName = document.getElementById('studentName').value.trim();
  const regNo = document.getElementById('regNo').value.trim();
  const examNameSelect = document.getElementById('examName').value;
  const customExamName = document.getElementById('customExamName').value.trim();
  const programType = document.getElementById('programType').value;
  const year = document.getElementById('year').value;
  const attendance = parseFloat(document.getElementById('attendance').value) || 0;
  const studyHours = parseFloat(document.getElementById('studyHours').value) || 0;

  // Get exam name
  let examName = examNameSelect;
  if (examNameSelect === 'Other') {
    if (!customExamName) {
      alert('Please enter a custom exam name');
      return;
    }
    examName = customExamName;
  }

  if (!studentName || !regNo || !examName || !programType || !year) {
    alert('Please fill all required fields (Name, Reg No, Exam Name, Program Type, Year)');
    return;
  }

  const subjects = {
    major: [],
    'non-major': [],
    addon: []
  };

  let totalObtained = 0;
  let totalMax = 0;
  let hasSubjects = false;

  // Collect subjects from each category
  ['major', 'non-major', 'addon'].forEach(category => {
    const container = document.getElementById(`${category}-subjects`);
    container.querySelectorAll('.subject-item').forEach(item => {
      const name = item.querySelector('.subject-name').value.trim();
      const obtained = parseFloat(item.querySelector('.marks-obtained').value);

      if (name && !isNaN(obtained)) {
        const percentage = (obtained / currentMarksType) * 100;
        subjects[category].push({
          name,
          obtained,
          total: currentMarksType,
          percentage: percentage.toFixed(2)
        });
        totalObtained += obtained;
        totalMax += currentMarksType;
        hasSubjects = true;
      }
    });
  });

  if (!hasSubjects) {
    alert('Please add at least one subject with marks');
    return;
  }

  const percentage = (totalObtained / totalMax) * 100;
  const grade = getGrade(percentage);
  const pass = percentage >= 40 && attendance >= 75;

  // Create student data object with exam name
  const studentData = {
    name: studentName,
    regNo,
    examName,  // NEW: Include exam name
    programType,
    year,
    attendance,
    studyHours,
    totalObtained,
    totalMax,
    percentage: percentage.toFixed(2),
    grade,
    pass,
    subjects
  };

  try {
    // Save to database
    const response = await fetch('/api/students', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(studentData)
    });

    const result = await response.json();

    if (result.success) {
      // Store in sessionStorage for immediate access
      sessionStorage.setItem('lastStudent', JSON.stringify(studentData));
      
      // Show success message
      alert(`✅ Analysis Complete!\n\nExam: ${examName}\nPercentage: ${percentage.toFixed(2)}%\nGrade: ${grade}\nStatus: ${pass ? 'Pass' : 'Fail'}\n\nRedirecting to Results...`);
      
      // Redirect to results page
      window.location.href = '/results';
    } else {
      alert('Error saving data: ' + result.error);
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error saving data. Please try again.');
  }
}

// Grade Logic
function getGrade(p) {
  if (p >= 90) return 'A+';
  if (p >= 80) return 'A';
  if (p >= 70) return 'B+';
  if (p >= 60) return 'B';
  if (p >= 50) return 'C';
  if (p >= 40) return 'D';
  return 'F';
}