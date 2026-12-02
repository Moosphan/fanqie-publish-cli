import test from "node:test";
import assert from "node:assert/strict";
import { chapterDiff, scheduleCalendar } from "../src/chapter-tools.js";
const local = (number) => ({ number, title: "章" + number, body: "甲\n乙" });
const remote = (number, fields = {}) => ({
  ...local(number),
  id: String(number),
  status: "published",
  ...fields,
});

test("diff distinguishes unavailable text, edit, collision, ambiguous and one-sided chapters", () => {
  const rows = chapterDiff([1, 2, 3, 4, 5, 6].map(local), [
    remote(1, { body: "甲\r\n乙" }),
    remote(2, { body: "甲\n丙" }),
    remote(3, { body: undefined }),
    remote(4, { title: "异名" }),
    remote(5),
    remote(5, { id: "55" }),
    remote(7),
    remote(null, { id: "8", title: "无序号" }),
  ]);
  assert.deepEqual(
    rows.map((r) => r.result),
    [
      "same",
      "contentChanged",
      "bodyUnavailable",
      "titleConflict",
      "ambiguous",
      "localOnly",
      "remoteOnly",
      "remoteOnly",
    ],
  );
  assert.equal(rows[4].candidates.length, 2);
});

test("same title without a verifiable chapter number remains unresolved", () => {
  const rows = chapterDiff(
    [local(1)],
    [remote(null, { title: "章1", id: "9" })],
  );
  assert.deepEqual(
    rows.map((r) => r.result),
    ["numberUnverified"],
  );
  assert.equal(rows[0].candidates[0].id, "9");
});

test("Beijing calendar merges exact entries and exposes collisions, unknown times and gaps", () => {
  const r = scheduleCalendar(
    [
      remote(1, { scheduledAt: "2028-01-01 09:00", status: "scheduled" }),
      remote(3, { scheduledAt: "2028-01-01 09:00", status: "review" }),
      remote(4, { scheduledAt: null, status: "scheduled" }),
      remote(9, { status: "published", scheduledAt: null }),
    ],
    [
      { ...local(1), scheduledAt: "2028-01-01 09:00" },
      { ...local(2), scheduledAt: "2028-01-02 12:00" },
    ],
    { days: 3, now: Date.parse("2027-12-31T16:01:00Z") },
  );
  assert.deepEqual(
    r.days.map((d) => [d.date, d.entries.length, d.gap]),
    [
      ["2028-01-01", 2, false],
      ["2028-01-02", 1, false],
      ["2028-01-03", 0, true],
    ],
  );
  assert.equal(r.days[0].entries[0].source, "both");
  assert.deepEqual(r.days[0].conflicts, ["09:00"]);
  assert.equal(r.unknownTimes[0].id, "4");
  assert.throws(
    () => scheduleCalendar([], [], { from: "2028-02-30", days: 1 }),
    /日期/,
  );
});

test("schedule keeps distinct books' chapter identities apart within ambiguous timeslots", () => {
  const at = "2028-03-01 08:00";
  const r = scheduleCalendar(
    [
      remote(1, { scheduledAt: at, status: "scheduled" }),
      remote(1, { id: "91", scheduledAt: at, status: "scheduled" }),
    ],
    [{ ...local(1), scheduledAt: at }],
    { from: "2028-03-01", days: 1 },
  );
  assert.deepEqual(
    r.days[0].entries.map((e) => e.source),
    ["online", "online", "plan"],
  );
  assert.equal(r.days[0].conflicts.length, 1);
});
