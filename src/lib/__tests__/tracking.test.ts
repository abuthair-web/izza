import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  generateTrackingId,
  getDefaultTrackingLocation,
  getTrackingStageIndex,
} from "../tracking.ts";

describe("order tracking helpers", () => {
  it("generates a readable IZTRK tracking ID from order number", () => {
    assert.equal(generateTrackingId("IZZA-01001"), "IZTRK-01001");
    assert.equal(generateTrackingId("izza-2026-42"), "IZTRK-202642");
  });

  it("maps fulfillment statuses to 5-step stage index", () => {
    assert.equal(getTrackingStageIndex("NEW"), 0);
    assert.equal(getTrackingStageIndex("PACKED"), 2);
    assert.equal(getTrackingStageIndex("SHIPPED"), 3);
    assert.equal(getTrackingStageIndex("DELIVERED"), 4);
  });

  it("returns sensible status descriptions", () => {
    assert.match(getDefaultTrackingLocation("SHIPPED"), /Salem Studio/i);
    assert.match(getDefaultTrackingLocation("DELIVERED"), /delivered/i);
  });
});
