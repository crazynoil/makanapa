import { google } from 'googleapis';
import { FoodItem } from './types';

// Google Sheets configuration
const SPREADSHEET_ID = process.env.NEXT_PUBLIC_SPREADSHEET_ID || '';
const SHEET_NAME = 'FoodData'; // The name of the sheet/tab in your Google Sheets

// Service Account credentials
const SERVICE_ACCOUNT_EMAIL = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
const PRIVATE_KEY = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n') || '';

/**
 * Get Google Sheets API instance configured with Service Account
 */
function getSheetsClient() {
    if (!SERVICE_ACCOUNT_EMAIL || !PRIVATE_KEY) {
        throw new Error('Google Service Account credentials are not configured in environment variables');
    }

    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: SERVICE_ACCOUNT_EMAIL,
            private_key: PRIVATE_KEY,
        },
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    return google.sheets({
        version: 'v4',
        auth,
    });
}

/**
 * Convert a row from Google Sheets to a FoodItem object
 */
function rowToFoodItem(row: any[]): FoodItem {
    return {
        id: row[0] || '',
        name: row[1] || '',
        price: row[2] || '',
        tags: row[3] ? row[3].split(',').map((t: string) => t.trim()) : [],
        mapsUrl: row[4] || undefined,
        lastPicked: row[5] ? new Date(row[5]) : null,
    };
}

/**
 * Convert a FoodItem object to a row for Google Sheets
 */
function foodItemToRow(item: FoodItem): any[] {
    return [
        item.id,
        item.name,
        item.price,
        item.tags.join(', '),
        item.mapsUrl || '',
        item.lastPicked ? item.lastPicked.toISOString() : '',
    ];
}

/**
 * Get all food items from Google Sheets
 */
export async function getAllFoodItems(): Promise<FoodItem[]> {
    try {
        const sheets = getSheetsClient();
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: `${SHEET_NAME}!A2:F`, // Skip header row
        });

        const rows = response.data.values || [];
        return rows.map(rowToFoodItem);
    } catch (error: any) {
        console.error('Error fetching food items:', error);

        if (error.message?.includes('Unable to parse range')) {
            throw new Error(`The sheet tab named "${SHEET_NAME}" was not found. Please rename your Google Sheet tab to "${SHEET_NAME}".`);
        }

        throw new Error('Failed to fetch food items from Google Sheets. Check your Spreadsheet ID and permissions.');
    }
}

/**
 * Add a new food item to Google Sheets
 */
export async function addFoodItem(item: FoodItem): Promise<void> {
    try {
        const sheets = getSheetsClient();
        await sheets.spreadsheets.values.append({
            spreadsheetId: SPREADSHEET_ID,
            range: `${SHEET_NAME}!A:F`,
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [foodItemToRow(item)],
            },
        });
    } catch (error: any) {
        console.error('Error adding food item:', error);
        if (error.message?.includes('Unable to parse range')) {
            throw new Error(`The sheet tab named "${SHEET_NAME}" was not found. Please rename your Google Sheet tab to "${SHEET_NAME}".`);
        }
        throw new Error('Failed to add food item to Google Sheets');
    }
}

/**
 * Update an existing food item in Google Sheets
 */
export async function updateFoodItem(id: string, updatedItem: FoodItem): Promise<void> {
    try {
        const sheets = getSheetsClient();

        // First, find the row index of the item
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: `${SHEET_NAME}!A2:A`,
        });

        const ids = response.data.values || [];
        const rowIndex = ids.findIndex(row => row[0] === id);

        if (rowIndex === -1) {
            throw new Error('Food item not found');
        }

        // Update the row (add 2 because: 1-indexed + header row)
        const actualRow = rowIndex + 2;
        await sheets.spreadsheets.values.update({
            spreadsheetId: SPREADSHEET_ID,
            range: `${SHEET_NAME}!A${actualRow}:F${actualRow}`,
            valueInputOption: 'USER_ENTERED',
            requestBody: {
                values: [foodItemToRow(updatedItem)],
            },
        });
    } catch (error: any) {
        console.error('Error updating food item:', error);
        if (error.message?.includes('Unable to parse range')) {
            throw new Error(`The sheet tab named "${SHEET_NAME}" was not found. Please rename your Google Sheet tab to "${SHEET_NAME}".`);
        }
        throw new Error('Failed to update food item in Google Sheets');
    }
}

/**
 * Delete a food item from Google Sheets
 */
export async function deleteFoodItem(id: string): Promise<void> {
    try {
        const sheets = getSheetsClient();

        // Find the row index
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: `${SHEET_NAME}!A2:A`,
        });

        const ids = response.data.values || [];
        const rowIndex = ids.findIndex(row => row[0] === id);

        if (rowIndex === -1) {
            throw new Error('Food item not found');
        }

        // Delete the row using batchUpdate
        const actualRow = rowIndex + 1; // 0-indexed for sheet operations (header is row 0)
        await sheets.spreadsheets.batchUpdate({
            spreadsheetId: SPREADSHEET_ID,
            requestBody: {
                requests: [
                    {
                        deleteDimension: {
                            range: {
                                sheetId: 0, // Assumes first sheet, adjust if needed
                                dimension: 'ROWS',
                                startIndex: actualRow,
                                endIndex: actualRow + 1,
                            },
                        },
                    },
                ],
            },
        });
    } catch (error: any) {
        console.error('Error deleting food item:', error);
        if (error.message?.includes('Unable to parse range')) {
            throw new Error(`The sheet tab named "${SHEET_NAME}" was not found. Please rename your Google Sheet tab to "${SHEET_NAME}".`);
        }
        throw new Error('Failed to delete food item from Google Sheets');
    }
}

/**
 * Update the lastPicked timestamp for a food item
 */
export async function updateLastPicked(id: string): Promise<void> {
    try {
        const items = await getAllFoodItems();
        const item = items.find(i => i.id === id);

        if (!item) {
            throw new Error('Food item not found');
        }

        item.lastPicked = new Date();
        await updateFoodItem(id, item);
    } catch (error) {
        console.error('Error updating last picked:', error);
        throw new Error('Failed to update last picked timestamp');
    }
}

/**
 * Export all food items as JSON
 */
export async function exportToJSON(): Promise<string> {
    const items = await getAllFoodItems();
    return JSON.stringify(items, null, 2);
}

/**
 * Import food items from JSON
 * This will merge with existing data (add new items, update existing by ID)
 */
export async function importFromJSON(jsonData: string): Promise<void> {
    try {
        const importedItems: FoodItem[] = JSON.parse(jsonData);
        const existingItems = await getAllFoodItems();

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
    } catch (error) {
        console.error('Error importing JSON:', error);
        throw new Error('Failed to import data from JSON');
    }
}
