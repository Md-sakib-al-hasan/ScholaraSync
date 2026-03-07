import { UserRole, UserStatus } from "@prisma/client";
import prisma from "../../app/shared/prisma";
import bcrypt from "bcryptjs";
import config from "../../config";

export const seedSuperAdmin = async () => {
    try {
        console.log("Checking for Super Admin...");
        const isSuperAdminExists = await prisma.user.findFirst({
            where: {
                role: UserRole.SUPER_ADMIN,
            },
        });

        if (isSuperAdminExists) {
            console.log("Super Admin already exists!");
            return;
        }

        const hashedPassword = await bcrypt.hash(config.super_admin.password as string, 12);

        await prisma.user.create({
            data: {
                name: config.super_admin.name,
                email: config.super_admin.email as string,
                password: hashedPassword,
                role: UserRole.SUPER_ADMIN,
                status: UserStatus.ACTIVE,
                needPasswordChange: false,
            },
        });

        console.log("Super Admin seeded successfully!");
    } catch (error) {
        console.error("Error during seeding Super Admin:", error);
    }
};

const main = async () => {
    try {
        console.log("Starting standalone seed process...");
        await seedSuperAdmin();
        console.log("Seeding process completed!");
    } catch (error) {
        console.error("Error during seeding:", error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
};
if (require.main === module) {
    main();
}
