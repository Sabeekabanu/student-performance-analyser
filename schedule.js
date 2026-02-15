// Study Schedule Generator - FIXED VERSION
let currentStudent = null;
let generatedSchedule = null;

document.addEventListener('DOMContentLoaded', () => {
  loadStudentData();
  setDefaultExamDate();
});

function loadStudentData() {
  // Try to load from sessionStorage (last analyzed student)
  const stored = sessionStorage.getItem('lastStudent');
  
  if (!stored) {
    document.getElementById('student-info').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">👤</div>
        <h3>No Student Data</h3>
        <p>Please analyze a student first to generate a personalized schedule</p>
        <a href="/" class="btn btn-primary">Go to Input</a>
      </div>
    `;
    // Disable form
    document.querySelectorAll('input, select, button').forEach(el => el.disabled = true);
    return;
  }
  
  try {
    currentStudent = JSON.parse(stored);
    displayStudentInfo();
    updateSchedulePreview();
  } catch (e) {
    console.error('Error parsing student data:', e);
    document.getElementById('student-info').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">⚠️</div>
        <h3>Error Loading Student Data</h3>
        <p>Please analyze a student again</p>
        <a href="/" class="btn btn-primary">Go to Input</a>
      </div>
    `;
  }
}

function displayStudentInfo() {
  const s = currentStudent;
  document.getElementById('student-info').innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
      <div>
        <h4 style="margin: 0 0 8px 0; color: #333; font-size: 1.3em;">${s.name}</h4>
        <p style="margin: 0; color: #64748b;">
          ${s.regNo} • ${s.programType} Year ${s.year} • Current: ${parseFloat(s.percentage).toFixed(1)}% (${s.grade})
        </p>
      </div>
      <div style="display: flex; gap: 12px;">
        <span class="stat-badge" style="background: rgba(99, 102, 241, 0.1); color: #6366f1;">
          ${getTotalSubjects(s.subjects)} Subjects
        </span>
        <span class="stat-badge" style="background: ${s.pass ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${s.pass ? '#10b981' : '#ef4444'};">
          ${s.pass ? '✅ Pass' : '❌ Fail'}
        </span>
      </div>
    </div>
  `;
}

function getTotalSubjects(subjects) {
  if (!subjects) return 0;
  return Object.values(subjects).reduce((sum, arr) => sum + (arr ? arr.length : 0), 0);
}

function setDefaultExamDate() {
  const today = new Date();
  const examDate = new Date(today);
  examDate.setDate(examDate.getDate() + 30); // Default: 30 days from now
  
  document.getElementById('examDate').value = examDate.toISOString().split('T')[0];
  document.getElementById('examDate').min = today.toISOString().split('T')[0];
}

function updateSchedulePreview() {
  if (!currentStudent) return;
  
  const examDateStr = document.getElementById('examDate').value;
  if (!examDateStr) return;

  const examDate = new Date(examDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntilExam = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));

  const preview = document.getElementById('schedule-preview');
  
  if (daysUntilExam < 1) {
    preview.innerHTML = `
      <div class="card" style="background: #fff3cd; border-left: 4px solid #f59e0b;">
        <p style="color: #856404; margin: 0;">⚠️ Exam date must be in the future!</p>
      </div>
    `;
    return;
  }

  const dailyHours = parseFloat(document.getElementById('dailyStudyHours').value);
  const scheduleType = document.getElementById('scheduleType').value;
  const totalSubjects = getTotalSubjects(currentStudent.subjects);
  
  let scheduleTypeDesc = '';
  switch(scheduleType) {
    case 'balanced':
      scheduleTypeDesc = 'Equal time for all subjects';
      break;
    case 'weak':
      scheduleTypeDesc = 'More time for subjects below 60%';
      break;
    case 'major':
      scheduleTypeDesc = 'Focus on major subjects';
      break;
    case 'intensive':
      scheduleTypeDesc = 'Intensive revision and practice tests';
      break;
  }

  preview.innerHTML = `
    <div class="card" style="background: #e7f3ff; border-left: 4px solid #6366f1;">
      <h4 style="margin: 0 0 15px 0; color: #333;">📊 Schedule Overview</h4>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
        <div>
          <div style="color: #64748b; font-size: 0.9em;">Days Until Exam</div>
          <div style="font-size: 1.8em; font-weight: 700; color: #6366f1;">${daysUntilExam}</div>
        </div>
        <div>
          <div style="color: #64748b; font-size: 0.9em;">Total Subjects</div>
          <div style="font-size: 1.8em; font-weight: 700; color: #10b981;">${totalSubjects}</div>
        </div>
        <div>
          <div style="color: #64748b; font-size: 0.9em;">Daily Study Time</div>
          <div style="font-size: 1.8em; font-weight: 700; color: #f59e0b;">${dailyHours}h</div>
        </div>
        <div>
          <div style="color: #64748b; font-size: 0.9em;">Total Study Hours</div>
          <div style="font-size: 1.8em; font-weight: 700; color: #ec4899;">${(daysUntilExam * dailyHours).toFixed(0)}h</div>
        </div>
      </div>
      <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(0,0,0,0.1);">
        <strong>Schedule Type:</strong> ${scheduleTypeDesc}
      </div>
    </div>
  `;
}

function generateSchedule() {
  if (!currentStudent) {
    alert('No student data available!');
    return;
  }

  const examDateStr = document.getElementById('examDate').value;
  if (!examDateStr) {
    alert('Please select an exam date!');
    return;
  }

  const examDate = new Date(examDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const daysUntilExam = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExam < 1) {
    alert('Exam date must be in the future!');
    return;
  }

  const dailyHours = parseFloat(document.getElementById('dailyStudyHours').value);
  const breakDuration = parseInt(document.getElementById('breakDuration').value);
  const scheduleType = document.getElementById('scheduleType').value;
  const includeRevision = document.getElementById('includeRevision').checked;

  generatedSchedule = createDetailedSchedule(
    currentStudent,
    daysUntilExam,
    dailyHours,
    breakDuration,
    scheduleType,
    includeRevision
  );

  displaySchedule(generatedSchedule);
}

function createDetailedSchedule(student, totalDays, dailyHours, breakMinutes, type, includeRevision) {
  const schedule = [];
  const allSubjects = [];
  
  // Collect all subjects with priority
  Object.entries(student.subjects).forEach(([category, subjects]) => {
    if (subjects) {
      subjects.forEach(sub => {
        let priority = 2; // Default
        
        if (type === 'weak' && parseFloat(sub.percentage) < 60) {
          priority = 4; // High priority for weak
        } else if (type === 'weak' && parseFloat(sub.percentage) >= 75) {
          priority = 1; // Low priority for strong
        } else if (type === 'major' && category === 'major') {
          priority = 4; // High priority for major
        } else if (category === 'major') {
          priority = 3; // Medium-high for major in other modes
        }
        
        allSubjects.push({
          name: sub.name,
          category,
          percentage: parseFloat(sub.percentage),
          priority,
          hoursNeeded: priority * 2 // Hours proportional to priority
        });
      });
    }
  });

  // Sort by priority
  allSubjects.sort((a, b) => b.priority - a.priority);

  const revisionDays = includeRevision ? Math.min(3, Math.floor(totalDays * 0.2)) : 0;
  const studyDays = totalDays - revisionDays;
  
  const sessionsPerDay = Math.floor((dailyHours * 60) / (60 + breakMinutes));
  let subjectIndex = 0;

  // Generate daily schedule
  let currentDate = new Date();
  
  for (let day = 0; day < totalDays; day++) {
    const daySchedule = {
      day: day + 1,
      date: new Date(currentDate),
      sessions: [],
      isRevision: day >= studyDays
    };

    if (daySchedule.isRevision) {
      // Revision day - review all subjects
      for (let i = 0; i < Math.min(sessionsPerDay, allSubjects.length); i++) {
        const subject = allSubjects[i % allSubjects.length];
        daySchedule.sessions.push({
          subject: subject.name,
          category: subject.category,
          type: 'Revision + Practice Tests',
          duration: 60,
          priority: subject.priority
        });
      }
    } else {
      // Regular study day
      for (let i = 0; i < sessionsPerDay; i++) {
        const subject = allSubjects[subjectIndex % allSubjects.length];
        
        let sessionType = 'Theory & Concepts';
        if (i % 3 === 1) sessionType = 'Practice Problems';
        else if (i % 3 === 2) sessionType = 'Previous Year Questions';
        
        daySchedule.sessions.push({
          subject: subject.name,
          category: subject.category,
          type: sessionType,
          duration: 60,
          priority: subject.priority
        });
        
        subjectIndex++;
      }
    }

    schedule.push(daySchedule);
    currentDate.setDate(currentDate.getDate() + 1);
  }

  return schedule;
}

function displaySchedule(schedule) {
  const output = document.getElementById('schedule-output');
  
  output.innerHTML = `
    <div class="card" style="background: linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1)); border-left: 5px solid #6366f1;">
      <h3 style="margin: 0 0 20px 0; color: #333;">📅 Your Personalized Study Schedule</h3>
      
      <div style="display: grid; gap: 20px;">
        ${schedule.map(day => `
          <div style="background: white; padding: 20px; border-radius: 14px; border-left: 4px solid ${day.isRevision ? '#f59e0b' : '#6366f1'};">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 12px; border-bottom: 2px solid #e2e8f0;">
              <div>
                <h4 style="margin: 0; color: #333; font-size: 1.2em;">
                  ${day.isRevision ? '📖' : '📚'} Day ${day.day}
                  ${day.isRevision ? '<span style="color: #f59e0b; font-size: 0.8em; margin-left: 10px;">REVISION DAY</span>' : ''}
                </h4>
                <p style="margin: 5px 0 0 0; color: #64748b; font-size: 0.9em;">
                  ${day.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 0.9em; color: #64748b;">Sessions</div>
                <div style="font-size: 1.5em; font-weight: 700; color: #6366f1;">${day.sessions.length}</div>
              </div>
            </div>
            
            <div style="display: grid; gap: 10px;">
              ${day.sessions.map((session, idx) => {
                const categoryColors = {
                  major: '#6366f1',
                  'non-major': '#10b981',
                  addon: '#f59e0b'
                };
                const color = categoryColors[session.category] || '#6366f1';
                
                return `
                  <div style="display: flex; align-items: center; padding: 12px; background: #f8fafc; border-radius: 10px; border-left: 3px solid ${color};">
                    <div style="flex: 1;">
                      <div style="font-weight: 600; color: #333; margin-bottom: 4px;">
                        ${session.subject}
                      </div>
                      <div style="font-size: 0.85em; color: #64748b;">
                        ${session.type} • ${session.duration} mins
                      </div>
                    </div>
                    <div style="display: flex; gap: 8px;">
                      ${session.priority >= 4 ? '<span style="padding: 4px 10px; background: rgba(239, 68, 68, 0.1); color: #ef4444; border-radius: 12px; font-size: 0.75em; font-weight: 600;">HIGH</span>' : ''}
                      ${session.priority === 3 ? '<span style="padding: 4px 10px; background: rgba(245, 158, 11, 0.1); color: #f59e0b; border-radius: 12px; font-size: 0.75em; font-weight: 600;">MED</span>' : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  
  output.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function downloadPDF() {
  if (!generatedSchedule) {
    alert('Please generate a schedule first!');
    return;
  }

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();
  let yPos = 20;

  // Title
  pdf.setFontSize(18);
  pdf.setFont(undefined, 'bold');
  pdf.text('Study Schedule for Exam Preparation', 105, yPos, { align: 'center' });
  yPos += 10;

  // Student Info
  pdf.setFontSize(11);
  pdf.setFont(undefined, 'normal');
  pdf.text(`Student: ${currentStudent.name}`, 20, yPos);
  yPos += 7;
  pdf.text(`Reg No: ${currentStudent.regNo} | ${currentStudent.programType} Year ${currentStudent.year}`, 20, yPos);
  yPos += 7;
  
  const examDate = document.getElementById('examDate').value;
  pdf.text(`Exam Date: ${new Date(examDate).toLocaleDateString()}`, 20, yPos);
  yPos += 10;

  pdf.setDrawColor(102, 126, 234);
  pdf.line(20, yPos, 190, yPos);
  yPos += 10;

  // Schedule
  pdf.setFontSize(10);
  
  generatedSchedule.forEach((day, index) => {
    if (yPos > 270) {
      pdf.addPage();
      yPos = 20;
    }

    // Day header
    pdf.setFont(undefined, 'bold');
    pdf.text(`Day ${day.day} - ${day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}${day.isRevision ? ' (REVISION)' : ''}`, 20, yPos);
    yPos += 7;

    // Sessions
    pdf.setFont(undefined, 'normal');
    day.sessions.forEach((session, idx) => {
      if (yPos > 275) {
        pdf.addPage();
        yPos = 20;
      }
      
      pdf.text(`  ${idx + 1}. ${session.subject} - ${session.type} (${session.duration} min)`, 25, yPos);
      yPos += 6;
    });

    yPos += 5;
  });

  pdf.save(`Study_Schedule_${currentStudent.name}_${new Date().toISOString().split('T')[0]}.pdf`);
  alert('Schedule downloaded successfully as PDF!');
}