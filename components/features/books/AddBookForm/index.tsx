"use client";

import { useState, useRef, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useGenres } from "@/hooks/useGenres";
import { useBook, useUpdateBook } from "@/hooks/useBooks";
import { createBook } from "@/lib/api/books";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { CreateBookDto, Book } from "@/types/book";
import type { AxiosError } from "axios";

const INITIAL: CreateBookDto = {
  title: "",
  description: "",
  price: null,
  publishedDate: "",

  language: "",

  CoverImage: "",
  genreId: 0,
  Author: "",
  StockQuantity: 0,
};

interface AddBookFormProps {
  bookId?: string;
  editMode?: boolean;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getInitialFromBook(book: Book, genres: { id: number; name: string }[]): CreateBookDto {
  const matchedGenre = genres.find(
    (g) => g.name.toLowerCase() === book.genre.toLowerCase()
  );
  const rawDate = "publishedDate" in book ? (book as { publishedDate?: string }).publishedDate : book.publishedAt;
  const publishedDate = typeof rawDate === "string" ? rawDate.split("T")[0] : "";
  return {
    title: book.title,
    description: book.description,
    price: book.price,
    publishedDate,
    language: book.language || "",
    CoverImage: book.coverImage || "",
    genreId: matchedGenre?.id ?? 0,
    Author: book.author,
    StockQuantity: book.StockQuantity,
  };
}

function AddBookFormInner({
  editMode,
  bookId,
  existingBook,
}: {
  editMode: boolean;
  bookId?: string;
  existingBook?: Book;
}) {
  const router = useRouter();
  const { data: genres, isLoading: genresLoading } = useGenres();
  const updateBookMutation = useUpdateBook();

  const [form, setForm] = useState<CreateBookDto>(() => {
    if (editMode && existingBook && genres) {
      return getInitialFromBook(existingBook, genres);
    }
    return INITIAL;
  });
  const [coverPreview, setCoverPreview] = useState<string>(
    editMode && existingBook?.coverImage ? existingBook.coverImage : ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function set<K extends keyof CreateBookDto>(key: K, value: CreateBookDto[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setCoverPreview(dataUrl);
    set("CoverImage", dataUrl);
  }

  function removeCover() {
    setCoverPreview("");
    set("CoverImage", "");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.genreId) {
      setError("Please select a genre.");
      return;
    }
    if (!form.Author) {
      setError("Please enter an author ID.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      if (editMode && bookId) {
        await updateBookMutation.mutateAsync({
          id: Number(bookId),
          dto: {
            ...form,
            language: form.language || undefined,
            CoverImage: form.CoverImage || undefined,
          },
        });
        router.push(`/books/${bookId}`);
      } else {
        const book = await createBook({
          ...form,
          language: form.language || undefined,
          CoverImage: form.CoverImage || undefined,
        });
        router.push(`/books/${book.id}`);
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ detail?: string; title?: string }>;
      setError(
        axiosErr.response?.data?.detail ??
          axiosErr.response?.data?.title ??
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const selectClass =
    "w-full h-10 px-3 text-sm text-ink bg-surface-muted border border-border rounded-md " +
    "focus:outline-none focus:border-accent focus:bg-surface-elevated transition-colors duration-150";

  const textareaClass =
    "w-full px-3 py-2.5 text-sm text-ink bg-surface-muted border border-border rounded-md resize-y min-h-[120px] " +
    "placeholder:text-ink-tertiary focus:outline-none focus:border-accent focus:bg-surface-elevated transition-colors duration-150";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {error && (
        <div
          role="alert"
          className="px-3 py-2.5 text-sm text-error bg-error-subtle border border-error/20 rounded-md"
        >
          {error}
        </div>
      )}

      {/* Basic info */}
      <fieldset className="flex flex-col gap-4">
        <Input
          label="Title"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="The Great Gatsby"
          required
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ink">Description</label>
          <textarea
            className={textareaClass}
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="A short synopsis of the book…"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Genre */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">
              Genre{" "}
              <span aria-hidden className="text-error">
                *
              </span>
            </label>
            <select
              className={selectClass}
              value={form.genreId || ""}
              onChange={(e) => set("genreId", Number(e.target.value))}
              disabled={genresLoading}
              required
            >
              <option value="">
                {genresLoading ? "Loading genres…" : "Select a genre"}
              </option>
              {genres?.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {/* Author — free-text ID until an authors endpoint exists */}
          <Input
            label="Author Name"
            type="text"
            min={1}
            step={1}
            value={form.Author || ""}
            onChange={(e) => set("Author", e.target.value)}
            placeholder="Enter Author Name"
            required
          />
        </div>
      </fieldset>

      {/* Pricing & stock */}
      <fieldset className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Price ($)"
            type="number"
            value={form.price ?? ""}
            onChange={(e) => set("price", Number(e.target.value))}
            required
          />
          <Input
            label="Stock Quantity"
            type="number"
            value={form.StockQuantity ?? ""}
            onChange={(e) => set("StockQuantity", Number(e.target.value))}
            required
          />
        
        </div>
      </fieldset>

      {/* Publication details */}
      <fieldset className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Published date"
            type="date"
            value={form.publishedDate}
            onChange={(e) => set("publishedDate", e.target.value)}
            required
          />
        
          <Input
            label="Language"
            value={form.language ?? ""}
            onChange={(e) => set("language", e.target.value)}
            placeholder="English"
          />
        
        </div>
      </fieldset>

      {/* Cover image */}
      <fieldset className="flex flex-col gap-3">
        <legend className="text-xs font-semibold text-ink-tertiary uppercase tracking-wider mb-1">
          Cover image
        </legend>

        {coverPreview ? (
          <div className="flex items-start gap-4">
            {/* Preview */}
            <div className="relative w-24 shrink-0 aspect-2/3 rounded-md overflow-hidden border border-border bg-surface-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverPreview}
                alt="Cover preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <p className="text-sm text-ink-secondary">Cover selected</p>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={removeCover}
              >
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-2 h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-accent hover:bg-accent-subtle/30 transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
              className="text-ink-tertiary"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
            <span className="text-sm text-ink-secondary">
              Click to upload{" "}
              <span className="text-ink-tertiary">(JPG, PNG, WebP)</span>
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleCoverChange}
            />
          </label>
        )}
      </fieldset>

      <Button
        type="submit"
        loading={loading || updateBookMutation.isPending}
        size="lg"
        className="w-full sm:w-auto self-end"
      >
        {editMode ? "Update book" : "Publish book"}
      </Button>
    </form>
  );
}

export function AddBookForm({ bookId, editMode = false }: AddBookFormProps) {
  const { data: existingBook, isLoading: bookLoading } = useBook(
    editMode && bookId ? Number(bookId) : 0
  );
  const { data: genres, isLoading: genresLoading } = useGenres();

  if (editMode && (bookLoading || genresLoading)) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-sm text-ink-secondary">Loading book details...</div>
      </div>
    );
  }

  if (editMode && !existingBook) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <p className="text-sm text-ink-secondary">Book not found.</p>
        <Button variant="secondary" onClick={() => window.history.back()}>
          Back to Books
        </Button>
      </div>
    );
  }

  return (
    <AddBookFormInner
      key={editMode && bookId ? `edit-${bookId}-${genres?.length ?? 0}` : "add"}
      editMode={editMode}
      bookId={bookId}
      existingBook={existingBook}
    />
  );
}
