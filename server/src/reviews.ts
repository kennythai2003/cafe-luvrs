import type { Review, User } from "./generated/client.js";

const slug = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");

/** what anyone may see about a person: never their email */
export const publicUser = (u: Pick<User, "id" | "name" | "image" | "createdAt">) => ({
  id: u.id,
  name: u.name,
  handle: slug(u.name) || "coffee.person",
  image: u.image,
  joined: u.createdAt,
});

export const reviewJson = (r: Review) => ({
  id: r.id,
  cafeId: r.cafeId,
  userId: r.userId,
  text: r.text,
  favoriteDrink: r.favoriteDrink,
  atmosphereNote: r.atmosphereNote ?? undefined,
  recommendation: r.recommendation ?? undefined,
  rating: r.rating ?? undefined,
  vibes: r.vibes,
  photos: r.photos,
  createdAt: r.createdAt,
  updatedAt: r.editedAt ?? undefined,
});
