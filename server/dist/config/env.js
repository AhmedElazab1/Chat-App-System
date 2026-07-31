import z from "zod";
const envSchema = z.object({
    NODE_ENV: z.string(),
    PORT: z.coerce.number().default(4000),
    CLIENT_URL: z.string().url().default("http://localhost:5173"),
    DATABASE_URL: z.string().url(),
});
const env = envSchema.safeParse(process.env);
if (!env.success) {
    throw new Error("Invalid environment variables");
}
export default env.data;
//# sourceMappingURL=env.js.map