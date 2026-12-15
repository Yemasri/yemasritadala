SCHEMA SQL
CREATE DATABASE IF NOT EXISTS StudentManagement;

USE StudentManagement;

CREATE TABLE IF NOT EXISTS Students (
    StudentID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100),
    Gender VARCHAR(10),
    Age INT,
    Grade VARCHAR(5),
    MathScore INT,
    ScienceScore INT,
    EnglishScore INT
);
INSERT INTO Students
(StudentID, Name, Gender, Age, Grade,
 MathScore, ScienceScore, EnglishScore)
VALUES
(1, 'Rahul', 'Male', 16, 'A', 95, 90, 88),
(2, 'Priya', 'Female', 15, 'A', 92, 96, 94),
(3, 'Arjun', 'Male', 16, 'B', 78, 82, 75),
(4, 'Sneha', 'Female', 15, 'A', 88, 91, 93),
(5, 'Kiran', 'Male', 17, 'B', 65, 70, 68),
(6, 'Anjali', 'Female', 16, 'B', 80, 85, 89),
(7, 'Ravi', 'Male', 15, 'B', 84, 79, 81),
(8, 'Divya', 'Female', 16, 'A', 97, 95, 98),
(9, 'Vikram', 'Male', 17, 'C', 60, 65, 72),
(10, 'Meena', 'Female', 15, 'B', 76, 83, 86);
CREATE TABLE Courses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL
);
INSERT INTO Courses (id, name)
VALUES
(1, 'Quantum Computing'),
(2, 'Ethical Hacking'),
(3, 'Space Data Analytics'),
(4, 'Generative AI'),
(5, 'Digital Forensics');
CREATE TABLE Enrollments (
    EnrollmentID INT PRIMARY KEY AUTO_INCREMENT,
    student_id INT NOT NULL,
    course_id INT NOT NULL,
    grade INT NOT NULL,

    FOREIGN KEY (student_id)
        REFERENCES Students(StudentID),

    FOREIGN KEY (course_id)
        REFERENCES Courses(id),

    UNIQUE (student_id, course_id),

    CHECK (grade BETWEEN 0 AND 100)
);
INSERT INTO Enrollments
(student_id, course_id, grade)
VALUES
(1, 1, 91),
(1, 2, 86),
(1, 4, 94),

(2, 1, 96),
(2, 3, 93),
(2, 4, 97),

(3, 2, 72),
(3, 3, 68),
(3, 5, 75),

(4, 1, 88),
(4, 4, 92),
(4, 5, 90),

(5, 2, 35),
(5, 3, 56),
(5, 5, 38),

(6, 1, 79),
(6, 3, 85),
(6, 4, 88),

(7, 2, 82),
(7, 4, 80),
(7, 5, 84),

(8, 1, 98),
(8, 3, 96),
(8, 4, 99),

(9, 2, 32),
(9, 3, 39),
(9, 5, 45),

(10, 1, 76),
(10, 2, 83),
(10, 5, 87);


QUERY SQL

SELECT * FROM Students;
SELECT * FROM Courses;
SELECT * FROM Enrollments;
SHOW TABLES;
SELECT
    c.name AS CourseName,
    s.Name AS StudentName,
    e.grade AS Grade
FROM Enrollments e
JOIN Students s
    ON e.student_id = s.StudentID
JOIN Courses c
    ON e.course_id = c.id
ORDER BY c.id, s.Name;
SELECT
    c.name AS CourseName,
    ROUND(AVG(e.grade), 2) AS AverageGrade
FROM Courses c
JOIN Enrollments e
    ON c.id = e.course_id
GROUP BY c.id, c.name
ORDER BY AverageGrade DESC;
SELECT
    s.StudentID,
    s.Name,
    COUNT(*) AS CoursesTaken,
    SUM(e.grade) AS TotalGrade,
    ROUND(AVG(e.grade), 2) AS AverageGrade
FROM Students s
JOIN Enrollments e
    ON s.StudentID = e.student_id
GROUP BY s.StudentID, s.Name
ORDER BY AVG(e.grade) DESC, s.StudentID
LIMIT 3;
SELECT
    COUNT(DISTINCT student_id) AS FailedStudents
FROM Enrollments
WHERE grade < 40;
SELECT
    s.Name AS StudentName,
    c.name AS CourseName,
    e.grade AS Grade
FROM Enrollments e
JOIN Students s
    ON e.student_id = s.StudentID
JOIN Courses c
    ON e.course_id = c.id
WHERE e.grade < 40
ORDER BY s.StudentID, c.id;
SELECT
    c.name AS CourseName,
    COUNT(*) AS TotalStudents,
    SUM(CASE
        WHEN e.grade < 40 THEN 1
        ELSE 0
    END) AS FailedStudents,
    ROUND(100.0 * SUM(CASE
        WHEN e.grade < 40 THEN 1
        ELSE 0
    END) / COUNT(*), 2) AS FailureRate
FROM Courses c
JOIN Enrollments e
    ON c.id = e.course_id
GROUP BY c.id, c.name
ORDER BY FailureRate DESC;
SELECT
    s.Name AS StudentName,
    c.name AS CourseName,
    e.grade AS Grade,
    CASE
        WHEN e.grade >= 90 THEN 'Outstanding'
        WHEN e.grade >= 75 THEN 'Very Good'
        WHEN e.grade >= 60 THEN 'Good'
        WHEN e.grade >= 40 THEN 'Average'
        ELSE 'Needs Improvement'
    END AS Performance
FROM Enrollments e
JOIN Students s
    ON e.student_id = s.StudentID
JOIN Courses c
    ON e.course_id = c.id
ORDER BY e.grade DESC;

/*


1. OBJECTIVE

To extend the Student Management Database
by creating Courses and Enrollments tables
and analysing student performance using
SQL joins and aggregate functions.

2. TOOLS USED

MySQL
MySQL Workbench
GitHub

3. DATASET SUMMARY

Database: StudentManagement
Total Tables: 3
Total Students: 10
Total Courses: 5
Total Enrollments: 30

4. KEY FINDINGS

- Each course contains 6 students.
- Generative AI has the highest average
  grade of 91.67.
- Ethical Hacking has the lowest average
  grade of 65.00.
- Divya is the top performer with 97.67%.
- Priya secured second place with 95.33%.
- Sneha secured third place with 90.00%.
- Two unique students failed at least
  one course.
- Four course enrollments resulted
  in failure.

5. RECOMMENDATIONS

- Provide additional academic support
  to Kiran and Vikram.
- Conduct additional practical sessions
  for Ethical Hacking.
- Monitor student performance regularly.
- Encourage peer learning activities.

6. CONCLUSION

This project demonstrates the practical
application of relational databases,
foreign keys, SQL joins, GROUP BY,
aggregate functions and performance
analysis for data-driven decisions.  


*/
