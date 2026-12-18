import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seed for Protein Shack...');

  // 1. Clean up existing data in correct relational dependency order
  await prisma.review.deleteMany();
  await prisma.orderStatusLog.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  await prisma.voucher.deleteMany();
  await prisma.siteSetting.deleteMany();

  // 2. Hash Passwords
  const adminPassword = await bcrypt.hash('Admin123!', 10);
  const memberPassword = await bcrypt.hash('Member123!', 10);

  // 3. Seed 5 Users: 2 Admins + 3 Members (Cantonese & Western mix)
  // Admin 1
  const admin1 = await prisma.user.create({
    data: {
      name: 'Chief Executive Admin',
      email: 'admin@prosha.com',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+6281199887766',
    },
  });

  // Admin 2
  const admin2 = await prisma.user.create({
    data: {
      name: 'Protena Super Admin',
      email: 'protena@prosha.com',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+6281100011122',
    },
  });

  // Member 1 (Cantonese)
  const member1 = await prisma.user.create({
    data: {
      name: 'Alan Chan Siu-Chung',
      email: 'alan.chan@prosha.com',
      password: memberPassword,
      role: 'MEMBER',
      phone: '+6281211112222',
    },
  });

  // Member 2 (Western)
  const member2 = await prisma.user.create({
    data: {
      name: 'Charlotte Davies',
      email: 'charlotte.davies@prosha.com',
      password: memberPassword,
      role: 'MEMBER',
      phone: '+6281233334444',
    },
  });

  // Member 3 (Western & Cantonese Blend)
  const member3 = await prisma.user.create({
    data: {
      name: 'Brandon Leung Ho-Hin',
      email: 'brandon.leung@prosha.com',
      password: memberPassword,
      role: 'MEMBER',
      phone: '+6281255556666',
    },
  });

  console.log('✅ 5 Users seeded: admin@prosha.com, protena@prosha.com, and 3 members (Alan Chan, Charlotte Davies, Brandon Leung).');

  // 4. Seed 5 Addresses: 2 users have 2 addresses each, 1 user has 1 address (Total: 5 addresses)
  // User 1 (Alan Chan) - 2 Addresses
  const addr1 = await prisma.address.create({
    data: {
      userId: member1.id,
      label: 'Apartment Senopati (Utama)',
      recipientName: 'Alan Chan Siu-Chung',
      phone: '+6281211112222',
      streetAddress: 'District 8 Senopati, Tower Infinity Lt. 28 No. 28B',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12190',
      isDefault: true,
    },
  });

  const addr2 = await prisma.address.create({
    data: {
      userId: member1.id,
      label: 'SCBD Office',
      recipientName: 'Alan Chan (Prosha Trading)',
      phone: '+6281211112222',
      streetAddress: 'Pacific Century Place SCBD Lt. 19, Jl. Jend. Sudirman Kav 52-53',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12190',
      isDefault: false,
    },
  });

  // User 2 (Charlotte Davies) - 2 Addresses
  const addr3 = await prisma.address.create({
    data: {
      userId: member2.id,
      label: 'Canggu Villa (Utama)',
      recipientName: 'Charlotte Davies',
      phone: '+6281233334444',
      streetAddress: 'Jl. Pantai Batu Bolong No. 42B, Canggu',
      district: 'Kuta Utara',
      city: 'Badung',
      province: 'Bali',
      postalCode: '80351',
      isDefault: true,
    },
  });

  const addr4 = await prisma.address.create({
    data: {
      userId: member2.id,
      label: 'CrossFit Camp Bali',
      recipientName: 'Coach Charlotte',
      phone: '+6281233334444',
      streetAddress: 'Jl. Raya Semat No. 18, Berawa',
      district: 'Kuta Utara',
      city: 'Badung',
      province: 'Bali',
      postalCode: '80361',
      isDefault: false,
    },
  });

  // User 3 (Brandon Leung) - 1 Address
  const addr5 = await prisma.address.create({
    data: {
      userId: member3.id,
      label: 'Home Menteng (Utama)',
      recipientName: 'Brandon Leung Ho-Hin',
      phone: '+6281255556666',
      streetAddress: 'Jl. Teuku Umar No. 12, Menteng',
      district: 'Menteng',
      city: 'Jakarta Pusat',
      province: 'DKI Jakarta',
      postalCode: '10350',
      isDefault: true,
    },
  });

  console.log('✅ 5 Addresses seeded: Alan (2), Charlotte (2), Brandon (1).');

  // 5. Seed 6 Categories
  const catProtein = await prisma.category.create({
    data: {
      name: 'Protein & Muscle Building',
      slug: 'protein-muscle-building',
      description: 'Whey Isolate, Casein, Plant-Based, Mass Gainer untuk pertumbuhan massa otot maksimal.',
      icon: 'Dumbbell',
    },
  });

  const catSupplements = await prisma.category.create({
    data: {
      name: 'Performance Supplements',
      slug: 'performance-supplements',
      description: 'Creatine, Pre-Workout, Intra-Workout untuk ledakan tenaga & performa latihan.',
      icon: 'Zap',
    },
  });

  const catSnacks = await prisma.category.create({
    data: {
      name: 'Healthy Snacks & Energy',
      slug: 'healthy-snacks-energy',
      description: 'Artisanal Protein Cookies, Protein Bars, and Low-Sugar nut spreads.',
      icon: 'Cookie',
    },
  });

  const catWellness = await prisma.category.create({
    data: {
      name: 'Vitamins & Wellness',
      slug: 'vitamins-wellness',
      description: 'Multivitamin harian, Omega-3, ZMA untuk vitalitas atlet dan pemulihan imun.',
      icon: 'HeartPulse',
    },
  });

  const catHydration = await prisma.category.create({
    data: {
      name: 'Hydration & Recovery',
      slug: 'hydration-recovery',
      description: 'Elektrolit murni dan recovery blend penunjang rehidrasi instan.',
      icon: 'Droplets',
    },
  });

  const catAccessories = await prisma.category.create({
    data: {
      name: 'Gym Accessories',
      slug: 'gym-accessories',
      description: 'Stainless steel shaker, heavy duty straps, dan perlengkapan fitness.',
      icon: 'ShieldCheck',
    },
  });

  console.log('✅ 6 Categories seeded.');

  // 6. Seed 13 Products (Min 1-2 per category, 5 delicious protein cookies)
  // Category 1: Protein & Muscle Building (2 Products)
  const prodWhey = await prisma.product.create({
    data: {
      name: 'Apex 100% Hydrolyzed Whey Isolate (2 kg)',
      slug: 'apex-hydrolyzed-whey-isolate',
      brand: 'Protein Shack Labs',
      subCategory: 'Whey Isolate',
      description: 'Formula isolat protein murni mikrofiltrasi suhu dingin. Cepat serap, bebas laktosa, dan menghasilkan sintesis protein otot instan pasca-latihan intens.',
      specifications: '27g Protein, 6.2g BCAA, 0g Fat, DigeZyme® Multi-Enzyme Complex',
      price: 890000,
      compareAtPrice: 1050000,
      stock: 120,
      image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&q=80&w=800',
      gallery: [
        'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&q=80&w=800',
      ],
      isFeatured: true,
      isBestSeller: true,
      badgeText: 'BEST SELLER',
      servingSize: '1 Scoop (30g)',
      servingsPerContainer: 66,
      weight: '2 kg (4.4 lbs)',
      flavor: 'Vanilla Bean Gelato',
      goalCollection: 'Muscle Building',
      protein: 27.0,
      carbs: 1.0,
      fat: 0.2,
      calories: 114,
      sugar: 0.0,
      dietaryTags: 'Lactose Free, Zero Sugar, Instantized',
      categoryId: catProtein.id,
    },
  });

  const prodCasein = await prisma.product.create({
    data: {
      name: 'Nocturnal Slow-Release Micellar Casein (1.8 kg)',
      slug: 'nocturnal-micellar-casein',
      brand: 'Protein Shack Labs',
      subCategory: 'Casein Protein',
      description: 'Protein micellar casein murni dengan pelepasan asam amino lambat hingga 8 jam untuk mencegah katabolisme otot saat tidur malam.',
      specifications: '25g Slow-Release Protein, 5g Glutamine, Creamy Pudding Texture',
      price: 780000,
      compareAtPrice: 920000,
      stock: 60,
      image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&q=80&w=800',
      servingSize: '1 Scoop (32g)',
      servingsPerContainer: 56,
      weight: '1.8 kg (4 lbs)',
      flavor: 'Swiss Dark Chocolate',
      goalCollection: 'Recovery Essentials',
      protein: 25.0,
      carbs: 2.0,
      fat: 1.0,
      calories: 120,
      sugar: 0.5,
      dietaryTags: 'Overnight Recovery, High Calcium',
      categoryId: catProtein.id,
    },
  });

  // Category 2: Performance Supplements (2 Products)
  const prodCreatine = await prisma.product.create({
    data: {
      name: 'Creapure® Ultra-Pure Creatine Monohydrate (300g)',
      slug: 'creapure-ultra-pure-creatine',
      brand: 'Protein Shack Labs',
      subCategory: 'Creatine Monohydrate',
      description: '100% Creapure® asal Jerman dengan tingkat kemurnian 99.99%. Meningkatkan kekuatan maksimal, daya ledak ATP, dan volumisasi sel otot.',
      specifications: '5g Pure Creapure per serving, Mesh 200 Ultra-Micronized',
      price: 320000,
      compareAtPrice: 380000,
      stock: 95,
      image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&q=80&w=800',
      isFeatured: true,
      badgeText: '99.99% PURE',
      servingSize: '1 Scoop (5g)',
      servingsPerContainer: 60,
      weight: '300g',
      flavor: 'Unflavored Pure',
      goalCollection: 'Muscle Building',
      protein: 0.0,
      carbs: 0.0,
      fat: 0.0,
      calories: 0,
      sugar: 0.0,
      dietaryTags: 'Unflavored, Vegan, Creapure Certified',
      categoryId: catSupplements.id,
    },
  });

  const prodPwo = await prisma.product.create({
    data: {
      name: 'Ignition Nitric Oxide Pre-Workout (420g)',
      slug: 'ignition-nitric-oxide-pwo',
      brand: 'Protein Shack Labs',
      subCategory: 'Pre-Workout (PWO)',
      description: 'Ledakan pump otot dan fokus laser dengan formula 6000mg L-Citrulline, 3200mg Beta-Alanine, dan 250mg Natural Anhydrous Caffeine.',
      price: 435000,
      compareAtPrice: 510000,
      stock: 75,
      image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&q=80&w=800',
      servingSize: '1 Scoop (14g)',
      servingsPerContainer: 30,
      weight: '420g',
      flavor: 'Sour Electric Blue Raspberry',
      goalCollection: 'Pre-Workout Essentials',
      protein: 0.0,
      carbs: 1.0,
      fat: 0.0,
      calories: 5,
      sugar: 0.0,
      dietaryTags: 'Clinical Dose, Laser Focus, Crazy Pump',
      categoryId: catSupplements.id,
    },
  });

  // Category 3: Healthy Snacks & Energy (5 Cookie Varieties)
  const prodCookie1 = await prisma.product.create({
    data: {
      name: 'Triple Chocolate Chunk Protein Cookie (90g)',
      slug: 'triple-chocolate-chunk-cookie',
      brand: 'Protein Shack Bakery',
      subCategory: 'Protein Cookies',
      description: 'Kue kering protein rasa cokelat Belgia murni dengan lelehan cokelat chunk tebal di setiap gigitan. Praktis, bernutrisi, dan siap santap.',
      specifications: '30g Protein, 0g Added Cane Sugar, 100% Grass-Fed Whey Isolate',
      price: 45000,
      compareAtPrice: 55000,
      stock: 80,
      image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&q=80&w=800',
      isFeatured: true,
      isBestSeller: true,
      badgeText: 'FAVORITE',
      servingSize: '1 Cookie (90g)',
      servingsPerContainer: 1,
      weight: '90g',
      flavor: 'Dark Belgian Chunk',
      goalCollection: 'Healthy Daily Routine',
      protein: 30.0,
      carbs: 22.0,
      fat: 6.5,
      calories: 275,
      sugar: 2.0,
      dietaryTags: 'High Protein, Ready to Eat, Low Sugar',
      categoryId: catSnacks.id,
    },
  });

  const prodCookie2 = await prisma.product.create({
    data: {
      name: 'Salted Caramel Crunch Protein Cookie (90g)',
      slug: 'salted-caramel-crunch-cookie',
      brand: 'Protein Shack Bakery',
      subCategory: 'Protein Cookies',
      description: 'Perpaduan manis karamel gurih dengan taburan garam laut Himalaya dan butiran almond panggang renyah.',
      specifications: '28g Protein, Sea Salt Flakes, Whey Isolate Infused',
      price: 45000,
      compareAtPrice: 55000,
      stock: 65,
      image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&q=80&w=800',
      isFeatured: true,
      badgeText: 'CRUNCHY',
      servingSize: '1 Cookie (90g)',
      servingsPerContainer: 1,
      weight: '90g',
      flavor: 'Salted Caramel',
      goalCollection: 'Healthy Daily Routine',
      protein: 28.0,
      carbs: 23.0,
      fat: 7.0,
      calories: 280,
      sugar: 2.5,
      dietaryTags: 'High Protein, Himalayan Salt',
      categoryId: catSnacks.id,
    },
  });

  const prodCookie3 = await prisma.product.create({
    data: {
      name: 'Peanut Butter Cream Protein Cookie (95g)',
      slug: 'peanut-butter-cream-cookie',
      brand: 'Protein Shack Bakery',
      subCategory: 'Protein Cookies',
      description: 'Isian selai kacang panggang alami yang lembut dan gurih tanpa minyak kelapa sawit.',
      specifications: '32g Protein, 100% Real Roasted Peanuts',
      price: 48000,
      compareAtPrice: 58000,
      stock: 70,
      image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&q=80&w=800',
      isFeatured: false,
      badgeText: 'HIGH PROTEIN',
      servingSize: '1 Cookie (95g)',
      servingsPerContainer: 1,
      weight: '95g',
      flavor: 'Roasted Peanut Butter',
      goalCollection: 'Muscle Building',
      protein: 32.0,
      carbs: 20.0,
      fat: 8.5,
      calories: 295,
      sugar: 1.8,
      dietaryTags: 'Palm Oil Free, High Protein',
      categoryId: catSnacks.id,
    },
  });

  const prodCookie4 = await prisma.product.create({
    data: {
      name: 'Double Fudge Brownie Protein Cookie (90g)',
      slug: 'double-fudge-brownie-cookie',
      brand: 'Protein Shack Bakery',
      subCategory: 'Protein Cookies',
      description: 'Tekstur fudgy pekat mirip kue brownies hangat dengan lelehan kakao Belanda premium.',
      specifications: '30g Protein, Premium Dutch Cocoa, Low Net Carbs',
      price: 45000,
      compareAtPrice: 55000,
      stock: 55,
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=800',
      badgeText: 'FUDGY',
      servingSize: '1 Cookie (90g)',
      servingsPerContainer: 1,
      weight: '90g',
      flavor: 'Dutch Dark Fudge',
      goalCollection: 'Healthy Daily Routine',
      protein: 30.0,
      carbs: 21.0,
      fat: 6.8,
      calories: 270,
      sugar: 2.0,
      dietaryTags: 'Keto Friendly, High Fiber',
      categoryId: catSnacks.id,
    },
  });

  const prodCookie5 = await prisma.product.create({
    data: {
      name: 'White Chocolate Macadamia Protein Cookie (90g)',
      slug: 'white-chocolate-macadamia-cookie',
      brand: 'Protein Shack Bakery',
      subCategory: 'Protein Cookies',
      description: 'Kacang makadamia renyah berpadu dengan cokelat putih lembut rendah gula.',
      specifications: '27g Protein, Roasted Macadamia Nuts',
      price: 49000,
      compareAtPrice: 60000,
      stock: 50,
      image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&q=80&w=800',
      badgeText: 'PREMIUM',
      servingSize: '1 Cookie (90g)',
      servingsPerContainer: 1,
      weight: '90g',
      flavor: 'White Choc Macadamia',
      goalCollection: 'On-the-Go Nutrition',
      protein: 27.0,
      carbs: 24.0,
      fat: 7.5,
      calories: 285,
      sugar: 3.0,
      dietaryTags: 'Real Macadamia, High Protein',
      categoryId: catSnacks.id,
    },
  });

  // Category 4: Vitamins & Wellness (2 Products)
  const prodMulti = await prisma.product.create({
    data: {
      name: 'Elite Athlete High-Potency Multivitamin (90 Tablets)',
      slug: 'elite-athlete-multivitamin',
      brand: 'Protein Shack Labs',
      subCategory: 'Multivitamin',
      description: 'Spektrum lengkap 24 mikronutrien esensial, mineral chelated bersertifikat, dan antioksidan penunjang daya tahan tubuh saat beban latihan tinggi.',
      specifications: '100% Chelated Zinc & Magnesium, Vitamin D3 2000IU, B-Complex',
      price: 245000,
      compareAtPrice: 295000,
      stock: 90,
      image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=800',
      servingSize: '1 Tablet',
      servingsPerContainer: 90,
      weight: '120g',
      flavor: 'Coated Unflavored',
      goalCollection: 'Healthy Daily Routine',
      dietaryTags: 'Immune Defense, Bioavailable, 90 Days Supply',
      categoryId: catWellness.id,
    },
  });

  const prodOmega = await prisma.product.create({
    data: {
      name: 'Wild Deep-Sea Omega-3 Ultra Pure (120 Softgels)',
      slug: 'wild-deep-sea-omega-3',
      brand: 'Protein Shack Labs',
      subCategory: 'Omega-3',
      description: 'Minyak ikan laut dalam terdistilasi molekuler. Rasio tinggi 800mg EPA / 400mg DHA untuk kesehatan sendi, fungsi jantung, dan pemulihan peradangan otot.',
      specifications: '1200mg Total Omega-3, Enteric Coated (No Fishy Burps)',
      price: 295000,
      compareAtPrice: 360000,
      stock: 85,
      image: 'https://images.unsplash.com/photo-1577401239170-897942555fb3?auto=format&fit=crop&q=80&w=800',
      servingSize: '2 Softgels',
      servingsPerContainer: 60,
      weight: '180g',
      flavor: 'Natural Lemon Infused',
      goalCollection: 'Healthy Daily Routine',
      dietaryTags: 'Mercury Tested, High EPA/DHA',
      categoryId: catWellness.id,
    },
  });

  // Category 5: Hydration & Recovery (2 Products)
  const prodElectrolyte = await prisma.product.create({
    data: {
      name: 'HydraPeak Cellular Electrolyte Stick Pack (Box of 30)',
      slug: 'hydrapeak-cellular-electrolyte-blend',
      brand: 'Protein Shack Labs',
      subCategory: 'Electrolyte Powders',
      description: 'Rasio elektrolit seimbang (Natrium, Kalium, Magnesium Bisglisinat, Kalsium) dengan air kelapa kristal organik untuk rehidrasi sel otot cepat.',
      price: 275000,
      compareAtPrice: 325000,
      stock: 60,
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800',
      badgeText: 'HYDRATION',
      servingSize: '1 Sachet (7g)',
      servingsPerContainer: 30,
      weight: '210g',
      flavor: 'Crisp Lemon Lime',
      goalCollection: 'Recovery Essentials',
      protein: 0.0,
      carbs: 2.0,
      fat: 0.0,
      calories: 8,
      sugar: 0.0,
      dietaryTags: 'Keto Friendly, Zero Artificial Sweeteners',
      categoryId: catHydration.id,
    },
  });

  const prodBcaa = await prisma.product.create({
    data: {
      name: 'Rapid Recovery Fermented BCAA 2:1:1 (400g)',
      slug: 'rapid-recovery-bcaa-instant',
      brand: 'Protein Shack Labs',
      subCategory: 'Recovery Protein Blends',
      description: 'BCAA fermentasi vegan instan dengan rasio klinis 2:1:1 (Leusin, Isoleusin, Valin) plus L-Glutamin untuk mencegah kelelahan otot intra-latihan.',
      price: 365000,
      compareAtPrice: 420000,
      stock: 70,
      image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&q=80&w=800',
      servingSize: '1 Scoop (10g)',
      servingsPerContainer: 40,
      weight: '400g',
      flavor: 'Wild Watermelon Ice',
      goalCollection: 'Recovery Essentials',
      dietaryTags: 'Vegan Fermented, Zero Sugar, Instant Dissolve',
      categoryId: catHydration.id,
    },
  });

  // Category 6: Gym Accessories (2 Products)
  const prodStraps = await prisma.product.create({
    data: {
      name: 'Iron Grip Padded Neoprene Lifting Straps',
      slug: 'iron-grip-lifting-straps',
      brand: 'Iron Shack Gear',
      subCategory: 'Lifting Straps',
      description: 'Lifting straps katun tebal grade militer dengan bantalan neoprene tebal 5mm untuk cengkeraman deadlift maksimal dan proteksi pergelangan tangan.',
      price: 135000,
      compareAtPrice: 175000,
      stock: 140,
      image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&q=80&w=800',
      servingSize: '1 Pair',
      weight: '150g',
      flavor: 'Tactical Matte Black',
      goalCollection: 'Gym Starter Kit',
      dietaryTags: 'Reinforced Stitching, Heavy Duty 500kg Load',
      categoryId: catAccessories.id,
    },
  });

  const prodShaker = await prisma.product.create({
    data: {
      name: 'ShackPro Insulated Stainless Steel Shaker (750ml)',
      slug: 'shackpro-stainless-steel-shaker',
      brand: 'Iron Shack Gear',
      subCategory: 'Protein Shaker & Blender Bottle',
      description: 'Botol shaker baja tahan karat berdinding ganda (Double-Wall Vacuum). Menjaga minuman dingin hingga 24 jam tanpa bau plastik selamanya.',
      price: 215000,
      compareAtPrice: 265000,
      stock: 110,
      image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800',
      servingSize: '1 Bottle (750ml)',
      weight: '380g',
      flavor: 'Matte Gunmetal Grey',
      goalCollection: 'Gym Starter Kit',
      dietaryTags: 'BPA Free, 24h Cold Retention, Odor Resistant',
      categoryId: catAccessories.id,
    },
  });

  console.log('✅ 13 Ready-Made Products seeded across all 6 categories (satisfies minimal 7-10 products & 1-2 per category).');

  // 7. Seed Cart & CartItems (2 Carts with items)
  const cart1 = await prisma.cart.create({
    data: {
      userId: member1.id,
      items: {
        create: [
          {
            productId: prodWhey.id,
            quantity: 1,
            packType: 'single',
          },
          {
            productId: prodCookie1.id,
            quantity: 3,
            packType: 'single',
          },
        ],
      },
    },
  });

  const cart2 = await prisma.cart.create({
    data: {
      userId: member2.id,
      items: {
        create: [
          {
            productId: prodElectrolyte.id,
            quantity: 2,
            packType: 'single',
          },
        ],
      },
    },
  });

  console.log('✅ 2 Carts & CartItems seeded.');

  // 8. Seed Orders & OrderItems (2 Orders with Address Snapshotting)
  // Order 1 (Alan Chan)
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20261025-001',
      trackingToken: 'TRK-PROSHA-ALAN-01',
      userId: member1.id,
      recipientName: 'Alan Chan Siu-Chung',
      recipientPhone: '+6281211112222',
      recipientEmail: 'alan.chan@prosha.com',
      shippingAddress: 'District 8 Senopati, Tower Infinity Lt. 28 No. 28B',
      district: 'Kebayoran Baru',
      city: 'Jakarta Selatan',
      province: 'DKI Jakarta',
      postalCode: '12190',
      courierName: 'JNE Regular',
      trackingNumber: 'JNE-88291039401',
      status: 'PROCESSING',
      paymentStatus: 'PAID',
      subtotal: 935000,
      shippingCost: 0, // Free shipping above 200k
      discount: 0,
      total: 935000,
      totalAmount: 935000,
      notes: 'Tolong packing rapi dengan bubble wrap tebal.',
      items: {
        create: [
          {
            productId: prodWhey.id,
            productName: prodWhey.name,
            productImage: prodWhey.image,
            quantity: 1,
            price: 890000,
            packType: 'single',
          },
          {
            productId: prodCookie1.id,
            productName: prodCookie1.name,
            productImage: prodCookie1.image,
            quantity: 1,
            price: 45000,
            packType: 'single',
          },
        ],
      },
    },
  });

  // Order 2 (Charlotte Davies)
  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'ORD-20261025-002',
      trackingToken: 'TRK-PROSHA-CHAR-02',
      userId: member2.id,
      recipientName: 'Charlotte Davies',
      recipientPhone: '+6281233334444',
      recipientEmail: 'charlotte.davies@prosha.com',
      shippingAddress: 'Jl. Pantai Batu Bolong No. 42B, Canggu',
      district: 'Kuta Utara',
      city: 'Badung',
      province: 'Bali',
      postalCode: '80351',
      courierName: 'JNE YES (Express)',
      trackingNumber: 'JNE-99482710481',
      status: 'COMPLETED',
      paymentStatus: 'PAID',
      subtotal: 275000,
      shippingCost: 15000,
      discount: 25000,
      total: 265000,
      totalAmount: 265000,
      notes: 'Titip di security pos vila jika tidak ada orang.',
      items: {
        create: [
          {
            productId: prodElectrolyte.id,
            productName: prodElectrolyte.name,
            productImage: prodElectrolyte.image,
            quantity: 1,
            price: 275000,
            packType: 'single',
          },
        ],
      },
    },
  });

  console.log('✅ 2 Orders & OrderItems seeded.');

  // 9. Seed Transactions (2 Transactions for Payment Audit)
  await prisma.transaction.createMany({
    data: [
      {
        orderId: order1.id,
        gateway: 'MIDTRANS',
        gatewayRefId: 'MID-TX-20261025-9988',
        paymentType: 'qris',
        amount: 935000,
        status: 'PAID',
        rawWebhookData: {
          transaction_status: 'settlement',
          payment_type: 'qris',
          gross_amount: '935000.00',
          issuer: 'gopay',
        },
        paidAt: new Date(Date.now() - 3600000 * 4),
      },
      {
        orderId: order2.id,
        gateway: 'MIDTRANS',
        gatewayRefId: 'MID-TX-20261025-1122',
        paymentType: 'bca_va',
        amount: 265000,
        status: 'PAID',
        rawWebhookData: {
          transaction_status: 'settlement',
          payment_type: 'bank_transfer',
          bank: 'bca',
          gross_amount: '265000.00',
        },
        paidAt: new Date(Date.now() - 86400000 * 2),
      },
    ],
  });

  console.log('✅ 2 Transactions seeded.');

  // 10. Seed OrderStatusLogs (Audit Trail for Live Stepper)
  await prisma.orderStatusLog.createMany({
    data: [
      // Logs for Order 1
      {
        orderId: order1.id,
        status: 'PENDING_PAYMENT',
        notes: 'Menunggu pembayaran QRIS oleh pembeli.',
        changedBy: 'SYSTEM',
        createdAt: new Date(Date.now() - 3600000 * 5),
      },
      {
        orderId: order1.id,
        status: 'PAYMENT_VERIFIED',
        notes: 'Pembayaran QRIS Midtrans berhasil diverifikasi (Rp 935.000).',
        changedBy: 'PAYMENT_WEBHOOK',
        createdAt: new Date(Date.now() - 3600000 * 4),
      },
      {
        orderId: order1.id,
        status: 'PROCESSING',
        notes: 'Pesanan sedang disiapkan dan dicek oleh tim gudang Protein Shack.',
        changedBy: 'ADMIN',
        createdAt: new Date(Date.now() - 3600000 * 1),
      },
      // Logs for Order 2
      {
        orderId: order2.id,
        status: 'PENDING_PAYMENT',
        notes: 'Menunggu transfer BCA Virtual Account.',
        changedBy: 'SYSTEM',
        createdAt: new Date(Date.now() - 86400000 * 2 - 3600000),
      },
      {
        orderId: order2.id,
        status: 'PAYMENT_VERIFIED',
        notes: 'BCA VA Midtrans lunas terbayar.',
        changedBy: 'PAYMENT_WEBHOOK',
        createdAt: new Date(Date.now() - 86400000 * 2),
      },
      {
        orderId: order2.id,
        status: 'PACKING',
        notes: 'Pesanan dikemas dengan bubble wrap dan polymailer anti-air.',
        changedBy: 'ADMIN',
        createdAt: new Date(Date.now() - 86400000 * 1.5),
      },
      {
        orderId: order2.id,
        status: 'OUT_FOR_DELIVERY',
        notes: 'Paket diserahkan ke kurir JNE Express dengan resi JNE-99482710481.',
        changedBy: 'ADMIN',
        createdAt: new Date(Date.now() - 86400000),
      },
      {
        orderId: order2.id,
        status: 'COMPLETED',
        notes: 'Paket telah diterima dengan baik oleh Charlotte Davies.',
        changedBy: 'SYSTEM',
        createdAt: new Date(Date.now() - 3600000 * 2),
      },
    ],
  });

  console.log('✅ 8 OrderStatusLogs seeded for Live Stepper Timeline.');

  // 11. Seed Notifications (2 Notifications)
  await prisma.notification.createMany({
    data: [
      {
        userId: admin1.id,
        title: 'Pesanan Baru Masuk #ORD-20261025-001',
        message: 'Alan Chan Siu-Chung telah menyelesaikan pembayaran pesanan senilai Rp 935.000.',
        type: 'ORDER',
        linkUrl: `/admin/orders`,
        isRead: false,
      },
      {
        userId: member2.id,
        title: 'Pesanan Telah Tiba di Lokasi',
        message: 'Pesanan #ORD-20261025-002 telah berhasil diantarkan ke Canggu Villa.',
        type: 'ORDER',
        linkUrl: `/member/orders`,
        isRead: true,
      },
    ],
  });

  console.log('✅ 2 Notifications seeded.');

  // 12. Seed Reviews (3 Verified Buyer Reviews)
  await prisma.review.createMany({
    data: [
      {
        productId: prodCookie1.id,
        userId: member1.id,
        authorName: 'Alan Chan Siu-Chung',
        rating: 5,
        comment: 'Cookie protein terbaik! Tekstur fudgy pekat cokelatnya mantap, tidak chalky sama sekali, dan 30g protein sangat nendang setelah latihan.',
        isVerified: true,
      },
      {
        productId: prodWhey.id,
        userId: member1.id,
        authorName: 'Alan Chan Siu-Chung',
        rating: 5,
        comment: 'Sangat mudah larut hanya dengan shaker dingin. Bebas laktosa dan tidak membuat perut kembung.',
        isVerified: true,
      },
      {
        productId: prodElectrolyte.id,
        userId: member2.id,
        authorName: 'Charlotte Davies',
        rating: 5,
        comment: 'Refreshing lemon lime flavor! Perfect for Bali tropical heat and high-intensity training. No artificial chemical aftertaste.',
        isVerified: true,
      },
      {
        productId: prodCreatine.id,
        userId: member3.id,
        authorName: 'Brandon Leung Ho-Hin',
        rating: 5,
        comment: 'Creapure murni segel resmi. Efektif menambah power angkatan dalam 2 minggu tanpa retensi air di bawah kulit.',
        isVerified: true,
      },
    ],
  });

  console.log('✅ 4 Verified Reviews seeded.');

  // 13. Seed Vouchers (3 Vouchers)
  await prisma.voucher.createMany({
    data: [
      {
        code: 'PROSHA10',
        discountType: 'PERCENT',
        discountValue: 10,
        minSpend: 250000,
        maxDiscount: 100000,
        isActive: true,
      },
      {
        code: 'FREEONGKIR',
        discountType: 'FIXED',
        discountValue: 15000,
        minSpend: 150000,
        isActive: true,
      },
      {
        code: 'GAINS20',
        discountType: 'FIXED',
        discountValue: 20000,
        minSpend: 300000,
        isActive: true,
      },
    ],
  });

  console.log('✅ 3 Vouchers seeded.');

  // 14. Seed SiteSettings (3 Settings)
  await prisma.siteSetting.createMany({
    data: [
      {
        key: 'standard_shipping_fee',
        value: '15000',
        description: 'Biaya kirim flat reguler kurir se-Jabodetabek',
      },
      {
        key: 'free_shipping_threshold',
        value: '200000',
        description: 'Batas minimum belanja untuk mendapatkan gratis ongkir otomatis',
      },
      {
        key: 'brand_tagline',
        value: 'Fuel Your Gains',
        description: 'Tagline resmi Protein Shack Store',
      },
    ],
  });

  console.log('✅ 3 SiteSettings seeded.');
  console.log('🎉 Seeding successfully completed! Every table in schema has 1-2 or more rich seeders.');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
