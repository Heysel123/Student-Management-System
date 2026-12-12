const express = require('express');
const router = express.Router();
const { cacheStudents, clearStudentCache } = require('../middleware/studentCache');
const {
  createStudent, getStudents, getStudentById,
  updateStudent, deleteStudent,
  getStudentsByCourse, getStudentsByYear
} = require('../controllers/studentController');
const validateStudent = require('../middleware/validateStudent');

router.param('id', (req, res, next, id) => {
  if (!/^[a-fA-F0-9]{24}$/.test(id)) {
    return res.status(400).json({ message: 'Invalid student ID' });
  }
  next();
});

router.get('/', cacheStudents, getStudents);
router.post('/', validateStudent, clearStudentCache, createStudent);

// Bonus routes: fixed single-segment paths MUST come before /:id
router.get('/course/:course', getStudentsByCourse);
router.get('/year/:year', getStudentsByYear);

router.get('/:id', getStudentById);
router.put('/:id', validateStudent, clearStudentCache, updateStudent);
router.delete('/:id', clearStudentCache, deleteStudent);

module.exports = router;