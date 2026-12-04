import { DocumentTable } from "@/components/documents/document-table";
import { DocumentUpload } from "@/components/documents/document-upload";
import { Skeleton } from "@/components/ui/skeleton";
import { requireSession } from "@/lib/auth/session";
import { getDocuments } from "@/lib/db/storage";
import { connection } from "next/server";
import { Suspense } from "react";

export default function Page() {
  return (
    <div className="min-h-0 w-full flex-1 overflow-y-auto">
    <div className="mx-auto w-full max-w-5xl space-y-8 p-4 md:p-10">
      <div className="space-y-2">
        <p className="eyebrow">Znalostní báze</p>
        <h1 className="text-[32px] leading-[1.4]">Dokumenty</h1>
        <p className="text-muted-foreground">Správa znalostní báze asistenta.</p>
      </div>
      <DocumentUpload />

      <Suspense fallback={<Skeleton className="h-48 w-full" />}>
        <DocumentList />
      </Suspense>
    </div>
    </div>
  );
}

async function DocumentList() {
  await connection();
  const session = await requireSession();
  const documents = await getDocuments(session.user.id);
  return <DocumentTable documents={documents} />;
}
