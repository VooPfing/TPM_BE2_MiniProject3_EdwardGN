import fs from "fs/promises";
import path from "path";

// Hapus file di folder uploads. Kalau file-nya sudah tidak ada, abaikan saja.
export const deleteUploadedFile = async (filename) => {
    if (!filename) return;
    try {
        await fs.unlink(path.join("uploads", filename));
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Failed to delete file:", error.message);
        }
    }
};