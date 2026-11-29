import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";

async function main() {
  const account = await prisma.account.findFirst({
    where: {
      providerId: "credential",
    },
  });

  if (!account?.password) {
    throw new Error("Missing password hash.");
  }

  const context = await auth.$context;

  const valid = await context.password.verify({
    hash: account.password,
    password: "1234",
  });

  console.log("Password valid:", valid);
  console.log("Hash length:", account.password.length);
}

main().finally(() => prisma.$disconnect());
