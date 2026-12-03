import { describe, expect, it } from "vitest";
import { deviceOf, normalisePath } from "./service.js";

describe("normalisePath", () => {
  it("replaces ids and drops the query string", () => {
    expect(normalisePath("/org-admin/learners/3f2c1a9e-1b2c-4d5e-8f90-123456789abc/report?tab=2")).toBe("/org-admin/learners/:id/report");
    expect(normalisePath("/certificates/SPC7K2M9Q")).toBe("/certificates/:id");
    expect(normalisePath("/practice-tests/12/sets/3")).toBe("/practice-tests/:id/sets/:id");
  });
  it("keeps plain screens and refuses odd input", () => {
    expect(normalisePath("/dashboard")).toBe("/dashboard");
    expect(normalisePath("https://evil.example/x")).toBeNull();
    expect(normalisePath("")).toBeNull();
    expect(normalisePath("/a/<script>")).toBe("/a/script");
  });
});

describe("deviceOf", () => {
  it("accepts only known device classes", () => {
    expect(deviceOf("phone")).toBe("phone");
    expect(deviceOf("iPhone 15")).toBeNull();
  });
});
