export interface PhotoCategoryMeta {
  value: string;
  labelKey:
    | "nature"
    | "wildlife"
    | "birds"
    | "flowers"
    | "landscape"
    | "portrait"
    | "street"
    | "travel"
    | "architecture"
    | "city"
    | "food"
    | "vehicles"
    | "macro"
    | "night"
    | "sports"
    | "events"
    | "lifestyle"
    | "creative"
    | "wallpaper"
    | "abstract"
    | "other";
  img: string;
  featured?: boolean;
}

export const PHOTO_CATEGORIES: PhotoCategoryMeta[] = [
  {
    value: "Nature",
    labelKey: "nature",
    img: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Wildlife",
    labelKey: "wildlife",
    img: "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Birds",
    labelKey: "birds",
    img: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Flowers",
    labelKey: "flowers",
    img: "https://images.unsplash.com/photo-1518895949257-7621c3c786d7?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Landscape",
    labelKey: "landscape",
    img: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Portrait",
    labelKey: "portrait",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Street",
    labelKey: "street",
    img: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Travel",
    labelKey: "travel",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Architecture",
    labelKey: "architecture",
    img: "https://images.unsplash.com/photo-1564034503-e7c9edcb420c?w=180&h=180&fit=crop",
    featured: true,
  },
  {
    value: "Urban",
    labelKey: "city",
    img: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=180&h=180&fit=crop",
  },
  {
    value: "Food",
    labelKey: "food",
    img: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=180&h=180&fit=crop",
  },
  {
    value: "Vehicles",
    labelKey: "vehicles",
    img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=180&h=180&fit=crop",
  },
  {
    value: "Macro",
    labelKey: "macro",
    img: "https://images.unsplash.com/photo-1550159930-40066082a4fc?w=180&h=180&fit=crop",
  },
  {
    value: "Night",
    labelKey: "night",
    img: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=180&h=180&fit=crop",
  },
  {
    value: "Sports",
    labelKey: "sports",
    img: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=180&h=180&fit=crop",
  },
  {
    value: "Events",
    labelKey: "events",
    img: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=180&h=180&fit=crop",
  },
  {
    value: "Lifestyle",
    labelKey: "lifestyle",
    img: "https://images.unsplash.com/photo-1511632765486-a01980e01a18?w=180&h=180&fit=crop",
  },
  {
    value: "Creative",
    labelKey: "creative",
    img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=180&h=180&fit=crop",
  },
  {
    value: "Wallpaper",
    labelKey: "wallpaper",
    img: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=180&h=180&fit=crop",
  },
  {
    value: "Abstract",
    labelKey: "abstract",
    img: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=180&h=180&fit=crop",
  },
  {
    value: "Other",
    labelKey: "other",
    img: "https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=180&h=180&fit=crop",
  },
];

export const FEATURED_CATEGORIES = PHOTO_CATEGORIES.filter((c) => c.featured);
