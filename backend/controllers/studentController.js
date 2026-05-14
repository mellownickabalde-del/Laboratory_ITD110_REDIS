const { client } = require('../config/db');
const { v4: uuidv4 } = require('uuid');

const STUDENT_KEY = (id) => `student:${id}`;
const STUDENTS_SET = 'students';

// Get all students
const getStudents = async (req, res) => {
    try {
        const studentIds = await client.sMembers(STUDENTS_SET);
        const students = [];

        for (const id of studentIds) {
            const student = await client.hGetAll(STUDENT_KEY(id));
            if (student && student.id) {
                students.push(student);
            }
        }

        students.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single student
const getStudent = async (req, res) => {
    try {
        const student = await client.hGetAll(STUDENT_KEY(req.params.id));
        if (!student || !student.id) {
            return res.status(404).json({ message: 'Student not found' });
        }
        res.json(student);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create student (Updated for 5 attributes)
const createStudent = async (req, res) => {
    try {
        // Extract 5 fields from request body
        const { name, email, course, age, gender } = req.body;

        // Validation check for all 5 fields
        if (!name || !email || !course || !age || !gender) {
            return res.status(400).json({ message: 'All 5 fields (Name, Email, Course, Age, Gender) are required' });
        }

        const id = uuidv4();
        const now = new Date().toISOString();
        const student = { 
            id, 
            name,   
            email,  
            course, 
            age, 
            gender, 
            createdAt: now, 
            updatedAt: now 
        };

        // Save to Redis Hash
        for (const [field, value] of Object.entries(student)) {
            await client.hSet(STUDENT_KEY(id), field, value);
        }
        await client.sAdd(STUDENTS_SET, id);

        res.status(201).json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Update student (Updated for 5 attributes)
const updateStudent = async (req, res) => {
    try {
        const exists = await client.exists(STUDENT_KEY(req.params.id));
        if (!exists) {
            return res.status(404).json({ message: 'Student not found' });
        }

        const { name, email, course, age, gender } = req.body;
        const updates = { updatedAt: new Date().toISOString() };
        
        if (name) updates.name = name;
        if (email) updates.email = email; 
        if (course) updates.course = course;
        if (age) updates.age = age;
        if (gender) updates.gender = gender;

        for (const [field, value] of Object.entries(updates)) {
            await client.hSet(STUDENT_KEY(req.params.id), field, value);
        }
        
        const student = await client.hGetAll(STUDENT_KEY(req.params.id));
        res.json(student);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// Delete student
const deleteStudent = async (req, res) => {
    try {
        const exists = await client.exists(STUDENT_KEY(req.params.id));
        if (!exists) {
            return res.status(404).json({ message: 'Student not found' });
        }

        await client.del(STUDENT_KEY(req.params.id));
        await client.sRem(STUDENTS_SET, req.params.id);

        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getStudents,
    getStudent,
    createStudent,
    updateStudent,
    deleteStudent
};