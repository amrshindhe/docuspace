import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function timeAgo(date: Date | string): string {
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return formatDate(date);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseGoogleDocUrl(url: string): {
  id: string;
  type: "doc" | "sheet" | "slides";
} | null {
  try {
    const docMatch = url.match(
      /docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/
    );
    if (docMatch) return { id: docMatch[1], type: "doc" };

    const sheetMatch = url.match(
      /docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/
    );
    if (sheetMatch) return { id: sheetMatch[1], type: "sheet" };

    const slidesMatch = url.match(
      /docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/
    );
    if (slidesMatch) return { id: slidesMatch[1], type: "slides" };

    return null;
  } catch {
    return null;
  }
}

export function getEmbedUrl(
  docId: string,
  type: "doc" | "sheet" | "slides"
): string {
  switch (type) {
    case "doc":
      return `https://docs.google.com/document/d/${docId}/edit?usp=sharing&embedded=true`;
    case "sheet":
      return `https://docs.google.com/spreadsheets/d/${docId}/edit?usp=sharing&embedded=true`;
    case "slides":
      return `https://docs.google.com/presentation/d/${docId}/embed?start=false&loop=false&delayms=3000`;
    default:
      return "";
  }
}

export function getViewUrl(
  docId: string,
  type: "doc" | "sheet" | "slides"
): string {
  switch (type) {
    case "doc":
      return `https://docs.google.com/document/d/${docId}/edit`;
    case "sheet":
      return `https://docs.google.com/spreadsheets/d/${docId}/edit`;
    case "slides":
      return `https://docs.google.com/presentation/d/${docId}/edit`;
    default:
      return "";
  }
}

export function docTypeLabel(type: string): string {
  switch (type) {
    case "doc":
      return "Google Doc";
    case "sheet":
      return "Google Sheet";
    case "slides":
      return "Google Slides";
    default:
      return "Document";
  }
}

export function docTypeIcon(type: string): string {
  switch (type) {
    case "doc":
      return "📄";
    case "sheet":
      return "📊";
    case "slides":
      return "📽️";
    default:
      return "📄";
  }
}
