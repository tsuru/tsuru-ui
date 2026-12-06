import time from "./time";

test("humanSince takes milliseconds", () => {
  expect(time.humanSince(-5000)).toBe("<invalid>");
  expect(time.humanSince(-500)).toBe("0s");
  expect(time.humanSince(50)).toBe("0s");
  expect(time.humanSince(5000)).toBe("5s");
  expect(time.humanSince(90 * 1000)).toBe("90s");
  expect(time.humanSince(3 * 60 * 1000 + 7000)).toBe("3m7s");
  expect(time.humanSince(30 * 60 * 1000)).toBe("30m");
  expect(time.humanSince(26 * 60 * 60 * 1000)).toBe("26h");
});
