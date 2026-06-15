import { amountToMl } from './abvCalculator';
import type { Ingredient } from '../types/ingredient';
import type { CocktailRecipe, RecipeIngredient } from '../types/recipe';
import type { FlavorProfile, IngredientFlavor } from '../types/enums';
import { FLAVOR_PROFILE } from '../constants/enums';

const FLAVOR_THRESHOLD = 3;
const STRONG_BODY_THRESHOLD = 6;
const LIGHT_BODY_THRESHOLD = 3;

export type AggregatedFlavor = IngredientFlavor & { totalVolume: number };

export function aggregateRecipeFlavor(recipe: CocktailRecipe, ingredients: Ingredient[]): AggregatedFlavor {
  const ingredientMap = new Map(ingredients.map((ingredient) => [ingredient.id, ingredient]));
  const initial: AggregatedFlavor = {
    sweet: 0,
    sour: 0,
    bitter: 0,
    salty: 0,
    umami: 0,
    body: 0,
    fruity: 0,
    aromatic: 0,
    sparkling: 0,
    totalVolume: 0
  };

  const totals = recipe.ingredients.reduce(
    (accumulator, item: RecipeIngredient) => {
      const ingredient = ingredientMap.get(item.ingredientId);
      const ml = amountToMl(item);
      if (!ingredient || ml <= 0) {
        return accumulator;
      }
      const flavor = ingredient.flavor;
      return {
        sweet: accumulator.sweet + flavor.sweet * ml,
        sour: accumulator.sour + flavor.sour * ml,
        bitter: accumulator.bitter + flavor.bitter * ml,
        salty: accumulator.salty + flavor.salty * ml,
        umami: accumulator.umami + flavor.umami * ml,
        body: accumulator.body + flavor.body * ml,
        fruity: accumulator.fruity + flavor.fruity * ml,
        aromatic: accumulator.aromatic + flavor.aromatic * ml,
        sparkling: accumulator.sparkling + flavor.sparkling * ml,
        totalVolume: accumulator.totalVolume + ml
      };
    },
    initial
  );

  if (totals.totalVolume === 0) {
    return initial;
  }

  return {
    sweet: totals.sweet / totals.totalVolume,
    sour: totals.sour / totals.totalVolume,
    bitter: totals.bitter / totals.totalVolume,
    salty: totals.salty / totals.totalVolume,
    umami: totals.umami / totals.totalVolume,
    body: totals.body / totals.totalVolume,
    fruity: totals.fruity / totals.totalVolume,
    aromatic: totals.aromatic / totals.totalVolume,
    sparkling: totals.sparkling / totals.totalVolume,
    totalVolume: totals.totalVolume
  };
}

export function calculateFlavorProfiles(recipe: CocktailRecipe, ingredients: Ingredient[]): FlavorProfile[] {
  const flavor = aggregateRecipeFlavor(recipe, ingredients);
  const profiles: FlavorProfile[] = [];

  if (flavor.sweet >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Sweet);
  }
  if (flavor.sour >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Sour);
  }
  if (flavor.bitter >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Bitter);
  }
  if (flavor.salty >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Salty);
  }
  if (flavor.umami >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Umami);
  }
  if (flavor.body >= STRONG_BODY_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Strong);
  } else if (flavor.body > 0 && flavor.body <= LIGHT_BODY_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Light);
  }
  if (flavor.fruity >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Fruity);
  }
  if (flavor.aromatic >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Aromatic);
  }
  if (flavor.sparkling >= FLAVOR_THRESHOLD) {
    profiles.push(FLAVOR_PROFILE.Sparkling);
  }

  return profiles;
}

export function hasAnyFlavorProfile(
  recipe: CocktailRecipe,
  ingredients: Ingredient[],
  targetProfiles: FlavorProfile[]
): boolean {
  if (targetProfiles.length === 0) {
    return true;
  }
  const recipeProfiles = calculateFlavorProfiles(recipe, ingredients);
  return targetProfiles.every((profile) => recipeProfiles.includes(profile));
}
