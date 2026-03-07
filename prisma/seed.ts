import { PrismaClient, UserRole, UserStatus, Gender } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

const prisma = new PrismaClient();

// Configuration
const TOTAL_RECORDS = 100000;
const BATCH_SIZE = 10000;

/**
 * GENERATORS: Providing realistic, varied data distribution.
 */

const generateInstitutes = (count: number, startIdx: number) => {
    const names = ['Institute of Tech', 'Academic Center', 'Science Uni', 'Arts College', 'Eng School'];
    return Array.from({ length: count }).map((_, idx) => ({
        id: randomUUID(),
        name: `${names[idx % names.length]} - Division ${startIdx + idx + 1}`,
        email: `inst_${startIdx + idx + 1}_${randomUUID().slice(0, 4)}@edu.com`,
        location: `City-${Math.floor(Math.random() * 1000)}`,
        contactNumber: `+1-555-${(startIdx + idx).toString().padStart(6, '0')}`,
    }));
};

const generateCourses = (count: number, startIdx: number) => {
    const subjects = ['CS', 'ENG', 'PHY', 'MATH', 'BIO'];
    return Array.from({ length: count }).map((_, idx) => ({
        id: randomUUID(),
        name: `${subjects[idx % subjects.length]} Masterclass ${idx % 100 + 1}`,
        code: `${subjects[idx % subjects.length]}-${startIdx + idx + 50000}-${randomUUID().slice(0, 4)}`,
        credits: Math.floor(Math.random() * 3) + 2,
        year: 2020 + (idx % 6), // 2020 to 2025
    }));
};

const generateStudentAndUsers = async (count: number, startIdx: number, instituteIds: string[], hashedPassword: string) => {
    const userBatch = Array.from({ length: count }).map((_, idx) => ({
        id: randomUUID(),
        name: `Student Name ${startIdx + idx + 1}`,
        email: `student.${startIdx + idx + 1}.${randomUUID().slice(0, 4)}@edu.com`,
        password: hashedPassword,
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
    }));

    const studentBatch = userBatch.map((user, idx) => ({
        id: randomUUID(),
        userId: user.id,
        email: user.email,
        name: user.name as string,
        instituteId: instituteIds[idx % instituteIds.length],
    }));

    return { userBatch, studentBatch };
};

/**
 * STRATEGY: Create "Hot" courses.
 * Some courses will get hundreds of results, while others get zero or one.
 * This makes "Top Courses" distinguishable in the UI.
 */
const generateResults = (count: number, studentIds: string[], courseIds: string[]) => {
    // Pick 10 courses for each year to be "Hot"
    const hotCoursePool = courseIds.slice(0, 60); // First 60 courses (spread across years)

    return Array.from({ length: count }).map((_, idx) => {
        // First 30k results go to hot courses to ensure clear leaders
        const isHotResult = idx < 30000;
        const targetCourseId = isHotResult
            ? hotCoursePool[idx % hotCoursePool.length]
            : courseIds[idx % courseIds.length];

        return {
            id: randomUUID(),
            studentId: studentIds[idx],
            courseId: targetCourseId,
            marks: Math.floor(Math.random() * 41) + 60,
            grade: ['A+', 'A', 'B', 'C'][Math.floor(Math.random() * 4)],
            year: 2024,
        };
    });
};

async function main() {
    console.log('🚀 Starting Unbalanced Large-Scale Seeding...');

    console.log('🧹 Clearing old data...');
    await prisma.result.deleteMany();
    await prisma.student.deleteMany();
    await prisma.user.deleteMany({ where: { role: UserRole.STUDENT } });
    await prisma.course.deleteMany();
    await prisma.institute.deleteMany();
    console.log('✨ Clean slate.');

    const hashedPassword = await bcrypt.hash('password123', 12);

    // 1. Institutes
    const allInstituteIds: string[] = [];
    for (let i = 0; i < TOTAL_RECORDS; i += BATCH_SIZE) {
        const batch = generateInstitutes(BATCH_SIZE, i);
        allInstituteIds.push(...batch.map(inst => inst.id));
        await prisma.institute.createMany({ data: batch });
        console.log(`✅ Institutes: ${i + BATCH_SIZE}/${TOTAL_RECORDS}`);
    }

    // 2. Courses
    const allCourseIds: string[] = [];
    for (let i = 0; i < TOTAL_RECORDS; i += BATCH_SIZE) {
        const batch = generateCourses(BATCH_SIZE, i);
        allCourseIds.push(...batch.map(c => c.id));
        await prisma.course.createMany({ data: batch });
        console.log(`✅ Courses: ${i + BATCH_SIZE}/${TOTAL_RECORDS}`);
    }

    // 3. Students
    const allStudentIds: string[] = [];
    for (let i = 0; i < TOTAL_RECORDS; i += BATCH_SIZE) {
        const { userBatch, studentBatch } = await generateStudentAndUsers(BATCH_SIZE, i, allInstituteIds.slice(i, i + BATCH_SIZE), hashedPassword);
        allStudentIds.push(...studentBatch.map(s => s.id));
        await prisma.user.createMany({ data: userBatch });
        await prisma.student.createMany({ data: studentBatch });
        console.log(`✅ Students: ${i + BATCH_SIZE}/${TOTAL_RECORDS}`);
    }

    // 4. Results
    for (let i = 0; i < TOTAL_RECORDS; i += BATCH_SIZE) {
        const batch = generateResults(BATCH_SIZE, allStudentIds.slice(i, i + BATCH_SIZE), allCourseIds);
        await prisma.result.createMany({ data: batch });
        console.log(`✅ Results: ${i + BATCH_SIZE}/${TOTAL_RECORDS}`);
    }

    console.log('🏁 Success! Seeding with varied data distribution complete.');
}

main()
    .catch((e) => {
        console.error('❌ Failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
