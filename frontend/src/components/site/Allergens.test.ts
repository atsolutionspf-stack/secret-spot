import { describe, expect, it } from "vitest";
import { en, es } from "@/lib/i18n";
import { parseAllergens } from "./Allergens";

// Wrong labels here are a food-safety problem: pin every allergen to its name in both languages.
const EXPECTED = [
  ["Gluten", "Gluten"],
  ["Crustáceos", "Crustaceans"],
  ["Huevos", "Eggs"],
  ["Pescado", "Fish"],
  ["Cacahuete", "Peanuts"],
  ["Soja", "Soy"],
  ["Lácteos", "Dairy"],
  ["Frutos secos", "Tree nuts"],
  ["Apio", "Celery"],
  ["Mostaza", "Mustard"],
  ["Sésamo", "Sesame"],
  ["Sulfitos", "Sulphites"],
  ["Altramuces", "Lupin"],
  ["Moluscos", "Molluscs"],
];

describe("allergen labels", () => {
  it.each(EXPECTED)("%s is shown as %s", (nameEs, nameEn) => {
    const numbers = parseAllergens(nameEs);
    expect(numbers.map((n) => es.menu.allergenNames[n - 1])).toEqual([nameEs]);
    expect(numbers.map((n) => en.menu.allergenNames[n - 1])).toEqual([nameEn]);
  });
});
