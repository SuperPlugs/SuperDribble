import { describe, expect, it } from "vitest";
import { PRESET_IMPORT_ERROR, parseEQPresetFile } from "./eq-preset-import";

describe("parseEQPresetFile", () => {
  it("reports an error for malformed JSON", () => {
    const result = parseEQPresetFile("{ not valid json");

    expect(result).toEqual({ error: PRESET_IMPORT_ERROR });
  });

  it("reports an error for JSON with the wrong shape", () => {
    const wrongShapes = [
      "null",
      "[]",
      '"just a string"',
      "{}",
      '{ "name": "No bands" }',
      '{ "name": "Short", "values": [1, 2, 3] }',
      '{ "name": "Long", "values": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }',
      '{ "name": "Short bands", "bands": [0, 0, 0, 0, 0, 0, 0, 0, 0] }',
      '{ "values": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }',
      '{ "name": "", "values": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] }',
      '{ "name": "Text", "values": ["a", 0, 0, 0, 0, 0, 0, 0, 0, 0] }',
    ];

    for (const source of wrongShapes) {
      expect(parseEQPresetFile(source), source).toEqual({ error: PRESET_IMPORT_ERROR });
    }
  });

  it("accepts a valid preset with a values array", () => {
    const result = parseEQPresetFile(
      JSON.stringify({
        name: "Custom",
        values: [1, 2, 3, 4, 5, -1, -2, -3, -4, -5],
      }),
    );

    expect(result).toEqual({
      preset: {
        name: "Custom",
        values: [1, 2, 3, 4, 5, -1, -2, -3, -4, -5],
      },
    });
  });

  it("accepts a bands array with at least 10 entries and keeps the first 10", () => {
    const result = parseEQPresetFile(
      JSON.stringify({
        name: "From bands",
        bands: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
      }),
    );

    expect(result).toEqual({
      preset: { name: "From bands", values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    });
  });
});
