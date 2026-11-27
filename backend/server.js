const express = require('express');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const frontendDirectory = path.join(__dirname, '..', 'frontend', 'dist');

app.use(express.json({ limit: '10kb' }));

app.get('/api/students', async (req, res, next) => {
    try {
        const searchName = typeof req.query.name === 'string' ? req.query.name.trim() : '';
        const filter = searchName
            ? { name: { $regex: new RegExp(`^${escapeRegex(searchName)}$`, 'i') } }
            : {};
        const students = await Student.find(filter).sort({ name: 1, id: 1 }).lean();
        res.json(students);
    } catch (error) {
        next(error);
    }
});

app.post('/api/students', async (req, res, next) => {
    try {
        const { name, id, phone, zip } = req.body || {};
        const student = await Student.create({ name, id, phone, zip });
        res.status(201).json(student);
    } catch (error) {
        next(error);
    }
});

app.delete('/api/students/:id', async (req, res, next) => {
    try {
        const student = await Student.findOne({ id: req.params.id });
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        await Enrollment.deleteMany({ student: student._id });
        await student.deleteOne();
        res.json({ message: 'Student deleted successfully', student });
    } catch (error) {
        next(error);
    }
});

app.get('/api/courses', async (req, res, next) => {
    try {
        const courses = await Course.find().sort({ courseId: 1 }).lean();
        res.json(courses);
    } catch (error) {
        next(error);
    }
});

app.post('/api/courses', async (req, res, next) => {
    try {
        const { courseId, name } = req.body || {};
        const course = await Course.create({ courseId, name });
        res.status(201).json(course);
    } catch (error) {
        next(error);
    }
});

app.delete('/api/courses/:courseId', async (req, res, next) => {
    try {
        const course = await Course.findOne({ courseId: req.params.courseId });
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        await Enrollment.deleteMany({ course: course._id });
        await course.deleteOne();
        res.json({ message: 'Course and its enrollments deleted successfully', course });
    } catch (error) {
        next(error);
    }
});

app.get('/api/enrollments', async (req, res, next) => {
    try {
        const courseId = typeof req.query.courseId === 'string' ? req.query.courseId : '';
        if (!courseId) {
            return res.status(400).json({ error: 'Course ID is required' });
        }
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        const enrollments = await Enrollment.find({ course: course._id })
            .populate('student', 'name id phone zip')
            .sort({ createdAt: 1 })
            .lean();
        res.json(enrollments);
    } catch (error) {
        next(error);
    }
});

app.post('/api/enrollments', async (req, res, next) => {
    try {
        const { studentId, courseId } = req.body || {};
        if (typeof studentId !== 'string' || !studentId.trim() ||
            typeof courseId !== 'string' || !courseId.trim()) {
            return res.status(400).json({ error: 'Student and course are required' });
        }
        const [student, course] = await Promise.all([
            Student.findById(studentId),
            Course.findById(courseId)
        ]);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }
        if (!course) {
            return res.status(404).json({ error: 'Course not found' });
        }
        const enrollment = await Enrollment.create({ student: student._id, course: course._id });
        await enrollment.populate([
            { path: 'student', select: 'name id phone zip' },
            { path: 'course', select: 'courseId name' }
        ]);
        res.status(201).json(enrollment);
    } catch (error) {
        next(error);
    }
});

app.use(express.static(frontendDirectory));

app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'API endpoint not found' });
    }
    res.sendFile(path.join(frontendDirectory, 'index.html'), (error) => {
        if (error) next(error);
    });
});

app.use((error, req, res, next) => {
    if (error.code === 11000) {
        if (error.keyPattern && error.keyPattern.student && error.keyPattern.course) {
            return res.status(409).json({ error: 'This student is already enrolled in the course' });
        }
        if (error.keyPattern && error.keyPattern.courseId) {
            return res.status(409).json({ error: 'A course with that ID already exists' });
        }
        return res.status(409).json({ error: 'A student with that ID already exists' });
    }
    if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({ error: error.message });
    }
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return res.status(400).json({ error: 'Request body must be valid JSON' });
    }
    console.error('Request failed:', error);
    res.status(500).json({ error: 'Internal server error' });
});

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function start() {
    if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI must be set in the .env file');
    }

    await mongoose.connect(process.env.MONGODB_URI);
    await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}

if (require.main === module) {
    start().catch((error) => {
        console.error('Unable to start the application:', error.message);
        process.exitCode = 1;
    });
}

module.exports = { app, start };
