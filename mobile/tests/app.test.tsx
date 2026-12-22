// The real screens against the real API: start the server and its database first.
// Creates one throwaway account with an @example.test address, and deletes it at the end.
import { fireEvent, screen, waitFor } from "@testing-library/react-native";
import { renderRouter, testRouter } from "expo-router/testing-library";
import { Alert } from "react-native";

const email = `phone-${Date.now()}@example.test`;
const wait = { timeout: 15_000 };

// the router's test helper pretends to be "yourscheme://", which our server refuses
beforeAll(() => {
  jest.requireMock("expo-linking").createURL = (path: string) => `cafeluvrs://${path}`;
});

test("find a cafe, sign up, save it, list it and review it", async () => {
  await renderRouter("./src/app", { initialUrl: "/search" });

  // search works signed out
  await fireEvent.changeText(await screen.findByLabelText("search cafes", undefined, wait), "tartine bakery");
  await fireEvent.press(await screen.findByText("Tartine Bakery", undefined, wait));
  await fireEvent.press(await screen.findByLabelText("review", undefined, wait));

  // reviewing needs an account
  await fireEvent.press(await screen.findByText("create an account"));
  await fireEvent.changeText(screen.getByLabelText("your name"), "Phone Tester");
  await fireEvent.changeText(screen.getByLabelText("email"), email);
  await fireEvent.changeText(screen.getByLabelText("password"), "short");
  await fireEvent.press(screen.getByLabelText("create account"));
  expect(await screen.findByText("use at least 8 characters for your password.", undefined, wait)).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText("password"), "correct horse");
  await fireEvent.press(screen.getByLabelText("create account"));
  await waitFor(() => expect(screen).toHavePathname(expect.stringMatching(/^\/cafe\//)), wait);

  // save, then a new list that starts with this cafe
  await fireEvent.press(await screen.findByLabelText("add to list"));
  await fireEvent.press(await screen.findByLabelText("wishlist"));
  await fireEvent.press(await screen.findByLabelText("new list"));
  await fireEvent.changeText(await screen.findByLabelText("name"), "sunday mornings");
  await fireEvent.press(screen.getByLabelText("make list"));
  expect(await screen.findByLabelText("sunday mornings")).toBeChecked();
  await fireEvent.press(screen.getByLabelText("done"));

  // a review that is too short is refused with a reason
  await fireEvent.press(await screen.findByLabelText("review"));
  await fireEvent.changeText(await screen.findByLabelText("what did you drink?"), "oat cortado");
  await fireEvent.changeText(screen.getByLabelText("how was it?"), "nice");
  await fireEvent.press(screen.getByLabelText("post review"));
  expect(screen.getByText(/at least 20 characters/)).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByLabelText("how was it?"), "warm bread, long line, worth it every time");
  await fireEvent.press(screen.getByText("cozy"));
  await fireEvent.press(screen.getByLabelText("post review"));
  expect(await screen.findByText("warm bread, long line, worth it every time", undefined, wait)).toBeOnTheScreen();
  expect(await screen.findByLabelText("edit review", undefined, wait)).toBeOnTheScreen();

  // what the server has, not what the screen assumed
  const { api } = require("../src/lib/api") as typeof import("../src/lib/api");
  const me = await api<import("../src/lib/account").Account>("/api/me");
  expect(me.user.name).toBe("Phone Tester");
  expect(Object.keys(me.saved)).toHaveLength(1);
  expect(me.collections.map((c) => [c.name, c.cafeIds])).toEqual([["sunday mornings", Object.keys(me.saved)]]);
  expect(me.reviews.map((r) => [r.favoriteDrink, r.vibes])).toEqual([["oat cortado", ["cozy"]]]);

  // deleting the account takes the review with it
  const cafeId = me.reviews[0].cafeId;
  await testRouter.navigate("/profile");
  const alert = jest.spyOn(Alert, "alert");
  await fireEvent.press(await screen.findByText("delete account"));
  alert.mock.calls[0][2]!.find((b) => b.style === "destructive")!.onPress!();
  expect(await screen.findByText("start your journal", undefined, wait)).toBeOnTheScreen();
  expect((await api<{ reviews: { id: string }[] }>(`/api/cafes/${cafeId}/reviews`)).reviews.some((r) => r.id === me.reviews[0].id)).toBe(false);
});
