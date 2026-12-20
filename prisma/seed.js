import prisma from "../src/utils/prismaClient.js";
import bcrypt from "bcrypt";

const courses = [
    {
        name: "Algorithm and Programming",
        assignments: [
            { title: "Laporan Praktikum Pointer", deadline: "2026-12-15", hours: 3 },
            { title: "Quiz Recursion", deadline: "2026-12-18", hours: 1 },
            { title: "Project Sorting Algorithm", deadline: "2026-12-28", hours: 6 },
            { title: "Latihan Soal String", deadline: "2026-12-20", hours: 2 },
            { title: "Laporan Praktikum Struct", deadline: "2027-01-05", hours: 3 },
        ],
    },
    {
        name: "Program Design Methods",
        assignments: [
            { title: "Flowchart Sistem Kasir", deadline: "2026-12-14", hours: 2 },
            { title: "Pseudocode Login", deadline: "2026-12-17", hours: 1 },
            { title: "Diagram Use Case", deadline: "2026-12-22", hours: 3 },
            { title: "Studi Kasus Perpustakaan", deadline: "2027-01-08", hours: 5 },
        ],
    },
    {
        name: "Character Building: Pancasila",
        assignments: [
            { title: "Essay Nilai Pancasila", deadline: "2026-12-16", hours: 3 },
            { title: "Proposal Artikel Ilmiah", deadline: "2026-12-23", hours: 4 },
            { title: "Refleksi GSLC", deadline: "2026-12-19", hours: 1 },
            { title: "Presentasi Kelompok", deadline: "2027-01-06", hours: 2 },
        ],
    },
    {
        name: "Calculus",
        assignments: [
            { title: "Latihan Limit", deadline: "2026-12-13", hours: 2 },
            { title: "Quiz Turunan", deadline: "2026-12-21", hours: 1 },
            { title: "Tugas Integral", deadline: "2026-12-29", hours: 4 },
            { title: "Review UAS", deadline: "2027-01-10", hours: 3 },
        ],
    },
    {
        name: "Indonesian Language",
        assignments: [
            { title: "Ringkasan Bacaan", deadline: "2026-12-15", hours: 1 },
            { title: "Esai Argumentatif", deadline: "2026-12-24", hours: 3 },
            { title: "Laporan Observasi", deadline: "2027-01-07", hours: 4 },
            { title: "Revisi Paragraf", deadline: "2026-12-18", hours: 1 },
        ],
    },
];

const main = async () => {
    // kosongkan dulu tabelnya, supaya seed bisa dijalankan berkali-kali
    await prisma.assignment.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();

    const password = await bcrypt.hash("password123", 10);
    const edward = await prisma.user.create({
        data: { name: "Edward", email: "edward@example.com", password },
    });
    const jojo = await prisma.user.create({
        data: { name: "Jojo", email: "jojo@example.com", password },
    });
    const owners = [edward, jojo];

    for (const course of courses) {
        await prisma.course.create({
            data: {
                name: course.name,
                assignments: {
                    create: course.assignments.map((a, i) => ({
                        title: a.title,
                        deadline: new Date(a.deadline),
                        hours: a.hours,
                        user: { connect: { id: owners[i % 2].id } },
                    })),
                },
            },
        });
    }

    const totalCourses = await prisma.course.count();
    const totalAssignments = await prisma.assignment.count();
    console.log(`Seed selesai: ${totalCourses} course, ${totalAssignments} assignment`);
};

main()
    .catch((error) => {
        console.error("Seed gagal:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });