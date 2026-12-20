import {
    fetchCourses,
    fetchAssignments,
    addAssignment,
    getAssignments,
    getAssignmentById,
    updateAssignment,
    deleteAssignment,
} from "./data/state.js";
import { renderList, renderCourseOptions } from "./ui/render.js";
import { searchAssignments } from "./utils/helpers.js";

const form = document.querySelector("#assignment-form");
const errorText = document.querySelector("#error");
const statusText = document.querySelector("#status");
const list = document.querySelector("#assignment-list");
const submitBtn = document.querySelector("#submit-btn");
const cancelBtn = document.querySelector("#cancel-btn");
const searchInput = document.querySelector("#search");

const titleInput = document.querySelector("#title");
const courseInput = document.querySelector("#course");
const deadlineInput = document.querySelector("#deadline");
const hoursInput = document.querySelector("#hours");

let editingId = null;
let isLoading = false;

const setLoading = (on) => {
    isLoading = on;
    submitBtn.disabled = on;
    cancelBtn.disabled = on;
};

const refreshList = () => {
    const keyword = searchInput.value;
    const results = searchAssignments(getAssignments(), keyword);
    const emptyText = keyword.trim() ? "Tugas tidak ditemukan." : "Belum ada tugas.";
    renderList(results, emptyText);
};

const exitEditMode = () => {
    editingId = null;
    submitBtn.textContent = "Tambah Tugas";
    cancelBtn.hidden = true;
    errorText.textContent = "";
    form.reset();
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isLoading) return;

    const title = titleInput.value.trim();
    const course = courseInput.value;
    const deadline = deadlineInput.value;
    const hours = Number(hoursInput.value);

    if (!title || !course || !deadline || hours <= 0) {
        errorText.textContent = "Semua field wajib diisi, dan estimasi jam harus lebih dari 0.";
        return;
    }

    const data = { title, courseId: Number(course), deadline, hours };

    try {
        setLoading(true);
        errorText.textContent = "";
        statusText.textContent = "Menyimpan...";

        if (editingId === null) {
            await addAssignment(data);
        } else {
            await updateAssignment(editingId, data);
        }

        exitEditMode();
        refreshList();
        statusText.textContent = "Tugas berhasil disimpan!";
    } catch (error) {
        statusText.textContent = "";
        errorText.textContent = error.message;
    } finally {
        setLoading(false);
    }
});

cancelBtn.addEventListener("click", exitEditMode);

searchInput.addEventListener("input", refreshList);

list.addEventListener("click", async (event) => {
    const { action, id } = event.target.dataset;
    if (!action || isLoading) return;

    const assignmentId = Number(id);

    if (action === "delete") {
        if (!confirm("Hapus tugas ini?")) return;

        try {
            setLoading(true);
            errorText.textContent = "";
            statusText.textContent = "Menghapus...";

            await deleteAssignment(assignmentId);
            if (editingId === assignmentId) exitEditMode();
            refreshList();
            statusText.textContent = "Tugas dihapus.";
        } catch (error) {
            statusText.textContent = "";
            errorText.textContent = error.message;
        } finally {
            setLoading(false);
        }
    }

    if (action === "edit") {
        const assignment = getAssignmentById(assignmentId);
        if (!assignment) return;

        titleInput.value = assignment.title;
        courseInput.value = assignment.courseId;
        deadlineInput.value = assignment.deadline;
        hoursInput.value = assignment.hours;

        editingId = assignmentId;
        submitBtn.textContent = "Simpan Perubahan";
        cancelBtn.hidden = false;
        statusText.textContent = "";
    }
});

const loadData = async () => {
    try {
        setLoading(true);
        errorText.textContent = "";
        statusText.textContent = "Memuat data...";

        const courses = await fetchCourses();
        renderCourseOptions(courses);
        await fetchAssignments();

        statusText.textContent = "";
        refreshList();
    } catch (error) {
        statusText.textContent = "";
        errorText.textContent = error.message;
        renderList([], "Data gagal dimuat.");
    } finally {
        setLoading(false);
    }
};

loadData();