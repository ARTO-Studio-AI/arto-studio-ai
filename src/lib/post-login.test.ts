import { describe, expect, it } from "vitest";
import { defaultAfterLogin } from "./post-login";

describe("defaultAfterLogin (D28)", () => {
  it("lleva a /inicio en el idioma de la persona", () => {
    expect(defaultAfterLogin("es")).toBe("/es/inicio");
    expect(defaultAfterLogin("en")).toBe("/en/inicio");
  });

  it.each([null, undefined, "", "xx", "../evil", "//evil.com", 1])(
    "con idioma %j no inventa prefijo y deja que el proxy elija",
    (locale) => {
      expect(defaultAfterLogin(locale)).toBe("/inicio");
    },
  );
});
