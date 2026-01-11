'use server';

import { revalidatePath } from 'next/cache';
import {
    getAllFoodItems,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    updateLastPicked,
    exportToJSON,
    importFromJSON
} from '@/lib/sheets';
import { FoodItem } from '@/lib/types';
import { generateId } from '@/lib/utils';
import { performGacha, filterByTags } from '@/lib/gacha';

export async function getFoodItemsAction() {
    try {
        const items = await getAllFoodItems();
        return { success: true, data: items };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function addFoodItemAction(formData: FormData) {
    try {
        const name = formData.get('name') as string;
        const price = formData.get('price') as string;
        const tagsString = formData.get('tags') as string;
        const mapsUrl = formData.get('mapsUrl') as string;

        if (!name || !price) {
            throw new Error('Name and price are required');
        }

        const tags = tagsString
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);

        const newItem: FoodItem = {
            id: generateId(),
            name,
            price,
            tags,
            mapsUrl: mapsUrl || undefined,
            lastPicked: null,
        };

        await addFoodItem(newItem);
        revalidatePath('/');
        revalidatePath('/manage');

        return { success: true, data: newItem };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function updateFoodItemAction(id: string, formData: FormData) {
    try {
        const name = formData.get('name') as string;
        const price = formData.get('price') as string;
        const tagsString = formData.get('tags') as string;
        const mapsUrl = formData.get('mapsUrl') as string;

        if (!name || !price) {
            throw new Error('Name and price are required');
        }

        const tags = tagsString
            .split(',')
            .map(tag => tag.trim())
            .filter(tag => tag.length > 0);

        const items = await getAllFoodItems();
        const existingItem = items.find(item => item.id === id);

        if (!existingItem) {
            throw new Error('Item not found');
        }

        const updatedItem: FoodItem = {
            id,
            name,
            price,
            tags,
            mapsUrl: mapsUrl || undefined,
            lastPicked: existingItem.lastPicked,
        };

        await updateFoodItem(id, updatedItem);
        revalidatePath('/');
        revalidatePath('/manage');

        return { success: true, data: updatedItem };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function deleteFoodItemAction(id: string) {
    try {
        await deleteFoodItem(id);
        revalidatePath('/');
        revalidatePath('/manage');

        return { success: true };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function performGachaAction(selectedTags: string[]) {
    try {
        const allItems = await getAllFoodItems();
        const filteredItems = filterByTags(allItems, selectedTags);

        if (filteredItems.length === 0) {
            return {
                success: false,
                error: 'No items match the selected filters'
            };
        }

        const result = performGacha(filteredItems);

        // Update the lastPicked timestamp
        await updateLastPicked(result.item.id);
        revalidatePath('/');
        revalidatePath('/manage');

        return { success: true, data: result };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function exportDataAction() {
    try {
        const jsonData = await exportToJSON();
        return { success: true, data: jsonData };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}

export async function importDataAction(jsonData: string) {
    try {
        await importFromJSON(jsonData);
        revalidatePath('/');
        revalidatePath('/manage');

        return { success: true };
    } catch (error) {
        return { success: false, error: (error as Error).message };
    }
}
