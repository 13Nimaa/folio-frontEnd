"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AddBookForm } from "@/components/features/books/AddBookForm";

function AddBookContent() {
  const searchParams = useSearchParams();
  const editMode = searchParams.get("edit") === "true";
  const bookId = searchParams.get("id") ?? undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-ink">
          {editMode ? "Edit book" : "Add a book"}
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          {editMode
            ? "Update the details below to edit this title."
            : "Fill in the details below to publish a new title to the store."}
        </p>
      </div>
      <AddBookForm editMode={editMode} bookId={bookId} />
    </div>
  );
}

export default function AddBookPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-8">
            <h1 className="font-serif text-3xl font-bold text-ink">
              Add a book
            </h1>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-sm text-ink-secondary">Loading...</div>
          </div>
        </div>
      }
    >
      <AddBookContent />
    </Suspense>
  );
}
