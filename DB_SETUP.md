# Инструкция по инициализации базы данных

## Шаг 1: Убедитесь, что MySQL запущен

На Windows вы можете использовать встроенный MySQL сервер или установить XAMPP/WAMP.

## Шаг 2: Создайте базу данных

Выполните следующие команды в MySQL:

```sql
-- Выполнить содержимое файла schema.sql
CREATE DATABASE IF NOT EXISTS ukrainka_factory DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ukrainka_factory;

CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(80) NOT NULL,
  price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  image_url VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  client_name VARCHAR(120) NOT NULL,
  company_name VARCHAR(120) NULL,
  email VARCHAR(120) NULL,
  phone_number VARCHAR(30) NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  fabric_type VARCHAR(100) NULL,
  fabric_density VARCHAR(100) NULL,
  branding VARCHAR(100) NULL,
  batch_size VARCHAR(100) NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  details TEXT NULL,
  order_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status ENUM('new','processed') NOT NULL DEFAULT 'new',
  PRIMARY KEY (id),
  INDEX idx_order_date (order_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Шаг 3: Проверьте учётные данные в db.php

Откройте `db.php` и убедитесь, что:
- `$host` = `127.0.0.1` (или ваш хост)
- `$db` = `ukrainka_factory`
- `$user` = `dbuser` (или создайте этого пользователя)
- `$pass` = `dbpass` (или установите нужный пароль)

Если используется пользователь `root` без пароля (как обычно на локальной машине):
```php
$user = 'root';
$pass = '';
```

## Шаг 4: Тестирование

1. Откройте `http://localhost:8000/index.html` (или ваш порт)
2. Выберите товар и добавьте в корзину
3. Заполните форму заказа и отправьте
4. Проверьте админ-панель на странице `admin.html` - там должен появиться новый заказ

## Решение проблем

### Заказы не сохраняются
- Проверьте, запущен ли MySQL сервер
- Проверьте логи MySQL на ошибки подключения
- Проверьте правильность учётных данных в `db.php`
- Убедитесь, что таблица `orders` существует в БД

### Ошибка подключения
```
Fatal error: Uncaught PDOException: could not find driver
```
- Убедитесь, что на вашем сервере установлено расширение PHP PDO для MySQL

### Ошибка 500 при отправке заказа
- Проверьте логи веб-сервера
- Убедитесь, что таблица `orders` имеет все необходимые столбцы
- Проверьте правильность SQL запроса в `submit-order.php`
