/// <reference types="bun" />
import { describe, expect, test } from "bun:test";
import { isResourceList } from "./resource";

describe("isResourceList", () => {
  test("accepts an empty array", () => {
    expect(isResourceList([])).toBe(true);
  });

  test("accepts a valid array of Resource objects", () => {
    expect(
      isResourceList([
        {
          id: "res-01",
          code: "ADP-USB-C",
          name: "USB-C Adapter",
          isActive: true,
        },
        {
          id: "res-02",
          code: "CHG-LEG-01",
          name: "Legacy Charger",
          isActive: false,
        },
      ]),
    ).toBe(true);
  });

  test("rejects non-array payloads", () => {
    expect(isResourceList(null)).toBe(false);
    expect(isResourceList({})).toBe(false);
    expect(isResourceList("not-an-array")).toBe(false);
  });

  test("rejects items with non-boolean isActive or invalid fields", () => {
    expect(
      isResourceList([
        { id: "A", code: "P01", name: "Item", isActive: "yes" },
      ]),
    ).toBe(false);

    expect(
      isResourceList([
        { id: "", code: "P01", name: "Item", isActive: true },
      ]),
    ).toBe(false);

    expect(
      isResourceList([
        { id: "A", code: 123, name: "Item", isActive: true },
      ]),
    ).toBe(false);

    expect(isResourceList([null])).toBe(false);
  });

  test("rejects items with duplicate id values", () => {
    expect(
      isResourceList([
        { id: "res-01", code: "A01", name: "Item 1", isActive: true },
        { id: "res-01", code: "A02", name: "Item 2", isActive: false },
      ]),
    ).toBe(false);
  });
});
