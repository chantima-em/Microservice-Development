export type Resource = {
  id: string;
  code: string;
  name: string;
  isActive: boolean;
};

function isResource(value: unknown): value is Resource {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.trim().length > 0 &&
    typeof record.code === "string" &&
    record.code.trim().length > 0 &&
    typeof record.name === "string" &&
    record.name.trim().length > 0 &&
    typeof record.isActive === "boolean"
  );
}

/**
 * Runtime validator for Week 6 resource list payloads.
 * Ensures every item matches `Resource` and has a unique non-empty `id`.
 */
export function isResourceList(value: unknown): value is Resource[] {
  if (!Array.isArray(value)) {
    return false;
  }

  const seenIds = new Set<string>();
  for (const item of value) {
    if (!isResource(item)) {
      return false;
    }
    if (seenIds.has(item.id)) {
      return false;
    }
    seenIds.add(item.id);
  }

  return true;
}
