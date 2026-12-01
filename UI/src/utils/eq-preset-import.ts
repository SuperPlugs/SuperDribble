import type { EQPreset } from "@/constants/eq_presets";

export const EQ_BAND_COUNT = 10;

export const PRESET_IMPORT_ERROR =
  "Could not read preset file. Expected { name, values: [10 numbers] }.";

export type EQPresetImportResult = { preset: EQPreset } | { error: string };

const failure: EQPresetImportResult = { error: PRESET_IMPORT_ERROR };

export function parseEQPresetFile(source: string): EQPresetImportResult {
  let data: unknown;
  try {
    data = JSON.parse(source);
  } catch {
    return failure;
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return failure;
  }

  const { name, values, bands } = data as Record<string, unknown>;
  if (typeof name !== "string" || name.trim() === "") return failure;

  let gains: unknown[];
  if (Array.isArray(values)) {
    if (values.length !== EQ_BAND_COUNT) return failure;
    gains = values;
  } else if (Array.isArray(bands)) {
    if (bands.length < EQ_BAND_COUNT) return failure;
    gains = bands.slice(0, EQ_BAND_COUNT);
  } else {
    return failure;
  }

  if (!gains.every((v) => typeof v === "number" && Number.isFinite(v))) {
    return failure;
  }

  return { preset: { name, values: gains as number[] } };
}

export async function readEQPresetFile(
  file: Pick<Blob, "text">,
): Promise<EQPresetImportResult> {
  let source: string;
  try {
    source = await file.text();
  } catch {
    return failure;
  }
  return parseEQPresetFile(source);
}
