import { createAuth } from "@/lib/auth/auth-from-client";
import { prisma } from "@/lib/db/prisma-from-client";

async function main() {
  const email = process.env.OWNER_EMAIL;
  const pass = process.env.OWNER_PASSWORD;

  if (!email || !pass) {
    throw new Error("Missing OWNER_EMAIL or OWNER_PASSWORD.");
  }

  const userCount = await prisma.user.count();
  if (userCount > 0) {
    throw new Error("An owner already exists.");
  }

  const auth = createAuth(true);

  await auth.api.signUpEmail({
    body: {
      name: "Tom",
      email: email,
      password: pass,
    },
  });

  console.log("Owner created.");
}

main()
  .catch((err) => {
    console.error("[CREATE OWNER]", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
