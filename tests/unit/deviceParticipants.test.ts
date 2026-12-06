import deviceParticipants from "utils/deviceParticipants";

const eventId = "11111111-1111-1111-1111-111111111111";

describe("utils/deviceParticipants", () => {
  test("Reads the ids saved for the event", () => {
    const header = `outro=1; sorteco_p_${eventId}=a%2Cb; x=y`;

    expect(deviceParticipants.read(header, eventId)).toEqual(["a", "b"]);
  });

  test("Reads nothing when there is no cookie", () => {
    expect(deviceParticipants.read("", eventId)).toEqual([]);
    expect(deviceParticipants.read("sorteco_p_outro=a", eventId)).toEqual([]);
  });

  test("Adds the most recent first, without duplicates", () => {
    expect(deviceParticipants.add(["a", "b"], "c")).toEqual(["c", "a", "b"]);
    expect(deviceParticipants.add(["a", "b"], "b")).toEqual(["b", "a"]);
  });

  test("Serializes a long-lived cookie readable by the page", () => {
    const cookie = deviceParticipants.serialize(eventId, ["c", "a"]);

    expect(cookie).toContain(`sorteco_p_${eventId}=c%2Ca`);
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain(`Max-Age=${400 * 24 * 60 * 60}`);
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).not.toContain("HttpOnly");
  });

  test("Round trip", () => {
    const cookie = deviceParticipants.serialize(eventId, ["c", "a"]);
    const header = cookie.split(";")[0];

    expect(deviceParticipants.read(header, eventId)).toEqual(["c", "a"]);
  });
});
