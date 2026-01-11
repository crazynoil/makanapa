import { differenceInDays } from 'date-fns';
import { FoodItem, GachaResult } from './types';

const MAX_WEIGHT = 100;
const MIN_WEIGHT = 1;

/**
 * Calculate the weight for a food item based on when it was last picked.
 * - Items never picked get MAX_WEIGHT (100)
 * - Items previously picked get weight = days since last picked (minimum 1)
 */
function calculateWeight(item: FoodItem): number {
    if (!item.lastPicked) {
        return MAX_WEIGHT;
    }

    const now = new Date();
    const daysSince = differenceInDays(now, new Date(item.lastPicked));

    // Ensure minimum weight of 1 (even for items picked today)
    return Math.max(daysSince, MIN_WEIGHT);
}

/**
 * Perform weighted-random selection (gacha) on filtered food items.
 * Uses time-decay algorithm to decrease probability of recently picked items.
 * 
 * @param filteredItems - Array of food items to select from
 * @returns GachaResult containing the selected item and metadata
 * @throws Error if filteredItems is empty
 */
export function performGacha(filteredItems: FoodItem[]): GachaResult {
    if (filteredItems.length === 0) {
        throw new Error('No items to select from');
    }

    if (filteredItems.length === 1) {
        return {
            item: filteredItems[0],
            totalCandidates: 1,
            weight: calculateWeight(filteredItems[0]),
        };
    }

    // Calculate weights for all items
    const itemsWithWeights = filteredItems.map(item => ({
        item,
        weight: calculateWeight(item),
    }));

    // Calculate total weight
    const totalWeight = itemsWithWeights.reduce((sum, { weight }) => sum + weight, 0);

    // Generate random number in range [0, totalWeight)
    let random = Math.random() * totalWeight;

    // Select item based on weighted random
    for (const { item, weight } of itemsWithWeights) {
        random -= weight;
        if (random <= 0) {
            return {
                item,
                totalCandidates: filteredItems.length,
                weight,
            };
        }
    }

    // Fallback (should never reach here due to floating point)
    const lastItem = itemsWithWeights[itemsWithWeights.length - 1];
    return {
        item: lastItem.item,
        totalCandidates: filteredItems.length,
        weight: lastItem.weight,
    };
}

/**
 * Filter food items by selected tags.
 * Items must have ALL selected tags to match (AND logic).
 */
export function filterByTags(items: FoodItem[], selectedTags: string[]): FoodItem[] {
    if (selectedTags.length === 0) {
        return items;
    }

    return items.filter(item =>
        selectedTags.every(tag => item.tags.includes(tag))
    );
}
