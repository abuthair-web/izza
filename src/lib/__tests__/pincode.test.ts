import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkPincodeServiceability } from "../pincode.ts";

describe("PIN code serviceability helper", () => {
  const settings = {
    flat_shipping_paise: 0,
    free_shipping_threshold_paise: 0,
  };

  it("returns invalid field status for malformed or short PIN codes", () => {
    const shortRes = checkPincodeServiceability("6360", settings);
    assert.equal(shortRes.status, "invalid");
    assert.equal(shortRes.serviceable, false);

    const zeroStart = checkPincodeServiceability("012345", settings);
    assert.equal(zeroStart.status, "invalid");
    assert.equal(zeroStart.serviceable, false);
  });

  it("returns unavailable inline status for non-serviceable PIN ranges", () => {
    const repeated = checkPincodeServiceability("999999", settings);
    assert.equal(repeated.status, "unavailable");
    assert.equal(repeated.serviceable, false);
  });

  it("returns available inline success for Salem, Tamil Nadu, and Pan-India PINs", () => {
    const salem = checkPincodeServiceability("636005", settings);
    assert.equal(salem.status, "available");
    assert.equal(salem.serviceable, true);
    assert.match(salem.message, /Salem express/i);

    const chennai = checkPincodeServiceability("600001", settings);
    assert.equal(chennai.status, "available");
    assert.equal(chennai.serviceable, true);
    assert.match(chennai.message, /Tamil Nadu/i);

    const delhi = checkPincodeServiceability("110001", settings);
    assert.equal(delhi.status, "available");
    assert.equal(delhi.serviceable, true);
  });
});
