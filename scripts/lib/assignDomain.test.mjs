import { describe, it, expect } from "vitest";
import { assignDomain } from "./assignDomain.mjs";

describe("assignDomain", () => {
  it("tags IAM/encryption content as secure", () => {
    expect(assignDomain("Use IAM policies and KMS encryption for the S3 bucket")).toBe("secure");
  });
  it("tags Auto Scaling/Multi-AZ content as resilient", () => {
    expect(assignDomain("Configure an Auto Scaling group across Multi-AZ for failover")).toBe("resilient");
  });
  it("tags caching/latency content as high-performing", () => {
    expect(assignDomain("Add ElastiCache to reduce latency for read replica queries")).toBe("high-performing");
  });
  it("tags Reserved Instance content as cost-optimized", () => {
    expect(assignDomain("Purchase a Reserved Instance to reduce cost with a Savings Plan")).toBe("cost-optimized");
  });
  it("defaults to resilient when no keywords match", () => {
    expect(assignDomain("Completely unrelated generic text")).toBe("resilient");
  });
});
