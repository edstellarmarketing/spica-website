"use client";
// Translates a piece of text written outside a component (in page data):
// <T>Some text</T> shows it in the visitor's language.
import { useT } from "./client";

export function T({ children }: { children: string }) {
  const tr = useT();
  return <>{tr(children)}</>;
}
