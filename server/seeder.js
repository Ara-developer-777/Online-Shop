const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product'); 

dotenv.config();

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/shop', {});
        console.log('MongoDB Connected via Seeder!');
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

// --- ТЕСТОВЫЕ ДАННЫЕ ДЛЯ ЗАПОЛНЕНИЯ БАЗЫ (50 ПРОДУКТОВ) ---
const categories = ['men', 'women', 'kids', 'accessories', 'footwear'];
// ОБНОВЛЕННЫЙ СПИСОК БРЕНДОВ
const brands = [
    'nike', 
    'adidas', 
    'puma', 
    "levi",
    'zara', 
    'h&m', 
];

const generateProducts = (count) => {
    const products = [];
    for (let i = 1; i <= count; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const brand = brands[Math.floor(Math.random() * brands.length)];
        const price = Math.floor(Math.random() * (150 - 20 + 1)) + 20;
        const salePrice = (Math.random() > 0.7) ? Math.round(price * 0.8) : 0;
        const rating = (Math.random() * (5 - 3.5) + 3.5).toFixed(1);
        const isFeatured = Math.random() > 0.8;

        let title, description, imageText, bgColor, textColor;

        // Генерация названий и ключевых слов для Placehold.co
        switch (category) {
            case 'men':
                const menItems = ['Футболка Premium', 'Классические джинсы', 'Спортивное худи', 'Зимняя куртка', 'Рубашка поло'];
                title = menItems[Math.floor(Math.random() * menItems.length)] + ` (M-${i})`;
                description = `Мужской товар ${i}. Высокое качество материала, стильный дизайн.`;
                imageText = 'Mens Clothing';
                bgColor = '1e293b'; // Темно-синий фон
                textColor = 'f8fafc'; // Белый текст
                break;
            case 'women':
                const womenItems = ['Легкое платье', 'Кожаная сумка', 'Блузка из шелка', 'Уютный кардиган', 'Джинсы скинни'];
                title = womenItems[Math.floor(Math.random() * womenItems.length)] + ` (W-${i})`;
                description = `Женский товар ${i}. Идеально для любого случая.`;
                imageText = 'Womens Fashion';
                bgColor = '9d174d'; // Розово-бордовый фон
                textColor = 'f0fdfa';
                break;
            case 'kids':
                const kidsItems = ['Детский комбинезон', 'Яркий рюкзак', 'Футболка с динозавром', 'Теплые штаны', 'Набор для рисования'];
                title = kidsItems[Math.floor(Math.random() * kidsItems.length)] + ` (K-${i})`;
                description = `Детский товар ${i}. Безопасно и удобно для малышей.`;
                imageText = 'Kids Apparel';
                bgColor = '16a34a'; // Зеленый фон
                textColor = 'f0fdfa';
                break;
            case 'accessories':
                const accItems = ['Солнцезащитные очки', 'Кожаный ремень', 'Шарф шерстяной', 'Вместительный кошелек', 'Спортивная бутылка'];
                title = accItems[Math.floor(Math.random() * accItems.length)] + ` (A-${i})`;
                description = `Аксессуар ${i}. Дополнит ваш образ.`;
                bgColor = '475569'; // Серый фон
                textColor = 'f8fafc';
                imageText = 'Accessories';
                break;
            case 'footwear':
                const footItems = ['Кроссовки беговые', 'Кожаные ботинки', 'Летние сандалии', 'Классические туфли', 'Кеды высокие'];
                title = footItems[Math.floor(Math.random() * footItems.length)] + ` (F-${i})`;
                description = `Обувь ${i}. Комфорт и долговечность.`;
                imageText = 'Footwear';
                bgColor = 'f59e0b'; // Оранжевый фон
                textColor = '1e293b';
                break;
            default:
                title = `Товар ${i}`;
                description = `Описание товара №${i}`;
                imageText = 'Product';
                bgColor = '505050';
                textColor = 'FFFFFF';
        }

        // Формирование ссылки на Placehold.co с цветом и тематическим текстом
        const image = `https://placehold.co/600x400/${bgColor}/${textColor}?text=${imageText.replace(/\s/g, '+')}+${i}`;

        products.push({
            title,
            description,
            price: parseFloat(price.toFixed(2)),
            salePrice: parseFloat(salePrice.toFixed(2)),
            category,
            brand,
            rating: parseFloat(rating),
            image: image,
            isFeatured,
        });
    }
    return products;
};

const products = generateProducts(25); 
// --- КОНЕЦ ТЕСТОВЫХ ДАННЫХ ---

const importData = async () => {
    await connectDB();
    try {
        // Очищаем существующие продукты, чтобы избежать дубликатов
        await Product.deleteMany({}); 

        // Вставляем новые продукты
        await Product.insertMany(products); 

        console.log(`✅ Данные успешно импортированы! ${products.length} продуктов добавлено.`);
        process.exit();
    } catch (error) {
        console.error('❌ Ошибка при импорте данных:');
        console.error(error);
        process.exit(1);
    }
};

const destroyData = async () => {
    await connectDB();
    try {
        await Product.deleteMany({});
        console.log('🗑️ Данные успешно удалены!');
        process.exit();
    } catch (error) {
        console.error('❌ Ошибка при удалении данных:');
        console.error(error);
        process.exit(1);
    }
};

// Логика запуска скрипта через аргументы командной строки
if (process.argv[2] === '-d') {
    destroyData();
} else {
    importData();
}
