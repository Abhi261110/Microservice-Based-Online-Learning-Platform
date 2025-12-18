const express = require("express");
const { getCourses, addCourse, deleteCourse,getCourseById, addQuiz } = require("../controllers/courses");

const router = express.Router();

router.route("/").get(getCourses).post(addCourse);
router.route("/:id").get(getCourseById).delete(deleteCourse);
router.route("/quiz").post(addQuiz);

module.exports = router;