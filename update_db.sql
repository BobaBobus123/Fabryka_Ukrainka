-- SQL скрипт для обновления существующей таблицы orders

-- Используйте эту базу данных
USE ukrainka_factory;

-- Добавьте новые колоны если их еще нет
ALTER TABLE orders 
ADD COLUMN fabric_type VARCHAR(100) NULL,
ADD COLUMN fabric_density VARCHAR(100) NULL,
ADD COLUMN branding VARCHAR(100) NULL,
ADD COLUMN batch_size VARCHAR(100) NULL;

-- Проверьте структуру таблицы
DESCRIBE orders;

-- Если нужно получить все заказы
SELECT 
    id, 
    client_name, 
    phone_number, 
    product_name,
    fabric_type,
    fabric_density,
    branding,
    batch_size,
    quantity,
    order_date,
    status
FROM orders 
ORDER BY order_date DESC;
