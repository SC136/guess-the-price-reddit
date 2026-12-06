import type { Product } from './catalog';

/** Starter catalog, ported from the original Guess the Price web game. Photos live in public/products. */
export const seedProducts: Product[] = [
  {
    'id': 'seed-01',
    'name':
      'Spigen Ultra Hybrid MagFit Case for iPhone 17 Pro, Green Black Cadence',
    'description':
      "[iPhone 17 Pro] Spigen original patent design, genuinely designed and manufactured. 1 Year Warranty Against Manufacturing Defects Only. [Air Cushion Protection] Experience ultimate protection with Spigen's Air Cushion Technology, featuring reinforced corners to absorb impact and keep your device saf",
    'category': 'Electronics',
    'price': 2099,
    'imageUrl': '/products/seed-01.jpg',
    'sourceUrl': 'https://amzn.in/d/04dXGrX0',
  },
  {
    'id': 'seed-02',
    'name': 'Apple Polishing Cloth',
    'description':
      'Soft, non-abrasive cloth from Apple that cleans any Apple display, including nano-texture glass.',
    'category': 'Accessories',
    'price': 1080,
    'imageUrl': '/products/seed-02.jpg',
    'sourceUrl':
      'https://www.apple.com/in/shop/product/mlh74zm/a/polishing-cloth',
  },
  {
    'id': 'seed-03',
    'name': 'Leica Hot-Shoe Cover, Aluminium (Black Anodised)',
    'description':
      "A small aluminium cap that protects a camera's hot shoe from dust and moisture. Sold by Leica India.",
    'category': 'Camera Gear',
    'price': 5000,
    'imageUrl': '/products/seed-03.webp',
    'sourceUrl':
      'https://leica-store.in/products/hotshoe-cover-aluminium-black-anodized-finish',
  },
  {
    'id': 'seed-04',
    'name': 'Leica Lens Cap for Summarit-M Lenses (Silver)',
    'description':
      'A silver front lens cap that fits the Summarit-M 35, 50, 75 and 90 mm f/2.4 lenses.',
    'category': 'Camera Gear',
    'price': 10000,
    'imageUrl': '/products/seed-04.webp',
    'sourceUrl':
      'https://leica-store.in/products/lens-cap-for-summarit-m-35-50-75-90-mm-silver',
  },
  {
    'id': 'seed-05',
    'name': 'Leica Lens Hood, Aluminium, Round (Black Anodised)',
    'description':
      'Retro-look aluminium lens hood for the Leica Q3 and other lenses with an E49 thread.',
    'category': 'Camera Gear',
    'price': 33000,
    'imageUrl': '/products/seed-05.webp',
    'sourceUrl':
      'https://leica-store.in/products/lens-hood-aluminium-round-black-anodized',
  },
  {
    'id': 'seed-06',
    'name': 'Apple Studio Display (Standard Glass, Tilt-Adjustable Stand)',
    'description':
      "Apple's desktop monitor with standard glass and a tilt-adjustable stand.",
    'category': 'Electronics',
    'price': 189900,
    'imageUrl': '/products/seed-06.jpg',
    'sourceUrl':
      'https://www.apple.com/in/shop/buy-mac/studio-display/standard-glass-tilt-adjustable-stand',
  },
  {
    'id': 'seed-07',
    'name': 'Apple iPhone Duo, 2 TB',
    'description':
      "Apple's foldable iPhone with a 7.6-inch Super Retina XDR folding display, in its largest storage size.",
    'category': 'Electronics',
    'price': 449900,
    'imageUrl': '/products/seed-07.jpg',
    'sourceUrl': 'https://www.apple.com/in/shop/buy-iphone/iphone-duo',
  },
  {
    'id': 'seed-08',
    'name': 'Sony α1 II Mirrorless Camera (Body Only)',
    'description':
      "Sony's flagship full-frame mirrorless camera with a 50.1-megapixel stacked sensor and 8K video.",
    'category': 'Camera Gear',
    'price': 599990,
    'imageUrl': '/products/seed-08.jpg',
    'sourceUrl':
      'https://www.sony.co.in/electronics/interchangeable-lens-cameras/ilce-1m2',
  },
  {
    'id': 'seed-09',
    'name': 'Apple Mac Studio with M5 Ultra',
    'description':
      "Apple's compact desktop with the M5 Ultra chip, in its starting configuration.",
    'category': 'Electronics',
    'price': 629900,
    'imageUrl': '/products/seed-09.jpg',
    'sourceUrl': 'https://www.apple.com/in/shop/buy-mac/mac-studio',
  },
  {
    'id': 'seed-10',
    'name': 'Leica Q3 (Black)',
    'description':
      'Full-frame compact camera with a fixed 28 mm f/1.7 lens and a 60-megapixel sensor.',
    'category': 'Camera Gear',
    'price': 715000,
    'imageUrl': '/products/seed-10.webp',
    'sourceUrl': 'https://leica-store.in/products/leica-q3-black',
  },
  {
    'id': 'seed-11',
    'name': 'Leica Noctilux-M 50 mm f/1.2 ASPH. Lens (Black)',
    'description':
      'A fast 50 mm f/1.2 lens for Leica M cameras, finished in black anodised aluminium.',
    'category': 'Camera Gear',
    'price': 890000,
    'imageUrl': '/products/seed-11.webp',
    'sourceUrl':
      'https://leica-store.in/products/leica-noctilux-m-50mm-f-1-2-asph',
  },
  {
    'id': 'seed-12',
    'name': 'Tesla Model Y Premium (Rear-Wheel Drive)',
    'description':
      'Electric SUV sold in India. The listed price is before registration and other on-road costs.',
    'category': 'Vehicles',
    'price': 5089000,
    'imageUrl': '/products/seed-12.webp',
    'sourceUrl': 'https://www.tesla.com/en_in/modely/design',
  },
  {
    'id': 'dj-078',
    'name': 'Apple MacBook Pro 14 Inch Space Grey',
    'description':
      "The MacBook Pro 14 Inch in Space Grey is a powerful and sleek laptop, featuring Apple's M1 Pro chip for exceptional performance and a stunning Retina display.",
    'category': 'Laptops',
    'price': 187999,
    'imageUrl': '/products/dj-078.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-079',
    'name': 'Asus Zenbook Pro Dual Screen Laptop',
    'description':
      'The Asus Zenbook Pro Dual Screen Laptop is a high-performance device with dual screens, providing productivity and versatility for creative professionals.',
    'category': 'Laptops',
    'price': 169199,
    'imageUrl': '/products/dj-079.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-080',
    'name': 'Huawei Matebook X Pro',
    'description':
      'The Huawei Matebook X Pro is a slim and stylish laptop with a high-resolution touchscreen display, offering a premium experience for users on the go.',
    'category': 'Laptops',
    'price': 131599,
    'imageUrl': '/products/dj-080.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-081',
    'name': 'Lenovo Yoga 920',
    'description':
      'The Lenovo Yoga 920 is a 2-in-1 convertible laptop with a flexible hinge, allowing you to use it as a laptop or tablet, offering versatility and portability.',
    'category': 'Laptops',
    'price': 103399,
    'imageUrl': '/products/dj-081.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-082',
    'name': 'New DELL XPS 13 9300 Laptop',
    'description':
      'The New DELL XPS 13 9300 Laptop is a compact and powerful device, featuring a virtually borderless InfinityEdge display and high-end performance for various tasks.',
    'category': 'Laptops',
    'price': 140999,
    'imageUrl': '/products/dj-082.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-093',
    'name': 'Brown Leather Belt Watch',
    'description':
      'The Brown Leather Belt Watch is a stylish timepiece with a classic design. Featuring a genuine leather strap and a sleek dial, it adds a touch of sophistication to your look.',
    'category': 'Watches',
    'price': 8459,
    'imageUrl': '/products/dj-093.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-094',
    'name': 'Longines Master Collection',
    'description':
      "The Longines Master Collection is an elegant and refined watch known for its precision and craftsmanship. With a timeless design, it's a symbol of luxury and sophistication.",
    'category': 'Watches',
    'price': 140999,
    'imageUrl': '/products/dj-094.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-095',
    'name': 'Rolex Cellini Date Black Dial',
    'description':
      "The Rolex Cellini Date with Black Dial is a classic and prestigious watch. With a black dial and date complication, it exudes sophistication and is a symbol of Rolex's heritage.",
    'category': 'Watches',
    'price': 845999,
    'imageUrl': '/products/dj-095.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-096',
    'name': 'Rolex Cellini Moonphase',
    'description':
      "The Rolex Cellini Moonphase is a masterpiece of horology, featuring a moon phase complication and exquisite design. It reflects Rolex's commitment to precision and elegance.",
    'category': 'Watches',
    'price': 1221999,
    'imageUrl': '/products/dj-096.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-097',
    'name': 'Rolex Datejust',
    'description':
      "The Rolex Datejust is an iconic and versatile timepiece with a date window. Known for its timeless design and reliability, it's a symbol of Rolex's watchmaking excellence.",
    'category': 'Watches',
    'price': 1033999,
    'imageUrl': '/products/dj-097.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-098',
    'name': 'Rolex Submariner Watch',
    'description':
      "The Rolex Submariner is a legendary dive watch with a rich history. Known for its durability and water resistance, it's a symbol of adventure and exploration.",
    'category': 'Watches',
    'price': 1315999,
    'imageUrl': '/products/dj-098.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-099',
    'name': 'Amazon Echo Plus',
    'description':
      'The Amazon Echo Plus is a smart speaker with built-in Alexa voice control. It features premium sound quality and serves as a hub for controlling smart home devices.',
    'category': 'Accessories',
    'price': 9399,
    'imageUrl': '/products/dj-099.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-100',
    'name': 'Apple Airpods',
    'description':
      'The Apple Airpods offer a seamless wireless audio experience. With easy pairing, high-quality sound, and Siri integration, they are perfect for on-the-go listening.',
    'category': 'Accessories',
    'price': 12219,
    'imageUrl': '/products/dj-100.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-101',
    'name': 'Apple AirPods Max Silver',
    'description':
      'The Apple AirPods Max in Silver are premium over-ear headphones with high-fidelity audio, adaptive EQ, and active noise cancellation. Experience immersive sound in style.',
    'category': 'Accessories',
    'price': 51699,
    'imageUrl': '/products/dj-101.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-102',
    'name': 'Apple Airpower Wireless Charger',
    'description':
      'The Apple AirPower Wireless Charger provides a convenient way to charge your compatible Apple devices wirelessly. Simply place your devices on the charging mat for effortless charging.',
    'category': 'Accessories',
    'price': 7519,
    'imageUrl': '/products/dj-102.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-103',
    'name': 'Apple HomePod Mini Cosmic Grey',
    'description':
      'The Apple HomePod Mini in Cosmic Grey is a compact smart speaker that delivers impressive audio and integrates seamlessly with the Apple ecosystem for a smart home experience.',
    'category': 'Accessories',
    'price': 9399,
    'imageUrl': '/products/dj-103.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-104',
    'name': 'Apple iPhone Charger',
    'description':
      'The Apple iPhone Charger is a high-quality charger designed for fast and efficient charging of your iPhone. Ensure your device stays powered up and ready to go.',
    'category': 'Accessories',
    'price': 1879,
    'imageUrl': '/products/dj-104.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-105',
    'name': 'Apple MagSafe Battery Pack',
    'description':
      'The Apple MagSafe Battery Pack is a portable and convenient way to add extra battery life to your MagSafe-compatible iPhone. Attach it magnetically for a secure connection.',
    'category': 'Accessories',
    'price': 9399,
    'imageUrl': '/products/dj-105.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-106',
    'name': 'Apple Watch Series 4 Gold',
    'description':
      'The Apple Watch Series 4 in Gold is a stylish and advanced smartwatch with features like heart rate monitoring, fitness tracking, and a beautiful Retina display.',
    'category': 'Accessories',
    'price': 32899,
    'imageUrl': '/products/dj-106.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-107',
    'name': 'Beats Flex Wireless Earphones',
    'description':
      'The Beats Flex Wireless Earphones offer a comfortable and versatile audio experience. With magnetic earbuds and up to 12 hours of battery life, they are ideal for everyday use.',
    'category': 'Accessories',
    'price': 4699,
    'imageUrl': '/products/dj-107.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-108',
    'name': 'iPhone 12 Silicone Case with MagSafe Plum',
    'description':
      'The iPhone 12 Silicone Case with MagSafe in Plum is a stylish and protective case designed for the iPhone 12. It features MagSafe technology for easy attachment of accessories.',
    'category': 'Accessories',
    'price': 2819,
    'imageUrl': '/products/dj-108.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-109',
    'name': 'Monopod',
    'description':
      'The Monopod is a versatile camera accessory for stable and adjustable shooting. Perfect for capturing selfies, group photos, and videos with ease.',
    'category': 'Accessories',
    'price': 1879,
    'imageUrl': '/products/dj-109.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-110',
    'name': 'Selfie Lamp with iPhone',
    'description':
      'The Selfie Lamp with iPhone is a portable and adjustable LED light designed to enhance your selfies and video calls. Attach it to your iPhone for well-lit photos.',
    'category': 'Accessories',
    'price': 1409,
    'imageUrl': '/products/dj-110.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-111',
    'name': 'Selfie Stick Monopod',
    'description':
      'The Selfie Stick Monopod is a extendable and foldable device for capturing the perfect selfie or group photo. Compatible with smartphones and cameras.',
    'category': 'Accessories',
    'price': 1221,
    'imageUrl': '/products/dj-111.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-112',
    'name': 'TV Studio Camera Pedestal',
    'description':
      'The TV Studio Camera Pedestal is a professional-grade camera support system for smooth and precise camera movements in a studio setting. Ideal for broadcast and production.',
    'category': 'Accessories',
    'price': 46999,
    'imageUrl': '/products/dj-112.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-113',
    'name': 'Generic Motorcycle',
    'description':
      'The Generic Motorcycle is a versatile and reliable bike suitable for various riding preferences. With a balanced design, it provides a comfortable and efficient riding experience.',
    'category': 'Motorcycles',
    'price': 375999,
    'imageUrl': '/products/dj-113.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-114',
    'name': 'Kawasaki Z800',
    'description':
      "The Kawasaki Z800 is a powerful and agile sportbike known for its striking design and performance. It's equipped with advanced features, making it a favorite among motorcycle enthusiasts.",
    'category': 'Motorcycles',
    'price': 845999,
    'imageUrl': '/products/dj-114.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-115',
    'name': 'MotoGP CI.H1',
    'description':
      'The MotoGP CI.H1 is a high-performance motorcycle inspired by MotoGP racing technology. It offers cutting-edge features and precision engineering for an exhilarating riding experience.',
    'category': 'Motorcycles',
    'price': 1409999,
    'imageUrl': '/products/dj-115.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-116',
    'name': 'Scooter Motorcycle',
    'description':
      'The Scooter Motorcycle is a practical and fuel-efficient bike ideal for urban commuting. It features a step-through design and user-friendly controls for easy maneuverability.',
    'category': 'Motorcycles',
    'price': 281999,
    'imageUrl': '/products/dj-116.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-117',
    'name': 'Sportbike Motorcycle',
    'description':
      "The Sportbike Motorcycle is designed for speed and agility, with a sleek and aerodynamic profile. It's suitable for riders looking for a dynamic and thrilling riding experience.",
    'category': 'Motorcycles',
    'price': 704999,
    'imageUrl': '/products/dj-117.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-121',
    'name': 'iPhone 5s',
    'description':
      "The iPhone 5s is a classic smartphone known for its compact design and advanced features during its release. While it's an older model, it still provides a reliable user experience.",
    'category': 'Smartphones',
    'price': 18799,
    'imageUrl': '/products/dj-121.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-122',
    'name': 'iPhone 6',
    'description':
      'The iPhone 6 is a stylish and capable smartphone with a larger display and improved performance. It introduced new features and design elements, making it a popular choice in its time.',
    'category': 'Smartphones',
    'price': 28199,
    'imageUrl': '/products/dj-122.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-123',
    'name': 'iPhone 13 Pro',
    'description':
      'The iPhone 13 Pro is a cutting-edge smartphone with a powerful camera system, high-performance chip, and stunning display. It offers advanced features for users who demand top-notch technology.',
    'category': 'Smartphones',
    'price': 103399,
    'imageUrl': '/products/dj-123.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-124',
    'name': 'iPhone X',
    'description':
      'The iPhone X is a flagship smartphone featuring a bezel-less OLED display, facial recognition technology (Face ID), and impressive performance. It represents a milestone in iPhone design and innovation.',
    'category': 'Smartphones',
    'price': 84599,
    'imageUrl': '/products/dj-124.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-125',
    'name': 'Oppo A57',
    'description':
      'The Oppo A57 is a mid-range smartphone known for its sleek design and capable features. It offers a balance of performance and affordability, making it a popular choice.',
    'category': 'Smartphones',
    'price': 23499,
    'imageUrl': '/products/dj-125.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-126',
    'name': 'Oppo F19 Pro Plus',
    'description':
      'The Oppo F19 Pro Plus is a feature-rich smartphone with a focus on camera capabilities. It boasts advanced photography features and a powerful performance for a premium user experience.',
    'category': 'Smartphones',
    'price': 37599,
    'imageUrl': '/products/dj-126.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-127',
    'name': 'Oppo K1',
    'description':
      'The Oppo K1 series offers a range of smartphones with various features and specifications. Known for their stylish design and reliable performance, the Oppo K1 series caters to diverse user preferences.',
    'category': 'Smartphones',
    'price': 28199,
    'imageUrl': '/products/dj-127.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-128',
    'name': 'Realme C35',
    'description':
      'The Realme C35 is a budget-friendly smartphone with a focus on providing essential features for everyday use. It offers a reliable performance and user-friendly experience.',
    'category': 'Smartphones',
    'price': 14099,
    'imageUrl': '/products/dj-128.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-129',
    'name': 'Realme X',
    'description':
      'The Realme X is a mid-range smartphone known for its sleek design and impressive display. It offers a good balance of performance and camera capabilities for users seeking a quality device.',
    'category': 'Smartphones',
    'price': 28199,
    'imageUrl': '/products/dj-129.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-130',
    'name': 'Realme XT',
    'description':
      'The Realme XT is a feature-rich smartphone with a focus on camera technology. It comes equipped with advanced camera sensors, delivering high-quality photos and videos for photography enthusiasts.',
    'category': 'Smartphones',
    'price': 32899,
    'imageUrl': '/products/dj-130.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-131',
    'name': 'Samsung Galaxy S7',
    'description':
      'The Samsung Galaxy S7 is a flagship smartphone known for its sleek design and advanced features. It features a high-resolution display, powerful camera, and robust performance.',
    'category': 'Smartphones',
    'price': 28199,
    'imageUrl': '/products/dj-131.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-132',
    'name': 'Samsung Galaxy S8',
    'description':
      'The Samsung Galaxy S8 is a premium smartphone with an Infinity Display, offering a stunning visual experience. It boasts advanced camera capabilities and cutting-edge technology.',
    'category': 'Smartphones',
    'price': 46999,
    'imageUrl': '/products/dj-132.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-133',
    'name': 'Samsung Galaxy S10',
    'description':
      'The Samsung Galaxy S10 is a flagship device featuring a dynamic AMOLED display, versatile camera system, and powerful performance. It represents innovation and excellence in smartphone technology.',
    'category': 'Smartphones',
    'price': 65799,
    'imageUrl': '/products/dj-133.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-134',
    'name': 'Vivo S1',
    'description':
      'The Vivo S1 is a stylish and mid-range smartphone offering a blend of design and performance. It features a vibrant display, capable camera system, and reliable functionality.',
    'category': 'Smartphones',
    'price': 23499,
    'imageUrl': '/products/dj-134.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-135',
    'name': 'Vivo V9',
    'description':
      'The Vivo V9 is a smartphone known for its sleek design and emphasis on capturing high-quality selfies. It features a notch display, dual-camera setup, and a modern design.',
    'category': 'Smartphones',
    'price': 28199,
    'imageUrl': '/products/dj-135.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-136',
    'name': 'Vivo X21',
    'description':
      'The Vivo X21 is a premium smartphone with a focus on cutting-edge technology. It features an in-display fingerprint sensor, a high-resolution display, and advanced camera capabilities.',
    'category': 'Smartphones',
    'price': 46999,
    'imageUrl': '/products/dj-136.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-159',
    'name': 'iPad Mini 2021 Starlight',
    'description':
      'The iPad Mini 2021 in Starlight is a compact and powerful tablet from Apple. Featuring a stunning Retina display, powerful A-series chip, and a sleek design, it offers a premium tablet experience.',
    'category': 'Tablets',
    'price': 46999,
    'imageUrl': '/products/dj-159.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-160',
    'name': 'Samsung Galaxy Tab S8 Plus Grey',
    'description':
      "The Samsung Galaxy Tab S8 Plus in Grey is a high-performance Android tablet by Samsung. With a large AMOLED display, powerful processor, and S Pen support, it's ideal for productivity and entertainment.",
    'category': 'Tablets',
    'price': 56399,
    'imageUrl': '/products/dj-160.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-161',
    'name': 'Samsung Galaxy Tab White',
    'description':
      'The Samsung Galaxy Tab in White is a sleek and versatile Android tablet. With a vibrant display, long-lasting battery, and a range of features, it offers a great user experience for various tasks.',
    'category': 'Tablets',
    'price': 32899,
    'imageUrl': '/products/dj-161.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-167',
    'name': '300 Touring',
    'description':
      'The 300 Touring is a stylish and comfortable sedan, known for its luxurious features and smooth performance.',
    'category': 'Vehicles',
    'price': 2725999,
    'imageUrl': '/products/dj-167.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-168',
    'name': 'Charger SXT RWD',
    'description':
      'The Charger SXT RWD is a powerful and sporty rear-wheel-drive sedan, offering a blend of performance and practicality.',
    'category': 'Vehicles',
    'price': 3101999,
    'imageUrl': '/products/dj-168.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-169',
    'name': 'Dodge Hornet GT Plus',
    'description':
      'The Dodge Hornet GT Plus is a compact and agile hatchback, perfect for urban driving with a touch of sportiness.',
    'category': 'Vehicles',
    'price': 2349999,
    'imageUrl': '/products/dj-169.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-170',
    'name': 'Durango SXT RWD',
    'description':
      'The Durango SXT RWD is a spacious and versatile SUV, known for its strong performance and family-friendly features.',
    'category': 'Vehicles',
    'price': 3477999,
    'imageUrl': '/products/dj-170.webp',
    'sourceUrl': '',
  },
  {
    'id': 'dj-171',
    'name': 'Pacifica Touring',
    'description':
      'The Pacifica Touring is a stylish and well-equipped minivan, offering comfort and convenience for family journeys.',
    'category': 'Vehicles',
    'price': 3007999,
    'imageUrl': '/products/dj-171.webp',
    'sourceUrl': '',
  },
];
