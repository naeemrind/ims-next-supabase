"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/useAuthStore";

interface Course {
  id: number;
  name: string;
  duration: string;
}

interface Student {
  id: number;
  name: string;
  courses: { name: string };
}

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [studednts, setStudents] = useState<Student[]>([]);
  const [newName, setNewName] = useState("");
  const [newDuration, setNewDuration] = useState("");
  const [studentName, setStudentName] = useState("");
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const startApp = async () => {
      const { data: courseData } = await supabase.from("courses").select("*");
      if (courseData) setCourses(courseData as Course[]);
      const { data: studentData } = await supabase
        .from("students")
        .select("*, courses(name)");
      if (studentData) setStudents(studentData);
    };
    startApp();
  }, []);
  // ---------------------------------------------

  const addCourse = async () => {
    if (!newName || !newDuration) return;
    const { error } = await supabase
      .from("courses")
      .insert([{ name: newName, duration: newDuration }]);

    if (!error) {
      window.location.reload();
    }
  };
  // ------------------------------------------------------

  const enrollStudent = async () => {
    if (!studentName || !selectedCourse) return;

    // 1. Just do a simple insert
    const { error: insertError } = await supabase
      .from("students")
      .insert([{ name: studentName, course_id: selectedCourse }]);

    if (insertError) {
      console.error("Insert Error:", insertError.message);
      alert("Could not enroll student.");
      return;
    }

    const { data: updatedStudents, error: fetchError } = await supabase
      .from("students")
      .select("*, courses(name)");

    if (!fetchError && updatedStudents) {
      setStudents(updatedStudents as unknown as Student[]);
      setStudentName(""); // Clear the input box
      alert("Student Enrolled Successfully!");
    }
  };
  // ----------------------------------------------------------------
  const deleteCourse = async (id: number) => {
    const { error } = await supabase.from("courses").delete().eq("id", id);

    if (!error) {
      setCourses(courses.filter((course) => course.id !== id));
    }
  };
  // ------------------------------------------------------------
  const deleteStudent = async (id: number) => {
    const { error } = await supabase.from("students").delete().eq("id", id);

    if (!error) {
      setStudents(studednts.filter((student) => student.id !== id));
    } else {
      console.error("Delete Error: ", error.message);
      alert("Could not delete student");
    }
  };

  // ---------------------------------------------------------
  return (
    <>
      <main className="flex flex-col grow items-center justify-center bg-slate-100">
        {isAuthenticated ? (
          <>
            <div className="mb-8 p-4 border rounded">
              <input
                className="border p-2 rounded"
                type="text"
                placeholder="Course Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <input
                className="border p-2 rounded"
                type="text"
                placeholder="Duration (e.g. 6 Months)"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
              />
              <button
                onClick={addCourse}
                className="bg-green-700 text-white px-4 py-2 rounded"
              >
                Add Course
              </button>
            </div>
            <div className="mb-8 p-4 border rounded bg-blue-50">
              <h2 className="font-bold mb-2">Enroll a Student</h2>
              <input
                className="border p-2 rounded"
                type="text"
                placeholder="Student Name"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
              />
              <select
                onChange={(e) => setSelectedCourse(Number(e.target.value))}
              >
                <option value="">Select Course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name}
                  </option>
                ))}
              </select>
              <button
                onClick={enrollStudent}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Enroll Student
              </button>
            </div>
            <h2 className="text-2xl text-center font-bold border-b-2 pb-2">
              Courses
            </h2>
            <ul className="mt-4">
              {courses.map((course) => (
                <li key={course.id} className="border-b py-2">
                  <span>
                    {course.name} - {course.duration}
                  </span>
                  <button
                    onClick={() => deleteCourse(course.id)}
                    className="text-red-600 hover:font-semibold"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
            <section className="mt-8">
              <h2 className="text-2xl text-center font-bold border-b-2 pb-2">
                Enrolled Students
              </h2>
              <ul className="mt-4 space-y-2">
                {studednts.map((student) => (
                  <li
                    key={student.id}
                    className="p-3 bg-white rounded border-l-4 border-blue-500"
                  >
                    <span className="font-bold">{student.name} - </span>
                    <span className="font-bold">{student.courses?.name}</span>
                    <button
                      onClick={() => deleteStudent(student.id)}
                      className="text-red-600 hover:font-semibold"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : (
          <div>
            <p>Please login as Admin to manage data</p>
          </div>
        )}
      </main>
    </>
  );
}
