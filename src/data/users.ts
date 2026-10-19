import type { User } from "../types";
import { AVATARS } from "./photos";

export const ME_ID = "u-me";

// "you": the demo account. no auth in this phase; every interaction is attributed to this user.
export const USERS: User[] = [
  {
    id: ME_ID,
    handle: "you",
    name: "you",
    avatar: AVATARS.pia,
    city: "new york",
    bio: "this is your demo profile. everything you save, review or follow stays in this browser.",
    usualOrder: "oat cortado",
    tasteTags: ["light roast", "cozy corners", "pastry first"],
    joined: "2026-09-01",
  },
  { id: "u-maya", handle: "mayabrews", name: "maya chen", avatar: AVATARS.maya, city: "new york", bio: "chasing the perfect cortado one borough at a time. weekend bakery queue veteran.", usualOrder: "cortado, no sugar", tasteTags: ["espresso", "bakeries", "brooklyn"], joined: "2025-03-11" },
  { id: "u-theo", handle: "theo.pours", name: "theo alvarez", avatar: AVATARS.theo, city: "los angeles", bio: "home roaster, ex-barista. i will talk about water chemistry if you let me.", usualOrder: "washed ethiopian, v60", tasteTags: ["pour-over", "light roast", "roasteries"], joined: "2024-11-02" },
  { id: "u-june", handle: "junematcha", name: "june park", avatar: AVATARS.june, city: "san francisco", bio: "matcha first, coffee second, croissant always.", usualOrder: "usucha + a madeleine", tasteTags: ["matcha", "hojicha", "minimalist"], joined: "2025-06-20" },
  { id: "u-rafael", handle: "rafa.reads", name: "rafael costa", avatar: AVATARS.rafael, city: "new york", bio: "writing a novel in cafes that let me sit for four hours. so far: chapter nine.", usualOrder: "french press for one", tasteTags: ["laptop-friendly", "quiet", "drip"], joined: "2025-01-08" },
  { id: "u-iris", handle: "irisinthesun", name: "iris novak", avatar: AVATARS.iris, city: "los angeles", bio: "i rate cafes by how good the light is at 9am.", usualOrder: "iced oat latte", tasteTags: ["bright & airy", "cold brew", "patios"], joined: "2025-04-30" },
  { id: "u-sam", handle: "samdrinksdark", name: "sam okafor", avatar: AVATARS.sam, city: "san francisco", bio: "moody rooms, dark roasts, darker playlists.", usualOrder: "double espresso", tasteTags: ["espresso", "cozy", "late night"], joined: "2024-08-15" },
  { id: "u-noor", handle: "noor.sips", name: "noor haddad", avatar: AVATARS.noor, city: "los angeles", bio: "chai purist. will drive 40 minutes for cardamom done right.", usualOrder: "stovetop chai", tasteTags: ["chai", "plant-filled", "pastries"], joined: "2025-07-02" },
  { id: "u-oscar", handle: "oscar.on.bikes", name: "oscar lind", avatar: AVATARS.oscar, city: "san francisco", bio: "ride, cortado, repeat. mapping every bike-friendly cafe in the bay.", usualOrder: "tight cortado", tasteTags: ["quick stop", "espresso", "outdoor"], joined: "2025-02-14" },
  { id: "u-ama", handle: "ama.and.oat", name: "ama mensah", avatar: AVATARS.ama, city: "new york", bio: "oat milk evangelist. collector of good mugs and better window seats.", usualOrder: "oat flat white", tasteTags: ["oat milk", "window seats", "matcha"], joined: "2025-05-09" },
];

// who "you" follow at the start of the demo
export const SEED_FOLLOWING = ["u-maya", "u-june", "u-theo", "u-rafael"];
