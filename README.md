# 🍽️ The Food Decider

A smart food decision app that eliminates decision fatigue using weighted-random selection with time-decay algorithm. Built with Next.js 14 and Google Sheets as a cloud database.

## ✨ Features

- **🎰 Smart Gacha System**: Weighted-random selection that prioritizes foods you haven't eaten recently
- **🏷️ Tag-Based Filtering**: Filter by location, cuisine type, price range, or any custom tags
- **☁️ Cloud Sync**: Data stored in Google Sheets for seamless access across devices
- **📱 Progressive Web App**: Install on your phone for native app experience
- **📥 Import/Export**: Backup and restore your food database as JSON
- **🎨 Beautiful UI**: Glassmorphism design with smooth animations

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (recommended: upgrade from v16)
- Google Account for Sheets API
- npm or yarn

### 1. Clone and Install

```bash
cd /Users/ardimargiatna/Documents/pribadi/Apps/makanapa
npm install
```

### 2. Set Up Google Sheets

1. Create a new Google Sheet with these columns (in order):
   ```
   ID | Name | Price | Tags | Maps URL | Last Picked
   ```

2. Make the sheet publicly viewable:
   - Click "Share" → "Anyone with the link can view"

3. Get your Spreadsheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/YOUR_SPREADSHEET_ID/edit
   ```

### 3. Get Google API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Create a new project (or select existing)
3. Enable **Google Sheets API**
4. Create credentials → API Key
5. Copy the API key

### 4. Configure Environment Variables

```bash
cp env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_GOOGLE_API_KEY=your_api_key_here
NEXT_PUBLIC_SPREADSHEET_ID=your_spreadsheet_id_here
```

### 5. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

### 6. Build for Production

```bash
npm run build
npm start
```

## 📖 Usage

### Adding Food Items

1. Click "Manage Food Database"
2. Click "Add New Food"
3. Fill in:
   - **Name**: e.g., "Nasi Padang Sederhana"
   - **Price**: e.g., "30k - 50k"
   - **Tags**: e.g., "Indonesian, Spicy, Lunch, Office-Area"
   - **Google Maps URL**: (optional) Link to location

### Making a Decision

1. On the home page, select filter tags (optional)
2. Click "🎰 What Should I Eat?"
3. The algorithm will pick a food item with smart weighting:
   - Items never picked before: **100x weight**
   - Other items: weight = days since last picked

### Import/Export Data

**Export**: Click "📥 Export JSON" in the management page

**Import**: Click "📤 Import JSON" and select your backup file

## 🎯 Algorithm Details

The gacha (weighted-random) algorithm works as follows:

```
For each food item:
  if never_picked:
    weight = 100
  else:
    weight = max(days_since_last_picked, 1)

Selection probability ∝ weight
```

This ensures:
- New items have high chance of being picked
- Recently eaten foods are less likely
- All items always have a chance (minimum weight = 1)

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project on [Vercel](https://vercel.com)
3. Add environment variables in project settings
4. Deploy!

### Environment Variables to Set:
- `NEXT_PUBLIC_GOOGLE_API_KEY`
- `NEXT_PUBLIC_SPREADSHEET_ID`

## 📱 Installing as PWA

**On Mobile (Chrome/Safari)**:
1. Visit the deployed app
2. Click "Add to Home Screen"
3. Enjoy native app experience!

**On Desktop**:
1. Look for install icon in address bar
2. Click to install

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS v4 + Custom Glassmorphism
- **Database**: Google Sheets API
- **PWA**: @ducanh2912/next-pwa
- **Date Handling**: date-fns

## 📂 Project Structure

```
makanapa/
├── app/
│   ├── page.tsx           # Main decision interface
│   ├── manage/page.tsx    # Food database management
│   ├── actions.ts         # Server Actions
│   ├── layout.tsx         # Root layout + PWA metadata
│   └── globals.css        # Custom styles
├── components/
│   ├── FoodCard.tsx
│   ├── FilterPanel.tsx
│   ├── GachaButton.tsx
│   └── ResultDisplay.tsx
├── lib/
│   ├── types.ts           # TypeScript interfaces
│   ├── gacha.ts           # Weighted-gacha algorithm
│   ├── sheets.ts          # Google Sheets integration
│   └── utils.ts           # Helper functions
└── public/
    ├── manifest.json      # PWA manifest
    ├── icon-192.png
    └── icon-512.png
```

## 🎨 Customization

### Change Color Theme

Edit `app/globals.css`:
```css
body {
  background: linear-gradient(135deg, #your-color 0%, #your-color-2 100%);
}
```

### Adjust Weights

Edit `lib/gacha.ts`:
```typescript
const MAX_WEIGHT = 100;  // Change this for never-picked items
const MIN_WEIGHT = 1;    // Change minimum weight
```

## 📝 License

MIT - Feel free to use for your own projects!

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

---

Built with ❤️ for foodies who can't decide what to eat
