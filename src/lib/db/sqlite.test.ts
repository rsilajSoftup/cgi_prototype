import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { getClaimByReference, insertClaim } from "@/lib/db/sqlite";

describe("local SQLite claims", () => {
  it("stores and reads a submitted claim", () => {
    const filePath = path.join(
      os.tmpdir(),
      `health-claim-test-${Date.now()}-${Math.random().toString(16).slice(2)}.sqlite`,
    );

    try {
      const saved = insertClaim(
        {
          reference: "HC-2026-12345",
          submittedOn: "4 December 2026",
          payload: { policyNumber: "HC-FI-12345", firstName: "Alex" },
        },
        filePath,
      );

      expect(saved.reference).toBe("HC-2026-12345");
      expect(saved.id).toBeGreaterThan(0);

      const loaded = getClaimByReference("HC-2026-12345", filePath);
      expect(loaded?.submittedOn).toBe("4 December 2026");
      expect(JSON.parse(loaded?.payload ?? "{}")).toMatchObject({
        policyNumber: "HC-FI-12345",
        firstName: "Alex",
      });
    } finally {
      fs.rmSync(filePath, { force: true });
      fs.rmSync(`${filePath}-wal`, { force: true });
      fs.rmSync(`${filePath}-shm`, { force: true });
    }
  });
});
