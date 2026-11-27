const assert = require('node:assert/strict');
const test = require('node:test');
const Course = require('./Course');
const Enrollment = require('./Enrollment');
const Student = require('./Student');

test('student and course schemas require their fields and unique identifiers', async () => {
    await assert.rejects(() => new Student({}).validate(), { name: 'ValidationError' });
    await assert.rejects(() => new Course({}).validate(), { name: 'ValidationError' });

    assert.ok(Student.schema.indexes().some(([keys, options]) => keys.id === 1 && options.unique));
    assert.ok(Course.schema.indexes().some(([keys, options]) => keys.courseId === 1 && options.unique));
});

test('enrollment requires both references and uniquely indexes each student-course pair', async () => {
    await assert.rejects(() => new Enrollment({}).validate(), { name: 'ValidationError' });

    const pairIndex = Enrollment.schema.indexes().find(([keys]) =>
        keys.student === 1 && keys.course === 1
    );
    assert.ok(pairIndex);
    assert.equal(pairIndex[1].unique, true);
});

test('valid student, course, and enrollment documents pass schema validation', async () => {
    const student = new Student({ name: 'Jordan Lee', id: '1001', phone: '555-1234', zip: '77001' });
    const course = new Course({ courseId: 'CIS 3339', name: 'Enterprise Applications Development' });
    const enrollment = new Enrollment({ student: student._id, course: course._id });

    await Promise.all([student.validate(), course.validate(), enrollment.validate()]);
});
