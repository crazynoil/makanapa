import { promises as fs } from 'fs';
import path from 'path';
import { FoodItem } from './types';

const DATA_FILE = path.join(process.cwd(), 'data', 'food.json');

async function ensureDataFile() {
    try {
        await fs.access(DATA_FILE);
    } catch {
        await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
        await fs.writeFile(DATA_FILE, '[]', 'utf-8');
    }
}

async function readData(): Promise<FoodItem[]> {
    await ensureDataFile();
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data, (key, value) => {
        if (key === 'lastPicked' && value) return new Date(value);
        return value;
    });
}

async function writeData(data: FoodItem[]): Promise<void> {
    await ensureDataFile();
    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export async function getAllFoodItems(): Promise<FoodItem[]> {
    return readData();
}

export async function addFoodItem(item: FoodItem): Promise<void> {
    const items = await readData();
    items.push(item);
    await writeData(items);
}

export async function updateFoodItem(id: string, updatedItem: FoodItem): Promise<void> {
    const items = await readData();
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
        items[index] = updatedItem;
        await writeData(items);
    }
}

export async function deleteFoodItem(id: string): Promise<void> {
    const items = await readData();
    const filtered = items.filter(i => i.id !== id);
    await writeData(filtered);
}

export async function updateLastPicked(id: string): Promise<void> {
    const items = await readData();
    const index = items.findIndex(i => i.id === id);
    if (index !== -1) {
        items[index].lastPicked = new Date();
        await writeData(items);
    }
}

export async function exportToJSON(): Promise<string> {
    const items = await readData();
    return JSON.stringify(items, null, 2);
}

export async function importFromJSON(jsonData: string): Promise<void> {
    const importedItems: FoodItem[] = JSON.parse(jsonData);
    const existingItems = await readData();

    for (const item of importedItems) {
        const existingItem = existingItems.find(i => i.id === item.id);

        if (existingItem) {
            // Update existing item
            await updateFoodItem(item.id, item);
        } else {
            // Add new item
            await addFoodItem(item);
        }
    }
}
