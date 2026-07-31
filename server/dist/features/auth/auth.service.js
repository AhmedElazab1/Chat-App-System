import { prisma } from "../../config/prisma.js";
export const findOrCreateUser = async (username) => {
    return prisma.user.upsert({
        where: {
            username,
        },
        update: {},
        create: {
            username,
        },
    });
};
//# sourceMappingURL=auth.service.js.map