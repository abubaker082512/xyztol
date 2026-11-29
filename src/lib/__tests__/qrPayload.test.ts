import { describe, expect, it } from "vitest";
import { buildQrPayload } from "@/lib/engines/qrEngine";
import { parsePageRanges } from "@/lib/engines/utils";

describe("buildQrPayload", () => {
  it("normalizes URL without protocol to https://", () => {
    expect(buildQrPayload("url", { url: "freetechtools.online" })).toBe(
      "https://freetechtools.online"
    );
  });

  it("builds valid WiFi QR string with escaped special chars", () => {
    const res = buildQrPayload("wifi", {
      wifiSsid: "My;Home",
      wifiPassword: "secret:pass",
      wifiEncryption: "WPA",
    });
    expect(res).toBe("WIFI:T:WPA;S:My\\;Home;P:secret\\:pass;H:false;;");
  });

  it("builds vCard 3.0 payload", () => {
    const res = buildQrPayload("vcard", {
      vcardName: "Jane Doe",
      vcardPhone: "+15551234",
      vcardEmail: "jane@example.com",
    });
    expect(res).toContain("BEGIN:VCARD");
    expect(res).toContain("FN:Jane Doe");
    expect(res).toContain("END:VCARD");
  });
});

describe("parsePageRanges", () => {
  it("parses mixed ranges and single pages uniquely and sorted", () => {
    expect(parsePageRanges("5, 1-3, 2, 8-10, 99", 10)).toEqual([1, 2, 3, 5, 8, 9, 10]);
  });
});
