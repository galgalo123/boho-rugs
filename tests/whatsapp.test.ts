import { expect, test } from "vitest";
import { localNumber, mpesaNumber, whatsappLink } from "../lib/whatsapp";

test("turns a local Kenyan number into an international one and keeps the message intact", () => {
  expect(whatsappLink("0712 345 678", "Hi & hello")).toBe("https://wa.me/254712345678?text=Hi%20%26%20hello");
});

test.each(["+254712345678", "254 712 345 678", "00254712345678", "712345678", "+254 (0)712-345-678"])("understands %s", (number) => {
  expect(whatsappLink(number, "Hi")).toBe("https://wa.me/254712345678?text=Hi");
});

test("understands numbers that start with 01", () => {
  expect(whatsappLink("0110 345 678", "Hi")).toBe("https://wa.me/254110345678?text=Hi");
});

test("lets the customer pick a chat while no number is set", () => {
  expect(whatsappLink("", "Hi")).toBe("https://wa.me/?text=Hi");
});

test.each(["0712 345 678", "+254712345678", "712345678"])("reads %s as an M-Pesa number", (number) => {
  expect(mpesaNumber(number)).toBe("254712345678");
  expect(localNumber("254712345678")).toBe("0712 345 678");
});

test.each(["", "0712", "0201234567", "+44 7911 123456", "0712 345 678 or 9"])("does not send a prompt to %j", (number) => {
  expect(mpesaNumber(number)).toBeNull();
});
