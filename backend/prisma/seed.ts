import { PrismaClient, RoleName, DiscountType } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Memulai seeding data SmartMarket...');

  // 1. Seed Roles
  const adminRole = await prisma.role.upsert({
    where: { name: RoleName.ADMIN },
    update: {},
    create: {
      name: RoleName.ADMIN,
      description: 'Administrator sistem dengan wewenang penuh, analitik laba, dan approval PO',
    },
  });

  const kasirRole = await prisma.role.upsert({
    where: { name: RoleName.KASIR },
    update: {},
    create: {
      name: RoleName.KASIR,
      description: 'Staf kasir operasional Point of Sale (POS), scan barcode, dan cetak struk',
    },
  });

  const gudangRole = await prisma.role.upsert({
    where: { name: RoleName.GUDANG },
    update: {},
    create: {
      name: RoleName.GUDANG,
      description: 'Petugas logistik, pengadaan purchase order, penerimaan barang, dan stok',
    },
  });

  console.log('✅ Roles berhasil dibuat (ADMIN, KASIR, GUDANG)');

  // 2. Seed Users
  const defaultPassword = await bcrypt.hash('admin123', 10);
  const kasirPassword = await bcrypt.hash('kasir123', 10);
  const gudangPassword = await bcrypt.hash('gudang123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@minimarket.com' },
    update: {},
    create: {
      name: 'Bagas Afrizal (Owner)',
      email: 'admin@minimarket.com',
      password: defaultPassword,
      phone: '081234567890',
      roleId: adminRole.id,
    },
  });

  const kasir = await prisma.user.upsert({
    where: { email: 'kasir@minimarket.com' },
    update: {},
    create: {
      name: 'Dewi Lestari (Kasir)',
      email: 'kasir@minimarket.com',
      password: kasirPassword,
      phone: '081298765431',
      roleId: kasirRole.id,
    },
  });

  const gudang = await prisma.user.upsert({
    where: { email: 'gudang@minimarket.com' },
    update: {},
    create: {
      name: 'Ahmad Fauzi (Gudang)',
      email: 'gudang@minimarket.com',
      password: gudangPassword,
      phone: '081298765432',
      roleId: gudangRole.id,
    },
  });

  console.log('✅ Akun demo berhasil dibuat:');
  console.log('   - Admin : admin@minimarket.com / admin123');
  console.log('   - Kasir : kasir@minimarket.com / kasir123');
  console.log('   - Gudang: gudang@minimarket.com / gudang123');

  // 3. Seed Categories
  const katMkn = await prisma.category.upsert({
    where: { code: 'KAT-MKN' },
    update: {},
    create: { code: 'KAT-MKN', name: 'Makanan & Snack', description: 'Aneka camilan, mie instan, dan biskuit' },
  });

  const katMnm = await prisma.category.upsert({
    where: { code: 'KAT-MNM' },
    update: {},
    create: { code: 'KAT-MNM', name: 'Minuman Segar', description: 'Air mineral, teh, susu, dan jus' },
  });

  const katSbk = await prisma.category.upsert({
    where: { code: 'KAT-SBK' },
    update: {},
    create: { code: 'KAT-SBK', name: 'Sembako & Bumbu', description: 'Beras, minyak goreng, gula, dan bumbu dapur' },
  });

  const katKbr = await prisma.category.upsert({
    where: { code: 'KAT-KBR' },
    update: {},
    create: { code: 'KAT-KBR', name: 'Kebersihan & Perawatan', description: 'Sabun mandi, sampo, deterjen, dan pasta gigi' },
  });

  console.log('✅ Kategori produk berhasil dibuat');

  // 4. Seed Suppliers
  const supIndo = await prisma.supplier.upsert({
    where: { code: 'SUP-IND' },
    update: {},
    create: {
      code: 'SUP-IND',
      name: 'PT Indofood Sukses Makmur Tbk',
      contactPerson: 'Budi Santoso',
      phone: '021-57958822',
      email: 'sales@indofood.co.id',
      address: 'Sudirman Plaza, Indofood Tower Lt. 27, Jakarta Selatan',
    },
  });

  const supMyr = await prisma.supplier.upsert({
    where: { code: 'SUP-MYR' },
    update: {},
    create: {
      code: 'SUP-MYR',
      name: 'PT Mayora Indah Tbk',
      contactPerson: 'Hendra Gunawan',
      phone: '021-80637000',
      email: 'distribusi@mayora.co.id',
      address: 'Gedung Mayora, Jl. Tomang Raya No. 21-23, Jakarta Barat',
    },
  });

  const supUnl = await prisma.supplier.upsert({
    where: { code: 'SUP-UNL' },
    update: {},
    create: {
      code: 'SUP-UNL',
      name: 'PT Unilever Indonesia Tbk',
      contactPerson: 'Rina Kusuma',
      phone: '021-80827000',
      email: 'order@unilever.co.id',
      address: 'Grha Unilever, BSD City Green Office Park, Tangerang',
    },
  });

  console.log('✅ Supplier rekanan berhasil dibuat');

  // 5. Seed Products
  const productsData = [
    {
      barcode: '089686010996',
      name: 'Indomie Goreng Spesial 85g',
      categoryId: katMkn.id,
      purchasePrice: 2800,
      sellingPrice: 3500,
      stock: 120,
      minStock: 15,
      unit: 'BKS',
      imageUrl: 'https://images.unsplash.com/photo-1612927601601-6638404737ce?w=400',
    },
    {
      barcode: '089686010989',
      name: 'Indomie Kuah Ayam Bawang 75g',
      categoryId: katMkn.id,
      purchasePrice: 2800,
      sellingPrice: 3500,
      stock: 90,
      minStock: 15,
      unit: 'BKS',
      imageUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400',
    },
    {
      barcode: '0888600810105',
      name: 'Aqua Air Mineral Botol 600ml',
      categoryId: katMnm.id,
      purchasePrice: 3000,
      sellingPrice: 4000,
      stock: 85,
      minStock: 12,
      unit: 'BTL',
      imageUrl: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=400',
    },
    {
      barcode: '8992745311018',
      name: 'Teh Botol Sosro Kotak 250ml',
      categoryId: katMnm.id,
      purchasePrice: 3200,
      sellingPrice: 4500,
      stock: 60,
      minStock: 10,
      unit: 'KTK',
      imageUrl: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400',
    },
    {
      barcode: '8992753111020',
      name: 'Ultra Milk Susu UHT Cokelat 250ml',
      categoryId: katMnm.id,
      purchasePrice: 5500,
      sellingPrice: 7000,
      stock: 45,
      minStock: 10,
      unit: 'KTK',
      imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400',
    },
    {
      barcode: '8992388110022',
      name: 'Minyak Goreng Bimoli Klasik 1 Liter',
      categoryId: katSbk.id,
      purchasePrice: 17500,
      sellingPrice: 21500,
      stock: 30,
      minStock: 8,
      unit: 'BCH',
      imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400',
    },
    {
      barcode: '8998866112233',
      name: 'Beras Ramos Wangi Premium 5kg',
      categoryId: katSbk.id,
      purchasePrice: 65000,
      sellingPrice: 75000,
      stock: 18,
      minStock: 5,
      unit: 'SAK',
      imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400',
    },
    {
      barcode: '8991001123456',
      name: 'Gula Pasir Gulaku Putih Murni 1kg',
      categoryId: katSbk.id,
      purchasePrice: 15000,
      sellingPrice: 18000,
      stock: 25,
      minStock: 6,
      unit: 'BKS',
      imageUrl: 'https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=400',
    },
    {
      barcode: '8999999052026',
      name: 'Sabun Mandi Lifebuoy Total 10 85g',
      categoryId: katKbr.id,
      purchasePrice: 3500,
      sellingPrice: 5000,
      stock: 50,
      minStock: 10,
      unit: 'PCS',
      imageUrl: 'https://images.unsplash.com/photo-1607006314644-245c1103fca5?w=400',
    },
    {
      barcode: '8999999052033',
      name: 'Deterjen Rinso Anti Noda Bubuk 770g',
      categoryId: katKbr.id,
      purchasePrice: 19000,
      sellingPrice: 24000,
      stock: 22,
      minStock: 5,
      unit: 'BKS',
      imageUrl: 'https://images.unsplash.com/photo-1585421514738-01798e348b17?w=400',
    },
    {
      barcode: '8991002100021',
      name: 'Kopi Kapal Api Spesial Mix 10x24g',
      categoryId: katMkn.id,
      purchasePrice: 11000,
      sellingPrice: 14500,
      stock: 3, // TRIGGER LOW STOCK (< minStock 5)
      minStock: 5,
      unit: 'REN',
      imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=400',
    },
  ];

  for (const item of productsData) {
    await prisma.product.upsert({
      where: { barcode: item.barcode },
      update: {},
      create: item,
    });
  }

  console.log(`✅ ${productsData.length} Produk minimarket lengkap dengan barcode berhasil dibuat`);

  // 6. Seed Discounts
  const now = new Date();
  const nextYear = new Date();
  nextYear.setFullYear(nextYear.getFullYear() + 1);

  await prisma.discount.upsert({
    where: { code: 'HEMAT10' },
    update: {},
    create: {
      code: 'HEMAT10',
      name: 'Promo Belanja Hemat 10%',
      type: DiscountType.PERCENTAGE,
      value: 10,
      minPurchase: 50000,
      maxDiscount: 15000,
      startDate: now,
      endDate: nextYear,
      usageLimit: 200,
      usedCount: 12,
      isActive: true,
    },
  });

  await prisma.discount.upsert({
    where: { code: 'POTONGAN5RB' },
    update: {},
    create: {
      code: 'POTONGAN5RB',
      name: 'Voucher Potongan Rp 5.000',
      type: DiscountType.FIXED,
      value: 5000,
      minPurchase: 40000,
      startDate: now,
      endDate: nextYear,
      usageLimit: 150,
      usedCount: 28,
      isActive: true,
    },
  });

  await prisma.discount.upsert({
    where: { code: 'JUMATBERKAH' },
    update: {},
    create: {
      code: 'JUMATBERKAH',
      name: 'Diskon Spesial 15% Jumat Berkah',
      type: DiscountType.PERCENTAGE,
      value: 15,
      minPurchase: 75000,
      maxDiscount: 25000,
      startDate: now,
      endDate: nextYear,
      usageLimit: 100,
      usedCount: 5,
      isActive: true,
    },
  });

  console.log('✅ Master Promo & Diskon berhasil dibuat (HEMAT10, POTONGAN5RB, JUMATBERKAH)');
  console.log('🎉 Seeding database SmartMarket selesai dengan sukses!');
}

main()
  .catch((e) => {
    console.error('❌ Error saat seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
