import { request } from "./api.js";

// Salinan data terakhir dari server, dipakai untuk pencarian dan tombol Edit.
// Sumber datanya sekarang database lewat API, bukan array ini.
let assignments = [];

// Ubah bentuk data dari API ke bentuk yang dipakai render.js sejak week 1
const toViewModel = (a) => ({
    id: a.id,
    title: a.title,
    course: a.course.name,
    courseId: a.courseId,
    deadline: a.deadline.slice(0, 10), // "2026-12-20T00:00:00.000Z" → "2026-12-20"
    hours: a.hours,
});

export const fetchCourses = () => request("/courses");

export const fetchAssignments = async () => {
    const data = await request("/assignments");
    assignments = data.map(toViewModel);
};

export const getAssignments = () => [...assignments];

export const getAssignmentById = (id) => assignments.find((a) => a.id === id);

export const addAssignment = async ({ title, courseId, deadline, hours }) => {
    await request("/assignments", {
        method: "POST",
        body: { title, courseId, deadline, hours },
    });
    await fetchAssignments();
};

export const updateAssignment = async (id, { title, courseId, deadline, hours }) => {
    await request(`/assignments/${id}`, {
        method: "PUT",
        body: { title, courseId, deadline, hours },
    });
    await fetchAssignments();
};

export const deleteAssignment = async (id) => {
    await request(`/assignments/${id}`, { method: "DELETE" });
    await fetchAssignments();
};