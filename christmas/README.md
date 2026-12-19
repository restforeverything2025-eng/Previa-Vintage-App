# Previa-Vintage-App — Elegant Christmas

Автономный сезонный модуль: деликатный снегопад поверх страницы и тонкий снежный акцент на карточках товаров.

## Установка

Скопируйте папку `christmas` в корень `Previa-Vintage-App`:

```text
Previa-Vintage-App/
├── christmas/
│   ├── christmas.js
│   ├── christmas.css
│   └── README.md
├── index.html
├── style.css
└── ...
```

### 1. CSS

В `index.html` найдите:

```html
<link rel="stylesheet" href="style.css">
```

Сразу после неё добавьте:

```html
<link rel="stylesheet" href="christmas/christmas.css">
```

### 2. JavaScript

В нижней части `index.html` найдите:

```html
<script src="swipe-navigation.js"></script>
```

Сразу после неё, перед `</body>`, добавьте:

```html
<script src="christmas/christmas.js"></script>
```

Не меняйте порядок остальных скриптов.

## Проверка через Live Server

1. Откройте `index.html` через Live Server.
2. Убедитесь, что снег виден на главной и при переходах между разделами.
3. Откройте категорию с товарами: на товарных карточках должен быть тонкий снежный край.
4. Проверьте поиск, избранное, страницу товара, корзину и модальные окна.
5. Убедитесь, что снег не мешает нажатию, прокрутке и работе интерфейса.
6. Проверьте мобильный размер окна.

## Управление из консоли

```javascript
// Выключить
window.__newCatalogChristmas.destroy();

// Включить снова
window.__newCatalogChristmas.start();

// Проверить активность
window.__newCatalogChristmas.isActive();
```

## Производительность и доступность

- 34 снежинки на широком экране, 18 на мобильном.
- Слой снега использует `pointer-events: none`.
- Новые карточки автоматически получают декоративный класс после перерисовки каталога.
- Анимация отключается при `prefers-reduced-motion`.
- Анимация не запускается при включённом `navigator.connection.saveData`.

## Удаление

Уберите два подключения из `index.html` и удалите папку `christmas`.

Модуль не изменяет данные, каталог, цены, корзину, заказы, избранное, Telegram-интеграцию или CMS. Его стили изолированы префиксом `christmas-`.
