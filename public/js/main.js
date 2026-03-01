// Клиентский код для работы с API (Практическая №2)
const API_URL = '/api/products';

// Загрузка товаров при открытии страницы
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    setupForm();
});

// Загрузка всех товаров
async function loadProducts() {
    try {
        const response = await fetch(API_URL);
        const products = await response.json();
        
        displayProducts(products);
        displayProductsList(products);
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        showNotification('Ошибка загрузки товаров', 'error');
    }
}

// Отображение товаров в виде карточек
function displayProducts(products) {
    const grid = document.getElementById('productsGrid');
    
    if (products.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 50px; background: white; border-radius: 12px;">Товаров пока нет. Добавьте первый товар!</div>';
        return;
    }
    
    grid.innerHTML = products.map(product => {
        // Определяем класс для карточки
        let cardClass = 'product-card';
        if (product.price > 50000) {
            cardClass += ' product-card--sale';
        }
        if (product.stock && product.stock < 5) {
            cardClass += ' product-card--low-stock';
        }
        
        return `
        <div class="${cardClass}">
            <img src="${product.image || '/images/placeholder.jpg'}" 
                 alt="${product.name}" 
                 class="product-card__image"
                 onerror="this.src='/images/placeholder.jpg'">
            <h3 class="product-card__title">${escapeHtml(product.name)}</h3>
            <p class="product-card__description">${escapeHtml(product.description)}</p>
            <div class="product-card__price">${product.price.toLocaleString()}</div>
            ${product.stock ? `<div class="product-card__stock">В наличии: ${product.stock}</div>` : ''}
            <button class="product-card__button" onclick="addToCart(${product.id})">
                В корзину
            </button>
        </div>
    `}).join('');
}

// Отображение товаров в админ-панели
function displayProductsList(products) {
    const list = document.getElementById('productsList');
    
    list.innerHTML = products.map(product => `
        <li>
            <div class="product-info">
                <span>${escapeHtml(product.name)}</span>
                <span>${product.price.toLocaleString()} ₽</span>
            </div>
            <div class="actions">
                <button class="edit" onclick="editProduct(${product.id})">✏️ Редактировать</button>
                <button class="delete" onclick="deleteProduct(${product.id})">🗑️ Удалить</button>
            </div>
        </li>
    `).join('');
}

// Настройка формы добавления товара
function setupForm() {
    const form = document.getElementById('productForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const product = {
            name: document.getElementById('name').value,
            description: document.getElementById('description').value,
            price: parseFloat(document.getElementById('price').value),
            image: document.getElementById('image').value || '/images/placeholder.jpg'
        };
        
        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(product)
            });
            
            if (response.ok) {
                form.reset();
                document.getElementById('image').value = '/images/placeholder.jpg';
                loadProducts();
                showNotification('Товар успешно добавлен!', 'success');
            } else {
                const error = await response.json();
                showNotification('Ошибка: ' + error.error, 'error');
            }
        } catch (error) {
            console.error('Ошибка добавления товара:', error);
            showNotification('Ошибка добавления товара', 'error');
        }
    });
}

// Удаление товара
async function deleteProduct(id) {
    if (!confirm('Вы уверены, что хотите удалить товар?')) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadProducts();
            showNotification('Товар удален', 'success');
        } else {
            showNotification('Ошибка при удалении', 'error');
        }
    } catch (error) {
        console.error('Ошибка удаления товара:', error);
        showNotification('Ошибка удаления товара', 'error');
    }
}

// Редактирование товара
async function editProduct(id) {
    const name = prompt('Введите новое название:');
    if (!name) return;
    
    const description = prompt('Введите новое описание:');
    if (!description) return;
    
    const price = prompt('Введите новую цену:');
    if (!price || isNaN(parseFloat(price))) return;
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                name, 
                description, 
                price: parseFloat(price) 
            })
        });
        
        if (response.ok) {
            loadProducts();
            showNotification('Товар обновлен', 'success');
        } else {
            showNotification('Ошибка при обновлении', 'error');
        }
    } catch (error) {
        console.error('Ошибка обновления товара:', error);
        showNotification('Ошибка обновления товара', 'error');
    }
}

// Функция для экранирования HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Функция для показа уведомлений
function showNotification(message, type = 'info') {
    // Можно реализовать красивые уведомления
    console.log(`[${type}] ${message}`);
    alert(message); // Для простоты используем alert
}

// Функция для имитации добавления в корзину
function addToCart(productId) {
    alert(`Товар ${productId} добавлен в корзину!`);
}