"use client";

import { useState, useSyncExternalStore } from "react";

type Draft = Record<string, string>;
const updateEvent = "trade-art-invest:homework-update";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(updateEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(updateEvent, listener);
  };
}

function readDraft(storageKey: string) {
  try {
    return window.localStorage.getItem(storageKey) ?? "";
  } catch {
    return "";
  }
}

function parseDraft(saved: string): Draft {
  if (!saved) return {};
  try {
    const value: unknown = JSON.parse(saved);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([, field]) => typeof field === "string"));
  } catch {
    return {};
  }
}

export function useHomeworkDraft(storageKey: string) {
  const saved = useSyncExternalStore(subscribe, () => readDraft(storageKey), () => "");
  const [unsaved, setUnsaved] = useState<Draft | null>(null);
  const draft = unsaved ?? parseDraft(saved);

  function updateFields(fields: Draft) {
    const previous = unsaved ?? parseDraft(readDraft(storageKey));
    const next = { ...previous, ...fields };

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      setUnsaved(null);
      window.dispatchEvent(new Event(updateEvent));
    } catch {
      setUnsaved(next);
    }
  }

  const update = (key: string, value: string) => updateFields({ [key]: value });
  return { draft, update, updateFields, storageFailed: unsaved !== null };
}

export function downloadHomework(filename: string, report: string) {
  const url = URL.createObjectURL(new Blob(["\ufeff", report], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
