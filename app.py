from flask import Flask, render_template, request, jsonify
from db_config import initialize_pool, test_connection, execute_query
import json
from datetime import datetime

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Initialize database connection pool on startup
try:
    initialize_pool()
    test_connection()
except Exception as e:
    print(f"❌ Failed to initialize database: {e}")

# ==================== ROUTES ====================

@app.route('/')
def input():
    return render_template('input.html')

@app.route('/results')
def results():
    return render_template('results.html')

@app.route('/schedule')
def schedule():
    return render_template('schedule.html')

@app.route('/history')
def history():
    return render_template('history.html')

@app.route('/analytics')
def analytics():
    return render_template('analytics.html')

@app.route('/compare')
def compare():
    return render_template('compare.html')

# ==================== API ENDPOINTS ====================

@app.route('/api/students', methods=['POST'])
def add_student():
    """Add a new student with subjects"""
    try:
        data = request.json
        
        # Insert student (WITH exam_name)
        student_query = """
            INSERT INTO students 
            (name, reg_no, exam_name, program_type, year, attendance, study_hours, 
             total_obtained, total_max, percentage, grade, pass)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        """
        student_params = (
            data['name'],
            data['regNo'],
            data['examName'],  # NEW: Include exam name
            data['programType'],
            data['year'],
            data['attendance'],
            data['studyHours'],
            data['totalObtained'],
            data['totalMax'],
            data['percentage'],
            data['grade'],
            data['pass']
        )
        
        student_id = execute_query(student_query, student_params)
        
        # Insert subjects
        subject_query = """
            INSERT INTO subjects 
            (student_id, name, category, marks_obtained, marks_total, percentage)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        
        for category, subjects in data['subjects'].items():
            for subject in subjects:
                subject_params = (
                    student_id,
                    subject['name'],
                    category,
                    subject['obtained'],
                    subject['total'],
                    subject['percentage']
                )
                execute_query(subject_query, subject_params)
        
        return jsonify({
            'success': True,
            'student_id': student_id,
            'message': 'Student added successfully'
        }), 201
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/students', methods=['GET'])
def get_all_students():
    """Get all students with their subjects"""
    try:
        # Get all students (NOW includes exam_name)
        students_query = """
            SELECT * FROM students 
            ORDER BY created_at DESC
        """
        students = execute_query(students_query, fetch=True)
        
        # Get subjects for each student
        for student in students:
            subjects_query = """
                SELECT name, category, marks_obtained as obtained, 
                       marks_total as total, percentage
                FROM subjects 
                WHERE student_id = %s
            """
            subjects = execute_query(subjects_query, (student['id'],), fetch=True)
            
            # Organize subjects by category
            student['subjects'] = {
                'major': [],
                'non-major': [],
                'addon': []
            }
            
            for subject in subjects:
                category = subject.pop('category')
                student['subjects'][category].append(subject)
        
        return jsonify({
            'success': True,
            'students': students
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/students/<int:student_id>', methods=['GET'])
def get_student(student_id):
    """Get a specific student by ID"""
    try:
        student_query = "SELECT * FROM students WHERE id = %s"
        students = execute_query(student_query, (student_id,), fetch=True)
        
        if not students:
            return jsonify({
                'success': False,
                'error': 'Student not found'
            }), 404
        
        student = students[0]
        
        # Get subjects
        subjects_query = """
            SELECT name, category, marks_obtained as obtained, 
                   marks_total as total, percentage
            FROM subjects 
            WHERE student_id = %s
        """
        subjects = execute_query(subjects_query, (student_id,), fetch=True)
        
        student['subjects'] = {
            'major': [],
            'non-major': [],
            'addon': []
        }
        
        for subject in subjects:
            category = subject.pop('category')
            student['subjects'][category].append(subject)
        
        return jsonify({
            'success': True,
            'student': student
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/students/<int:student_id>', methods=['DELETE'])
def delete_student(student_id):
    """Delete a student (subjects will be deleted automatically due to CASCADE)"""
    try:
        query = "DELETE FROM students WHERE id = %s"
        execute_query(query, (student_id,))
        
        return jsonify({
            'success': True,
            'message': 'Student deleted successfully'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/students/clear', methods=['DELETE'])
def clear_all_students():
    """Clear all student records"""
    try:
        query = "DELETE FROM students"
        execute_query(query)
        
        return jsonify({
            'success': True,
            'message': 'All students cleared successfully'
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    """Get analytics data"""
    try:
        query = """
            SELECT 
                COUNT(*) as total_students,
                AVG(percentage) as avg_percentage,
                AVG(attendance) as avg_attendance,
                AVG(study_hours) as avg_study_hours,
                SUM(CASE WHEN pass = 1 THEN 1 ELSE 0 END) as pass_count,
                SUM(CASE WHEN percentage >= 80 THEN 1 ELSE 0 END) as excellent_count,
                SUM(CASE WHEN percentage < 50 OR attendance < 75 THEN 1 ELSE 0 END) as at_risk_count
            FROM students
        """
        analytics = execute_query(query, fetch=True)[0]
        
        return jsonify({
            'success': True,
            'analytics': analytics
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)