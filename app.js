// Практическое занятие №2
// Сервер на Node.js + Express с CRUD операциями для товаров

const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Middleware для парсинга JSON и данных форм
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Раздача статических файлов из папки public
app.use(express.static('public'));

// Хранилище товаров в памяти
let products = [
    {
        id: 1,
        name: 'Игровой ноутбук ASUS',
        description: 'Мощный ноутбук для работы и игр с процессором Intel Core i7 и видеокартой RTX 3060',
        price: 75000,
        image: '/images/placeholder.jpg'
    },
    {
        id: 2,
        name: 'Смартфон Xiaomi Mi 11',
        description: 'Современный смартфон с отличной камерой 108MP и AMOLED дисплеем',
        price: 35000,
        image: '/images/placeholder.jpg'
    },
    {
        id: 3,
        name: 'Наушники Sony WH-1000XM4',
        description: 'Беспроводные наушники с активным шумоподавлением и 30 часами работы',
        price: 25000,
        image: '/images/placeholder.jpg'
    },
    {
        id: 4,
        name: 'Монитор LG 27UL850',
        description: '27-дюймовый 4K монитор с IPS матрицей и USB-C',
        price: 42000,
        image: '/images/placeholder.jpg'
    },
    {
        id: 5,
        name: 'Клавиатура Logitech MX Keys',
        description: 'Беспроводная клавиатура с подсветкой и эргономичным дизайном',
        price: 8990,
        image: '/images/placeholder.jpg'
    }
];

// Логирование запросов (собственное middleware)
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Главная страница
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ===== CRUD операции для товаров (Практическая №2) =====

// GET /api/products - получение всех товаров
app.get('/api/products', (req, res) => {
    res.json(products);
});

// GET /api/products/:id - получение товара по id
app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    
    res.json(product);
});

// POST /api/products - создание нового товара
app.post('/api/products', (req, res) => {
    const { name, description, price, image } = req.body;
    
    // Валидация
    if (!name || !description || !price) {
        return res.status(400).json({ 
            error: 'Необходимо указать название, описание и цену товара' 
        });
    }
    
    const newProduct = {
        id: Date.now(), // простой способ генерации уникального ID
        name,
        description,
        price: parseFloat(price),
        image: image || '/images/placeholder.jpg'
    };
    
    products.push(newProduct);
    res.status(201).json(newProduct);
});

// PUT /api/products/:id - полное обновление товара
app.put('/api/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    
    const { name, description, price, image } = req.body;
    
    // Валидация
    if (!name || !description || !price) {
        return res.status(400).json({ 
            error: 'Необходимо указать название, описание и цену товара' 
        });
    }
    
    products[productIndex] = {
        id: productId,
        name,
        description,
        price: parseFloat(price),
        image: image || products[productIndex].image
    };
    
    res.json(products[productIndex]);
});

// PATCH /api/products/:id - частичное обновление товара
app.patch('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    
    if (!product) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    
    const { name, description, price, image } = req.body;
    
    if (name) product.name = name;
    if (description) product.description = description;
    if (price) product.price = parseFloat(price);
    if (image) product.image = image;
    
    res.json(product);
});

// DELETE /api/products/:id - удаление товара
app.delete('/api/products/:id', (req, res) => {
    const productId = parseInt(req.params.id);
    const productIndex = products.findIndex(p => p.id === productId);
    
    if (productIndex === -1) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    
    products.splice(productIndex, 1);
    res.status(204).send(); // No content
});

// Обработка ошибок 404
app.use((req, res) => {
    res.status(404).json({ error: 'Маршрут не найден' });
});

// Запуск сервера
app.listen(port, () => {
    console.log(`🚀 Сервер запущен на http://localhost:${port}`);
    console.log('📦 CRUD операции доступны по адресу /api/products');
    console.log('📁 Для компиляции SASS выполните: npm run build-css');
});