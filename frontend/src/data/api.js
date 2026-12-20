const BASE_URL = "http://localhost:3000/api";

// Pembungkus fetch: kirim request, baca JSON, lempar Error kalau gagal
export const request = async (path, options = {}) => {
    const { body, ...rest } = options;
    let response;

    try {
        response = await fetch(`${BASE_URL}${path}`, {
            ...rest,
            headers: body ? { "Content-Type": "application/json" } : undefined,
            body: body ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new Error("Tidak bisa terhubung ke server. Pastikan backend sudah berjalan.");
    }

    // 204 No Content (hasil DELETE) tidak punya body
    if (response.status === 204) {
        return null;
    }

    const result = await response.json();

    if (!response.ok) {
        // Kalau ada daftar error dari Zod, tampilkan semuanya
        const detail = result.errors?.map((e) => e.message).join(", ");
        throw new Error(detail || result.message || "Terjadi kesalahan.");
    }

    return result.data;
};