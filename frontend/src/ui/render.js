export const renderList = (assignments, emptyText = "Belum ada tugas.") => {
    const list = document.querySelector("#assignment-list");
    list.textContent = "";

    if (assignments.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = emptyText;
        list.appendChild(empty);
        return;
    }

    assignments.forEach(({ id, title, course, deadline, hours }) => {
        const item = document.createElement("li");

        const info = document.createElement("span");
        info.textContent = `${title} (${course}) | Deadline: ${deadline} | ${hours} jam`;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.dataset.action = "edit";
        editBtn.dataset.id = id;

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Hapus";
        deleteBtn.dataset.action = "delete";
        deleteBtn.dataset.id = id;

        item.append(info, editBtn, deleteBtn);
        list.appendChild(item);
    });
};

export const renderCourseOptions = (courses) => {      // ← mulai fungsi baru
    const select = document.querySelector("#course");
    select.textContent = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "-- pilih --";
    select.appendChild(placeholder);

    courses.forEach(({ id, name }) => {
        const option = document.createElement("option");
        option.value = id;
        option.textContent = name;
        select.appendChild(option);
    });
};                     