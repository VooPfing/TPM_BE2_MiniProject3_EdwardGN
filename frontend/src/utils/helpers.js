export const searchAssignments = (assignments, keyword) => {
    const query = keyword.trim().toLowerCase();
    if (!query) return assignments;

    return assignments.filter(({ title, course }) =>
        title.toLowerCase().includes(query) || course.toLowerCase().includes(query)
    );
};