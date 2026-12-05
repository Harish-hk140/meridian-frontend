export type CategoryId = "electronics" | "fashion" | "home" | "beauty" | "sports" | "accessories";

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategoryId;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  stock: number;
  image: string;
  description: string;
  highlights: string[];
}

const img = (id: string, w = 800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
export const productImage = img;

export const categories: Category[] = [
  { id: "electronics", name: "Electronics", tagline: "Audio, computing and smart gear", image: "1505740420928-5e560c06d30e" },
  { id: "fashion", name: "Fashion", tagline: "Everyday wardrobe essentials", image: "1515886657613-9f3515b0c78f" },
  { id: "home", name: "Home & Living", tagline: "Furniture, lighting and decor", image: "1555041469-a586c61ea9bc" },
  { id: "beauty", name: "Beauty", tagline: "Skincare, makeup and fragrance", image: "1556228578-8c89e6adf883" },
  { id: "sports", name: "Sports & Outdoors", tagline: "Train, ride and explore", image: "1517836357463-d25dfeac3438" },
  { id: "accessories", name: "Accessories", tagline: "Bags, watches and jewellery", image: "1548036328-c9fa89d128fa" },
];

// [name, brand, price, compareAt (0 = none), rating, reviews, stock, imageId, description]
type Row = [string, string, number, number, number, number, number, string, string];

const rows: Record<CategoryId, Row[]> = {
  electronics: [
    ["Aurora Wireless Headphones", "Sonance", 8999, 11999, 4.7, 1284, 42, "1505740420928-5e560c06d30e", "Over-ear headphones with adaptive noise cancellation, 40-hour battery and plush memory-foam cushions."],
    ["Nimbus 14 Ultrabook", "Vertex", 74999, 82999, 4.6, 532, 12, "1517336714731-489689fd1ca8", "A 1.2 kg aluminium laptop with a 14-inch 2.8K display, 16 GB memory and all-day battery life."],
    ["Pulse 5G Smartphone", "Orbit", 32999, 0, 4.4, 2190, 36, "1511707171634-5f897ff02aa9", "6.5-inch AMOLED display, triple 50 MP camera system and 65 W fast charging."],
    ["Echo Mini Bluetooth Speaker", "Sonance", 3499, 4299, 4.5, 876, 80, "1608043152269-423dbba4e7e1", "Compact waterproof speaker with room-filling 360° sound and 18 hours of playback."],
    ["Lumen 55\" 4K Smart TV", "Vertex", 46999, 54999, 4.5, 411, 9, "1593359677879-a4bb92f829d1", "Ultra HD panel with HDR10+, Dolby Audio and built-in streaming apps."],
    ["AirFlow True Wireless Earbuds", "Orbit", 4999, 6499, 4.3, 3011, 120, "1606220588913-b3aacb4d2f46", "Pocketable earbuds with transparency mode, wireless charging case and IPX4 sweat resistance."],
    ["Glide Pro Laptop", "Vertex", 58999, 0, 4.4, 298, 15, "1588872657578-7efd1f1555ed", "Performance laptop with a 15.6-inch 120 Hz screen, backlit keyboard and fast SSD storage."],
    ["Precision Wireless Mouse", "Keyline", 1499, 1999, 4.6, 1544, 200, "1527864550417-7fd91fc51a46", "Ergonomic silent-click mouse with a 4000 DPI sensor and 70-day battery."],
    ["Tactile Mechanical Keyboard", "Keyline", 5499, 6999, 4.7, 689, 54, "1587829741301-dc798b83add3", "Hot-swappable 75% keyboard with tactile switches, PBT keycaps and white backlight."],
    ["Frame Mirrorless Camera", "Optica", 64999, 71999, 4.8, 215, 7, "1516035069371-29a1b244cc32", "24 MP mirrorless body with 4K video, in-body stabilisation and a bright 18–55 mm kit lens."],
    ["Slate 11 Tablet", "Orbit", 27999, 0, 4.5, 742, 23, "1544244015-0df4b3ffc6b0", "11-inch tablet with a laminated display, stylus support and quad speakers."],
    ["Studio Monitor Headphones", "Sonance", 6499, 0, 4.6, 402, 31, "1583394838336-acd977736f90", "Closed-back studio headphones tuned for flat, accurate sound and long sessions."],
  ],
  fashion: [
    ["Essential Cotton Crew Tee", "Northline", 799, 999, 4.5, 2310, 300, "1521572163474-6864f9cf17ab", "Heavyweight 220 GSM organic cotton tee with a relaxed fit and reinforced collar."],
    ["Heritage Leather Jacket", "Atelier Row", 12999, 15999, 4.7, 318, 14, "1551028719-00167b16eac5", "Full-grain leather biker jacket with quilted lining and antique brass hardware."],
    ["Slim Selvedge Jeans", "Indigo Co.", 3299, 3999, 4.4, 987, 88, "1542272604-787c3835535d", "Raw 13 oz selvedge denim cut in a modern slim taper."],
    ["Linen Wrap Midi Dress", "Atelier Row", 4499, 0, 4.6, 412, 37, "1594633312681-425c7b97ccd1", "Breathable pure-linen dress with an adjustable wrap waist and side pockets."],
    ["Utility Field Jacket", "Northline", 5999, 7499, 4.5, 276, 25, "1591047139829-d91aecb6caea", "Water-repellent cotton twill jacket with four utility pockets."],
    ["Classic Graphic Tee", "Indigo Co.", 999, 0, 4.2, 1120, 160, "1576566588028-4147f3842f27", "Soft-washed cotton tee with a minimal screen-printed graphic."],
    ["Fleece Pullover Hoodie", "Northline", 2499, 2999, 4.6, 1430, 95, "1556905055-8f358a7a47b2", "Brushed-back fleece hoodie with a double-layer hood and kangaroo pocket."],
    ["Oxford Button-Down Shirt", "Atelier Row", 2199, 0, 4.5, 654, 70, "1620799140408-edc6dcb6d633", "Crisp cotton Oxford shirt with a soft button-down collar."],
    ["Tailored Wool Overcoat", "Atelier Row", 14999, 18999, 4.8, 141, 8, "1515886657613-9f3515b0c78f", "Single-breasted overcoat in an Italian wool blend, fully lined."],
    ["Striped Casual Shirt", "Indigo Co.", 1799, 2199, 4.3, 389, 64, "1596755094514-f87e34085b2c", "Lightweight cotton-poplin shirt with fine vertical stripes."],
    ["Pleated Summer Skirt", "Atelier Row", 2699, 0, 4.4, 203, 41, "1539109136881-3be0616acf4b", "Flowing pleated midi skirt with an elasticated waistband."],
  ],
  home: [
    ["Oslo Three-Seater Sofa", "Hearth", 54999, 64999, 4.7, 188, 6, "1555041469-a586c61ea9bc", "Deep-seated sofa in stain-resistant performance fabric with solid oak legs."],
    ["Nordic Lounge Armchair", "Hearth", 18999, 0, 4.6, 241, 11, "1586023492125-27b2c045efd7", "Mid-century armchair with a curved ash frame and boucle upholstery."],
    ["Halo Accent Chair", "Hearth", 12499, 14999, 4.5, 133, 18, "1567538096630-e0c55bd6374c", "Sculpted accent chair with a compact footprint for reading corners."],
    ["Arc Table Lamp", "Lumière", 3999, 4999, 4.6, 512, 44, "1513506003901-1e6a229e2d15", "Brushed brass lamp with a dimmable warm LED and linen shade."],
    ["Pendant Ceiling Light", "Lumière", 5499, 0, 4.4, 207, 29, "1507473885765-e6ed057f782c", "Hand-blown glass pendant with an adjustable cord."],
    ["Stoneware Bud Vase Set", "Kiln & Clay", 1899, 2299, 4.7, 389, 76, "1578500494198-246f612d3b3d", "Set of three matte stoneware vases, each glazed by hand."],
    ["Chef's Knife Block Set", "Forge", 7999, 9999, 4.8, 622, 33, "1556228453-efd6c1ff04f6", "Six forged German-steel knives with a walnut magnetic block."],
    ["Morning Ceramic Mug Pair", "Kiln & Clay", 1199, 0, 4.6, 940, 150, "1514228742587-6b1558fcca3d", "Two 350 ml speckled ceramic mugs, dishwasher and microwave safe."],
    ["Soy Wax Scented Candle", "Ember", 899, 1199, 4.5, 1288, 210, "1602028915047-37269d1a73f7", "Cedar and amber candle with a cotton wick and 50-hour burn."],
    ["Percale Bedding Set", "Hearth", 6499, 7999, 4.7, 455, 40, "1584100936595-c0654b55a2e2", "Crisp 300-thread-count cotton percale duvet cover with two pillowcases."],
    ["Oak Bar Stool", "Forge", 4299, 0, 4.4, 176, 22, "1503602642458-232111445657", "Solid oak counter-height stool with a footrest ring."],
  ],
  beauty: [
    ["Hydra Daily Moisturiser", "Pure Ritual", 1299, 1599, 4.6, 2104, 180, "1556228578-8c89e6adf883", "Lightweight gel-cream with hyaluronic acid and ceramides for all skin types."],
    ["Radiance Vitamin C Serum", "Pure Ritual", 1699, 1999, 4.5, 1765, 140, "1571781926291-c477ebfd024b", "15% stabilised vitamin C serum that brightens and evens skin tone."],
    ["Night Repair Face Oil", "Botanica", 2199, 0, 4.7, 612, 66, "1598440947619-2c35fc9aa908", "Squalane and rosehip blend that restores skin overnight."],
    ["Gentle Foaming Cleanser", "Botanica", 799, 999, 4.4, 1433, 220, "1620916566398-39f1143ab7be", "pH-balanced cleanser that removes makeup without stripping."],
    ["Pro Makeup Brush Set", "Lumi Beauty", 2499, 3199, 4.6, 830, 75, "1522335789203-aabd1fc54bc9", "Twelve vegan brushes for face and eyes with a travel roll."],
    ["Velvet Matte Lipstick", "Lumi Beauty", 699, 0, 4.3, 2560, 300, "1586495777744-4413f21062fa", "Long-wear matte lipstick with a comfortable, non-drying finish."],
    ["Hydrating Body Lotion", "Botanica", 999, 1199, 4.5, 704, 130, "1608248543803-ba4f8c70ae0b", "Shea butter lotion that absorbs quickly and lasts all day."],
    ["Clay Detox Face Mask", "Pure Ritual", 1099, 0, 4.4, 512, 95, "1612817288484-6f916006741a", "Kaolin and charcoal mask that clears pores in ten minutes."],
    ["Daily Mineral Sunscreen SPF 50", "Pure Ritual", 899, 1099, 4.6, 1890, 260, "1631729371254-42c2892f0e6e", "Broad-spectrum mineral sunscreen with no white cast."],
    ["Noir Eau de Parfum", "Maison Vela", 5999, 6999, 4.8, 344, 28, "1541643600914-78b084683601", "Warm woody fragrance with notes of oud, vanilla and black pepper."],
    ["Bloom Eau de Toilette", "Maison Vela", 4499, 0, 4.6, 287, 34, "1592945403244-b3fbafd7f539", "Fresh floral scent of peony, pear and white musk."],
  ],
  sports: [
    ["Adjustable Dumbbell Pair", "Ironform", 14999, 17999, 4.7, 466, 16, "1599058917212-d750089bc07e", "Quick-dial dumbbells adjustable from 2.5 to 24 kg each."],
    ["Grip Pro Yoga Mat", "Flowstate", 2299, 2799, 4.6, 1320, 110, "1601925260368-ae2f83cf8b7f", "6 mm natural rubber mat with a non-slip, sweat-resistant surface."],
    ["Resistance Band Kit", "Ironform", 1299, 0, 4.5, 980, 170, "1571019613454-1cb2f99b2d8b", "Five latex bands with handles, door anchor and ankle straps."],
    ["Trail Hybrid Bicycle", "Velo", 34999, 39999, 4.6, 142, 5, "1485965120184-e220f721d03e", "Aluminium hybrid bike with 21 gears and hydraulic disc brakes."],
    ["Summit Two-Person Tent", "Wildpath", 8999, 10999, 4.5, 233, 19, "1504280390367-361c6d9f38f4", "Lightweight waterproof tent that pitches in under five minutes."],
    ["Explorer 30L Backpack", "Wildpath", 3999, 4799, 4.7, 712, 58, "1553062407-98eeb64c6a62", "Weather-resistant daypack with a padded laptop sleeve."],
    ["Insulated Steel Bottle", "Wildpath", 1199, 0, 4.8, 2405, 240, "1602143407151-7111542de6e8", "750 ml bottle that keeps drinks cold for 24 hours."],
    ["Carbon Tennis Racquet", "Courtline", 7499, 8999, 4.5, 188, 27, "1530143584546-02191bc84eb5", "Lightweight carbon racquet for control and spin."],
    ["Velocity Running Shoes", "Stride", 6999, 8499, 4.6, 1650, 64, "1606107557195-0e29a4b5b4aa", "Responsive foam running shoes with a breathable knit upper."],
    ["Court Classic Sneakers", "Stride", 5499, 0, 4.4, 870, 72, "1542291026-7eec264c27ff", "Everyday court sneakers with cushioned insoles."],
    ["Home Gym Training Bench", "Ironform", 9999, 11999, 4.5, 204, 13, "1517836357463-d25dfeac3438", "Adjustable flat, incline and decline bench rated to 300 kg."],
  ],
  accessories: [
    ["Weekender Leather Tote", "Carryall", 7999, 9499, 4.7, 356, 21, "1548036328-c9fa89d128fa", "Spacious vegetable-tanned leather tote with an inner zip pocket."],
    ["Structured Top-Handle Bag", "Carryall", 9499, 0, 4.6, 214, 15, "1584917865442-de89df76afd3", "Polished leather handbag with a detachable shoulder strap."],
    ["Mini Crossbody Bag", "Carryall", 3999, 4999, 4.5, 489, 48, "1590874103328-eac38a683ce7", "Compact crossbody with an adjustable strap and magnetic flap."],
    ["Slim Bifold Wallet", "Carryall", 1799, 2199, 4.6, 1120, 140, "1627123424574-724758594e93", "Full-grain leather wallet with RFID-blocking lining."],
    ["Layered Gold Necklace", "Aurum", 2999, 3499, 4.5, 402, 60, "1611591437281-460bfbe1220a", "18k gold-plated layered chain necklace, tarnish resistant."],
    ["Pearl Drop Earrings", "Aurum", 2499, 0, 4.7, 318, 55, "1535632066927-ab7c9ab60908", "Freshwater pearl drops on sterling-silver hooks."],
    ["Chronograph Steel Watch", "Tempo", 12999, 15999, 4.8, 276, 12, "1524592094714-0f0654e20314", "Stainless-steel chronograph with sapphire crystal and 100 m water resistance."],
    ["Minimalist Leather Watch", "Tempo", 6999, 7999, 4.6, 541, 30, "1523275335684-37898b6baf30", "Clean-dial quartz watch with an Italian leather strap."],
    ["Aviator Sunglasses", "Solis", 3499, 4299, 4.5, 690, 85, "1511499767150-a48a237f0083", "Metal-frame aviators with polarised UV400 lenses."],
    ["Retro Round Sunglasses", "Solis", 2799, 0, 4.4, 433, 66, "1572569511254-d8f925fe2cbb", "Acetate round frames with gradient lenses."],
    ["Wool Felt Fedora", "Northline", 2299, 2699, 4.3, 154, 38, "1521369909029-2afed882baee", "Packable wool felt fedora with a grosgrain band."],
    ["Smart Sport Watch", "Tempo", 9999, 11999, 4.5, 820, 26, "1546868871-7041f2a55e12", "Fitness smartwatch with GPS, heart-rate tracking and 10-day battery."],
  ],
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const products: Product[] = (Object.keys(rows) as CategoryId[]).flatMap((category) =>
  rows[category].map(([name, brand, price, compareAt, rating, reviews, stock, imageId, description]) => {
    const p: Product = {
      id: slug(name),
      name,
      brand,
      category,
      price,
      rating,
      reviews,
      stock,
      image: imageId,
      description,
      highlights: [`Brand: ${brand}`, "Free returns within 30 days", "1-year warranty", stock < 15 ? `Only ${stock} left in stock` : "In stock, ships in 24 hours"],
    };
    if (compareAt > 0) p.compareAt = compareAt;
    return p;
  }),
);

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getCategory = (id: string) => categories.find((c) => c.id === id);
