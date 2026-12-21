-- MySQL dump 10.13  Distrib 8.0.44, for Win64 (x86_64)
--
-- Host: localhost    Database: ecommerce_db
-- ------------------------------------------------------
-- Server version	8.0.44

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `product_id` bigint NOT NULL,
  `quantity` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_cart_user_product` (`user_id`,`product_id`),
  KEY `fk_cart_product` (`product_id`),
  CONSTRAINT `fk_cart_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_cart_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_cart_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sort_order` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,'Điện thoại','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761534/categories/sgfu2sllropozaodnbhx.jpg',1,1,'2026-12-20 09:46:40'),(2,'Laptop','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761605/categories/qaafoz7hp3gnfcyxy1ft.jpg',2,1,'2026-12-20 09:46:40'),(3,'Thời trang nam','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761647/categories/ufg1s29fq5xv2mihghb7.jpg',3,1,'2026-12-20 09:46:40'),(4,'Thời trang nữ','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761696/categories/o9d6npbvzmxctc9fzpet.jpg',4,1,'2026-12-20 09:46:40'),(5,'Giày dép','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761771/categories/vzycwvhletvhnchldc6c.webp',5,1,'2026-12-20 09:46:40'),(6,'Túi xách','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761805/categories/xios5hvknmibeawwq9kk.webp',6,1,'2026-12-20 09:46:40'),(7,'Đồng hồ','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761837/categories/j5lbnbznyctglb4iukjx.webp',7,1,'2026-12-20 09:46:40'),(8,'Mỹ phẩm','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761860/categories/xnzli5tbikhrkbqziklu.webp',8,1,'2026-12-20 09:46:40'),(9,'Gia dụng','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761884/categories/rwqdbuyod3cmyifcbysh.webp',9,1,'2026-12-20 09:46:40'),(10,'Nội thất','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761920/categories/axwk84atj41c3usajkaz.webp',10,1,'2026-12-20 09:46:40'),(11,'Thể thao','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761962/categories/fpzwzejh6dzejznydbtn.webp',11,1,'2026-12-20 09:46:40'),(12,'Sách','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797761993/categories/cgk7lqbpngkfazlvoxqg.webp',12,1,'2026-12-20 09:46:40');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `order_id` bigint NOT NULL,
  `product_id` bigint NOT NULL,
  `shop_id` bigint NOT NULL,
  `product_name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `shop_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `product_image` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `price` decimal(15,2) NOT NULL,
  `quantity` int NOT NULL,
  `subtotal` decimal(15,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_oitems_order` (`order_id`),
  KEY `idx_oitems_product` (`product_id`),
  KEY `idx_oitems_shop` (`shop_id`),
  CONSTRAINT `fk_oitems_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_oitems_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_oitems_shop` FOREIGN KEY (`shop_id`) REFERENCES `shops` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_oitems_price` CHECK ((`price` >= 0)),
  CONSTRAINT `chk_oitems_quantity` CHECK ((`quantity` > 0)),
  CONSTRAINT `chk_oitems_subtotal` CHECK ((`subtotal` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,1,'iPhone 15 128GB','TechZone Store',NULL,18990000.00,1,18990000.00),(2,1,6,2,'Áo sơ mi nam công sở','Fashion House',NULL,299000.00,2,598000.00),(3,2,14,3,'Thảm tập Yoga','Sneaker World',NULL,250000.00,2,500000.00),(4,2,18,4,'Son môi dưỡng ẩm','Beauty Corner',NULL,250000.00,3,750000.00),(5,2,20,4,'Sách Đắc Nhân Tâm','Beauty Corner',NULL,86000.00,1,86000.00),(6,3,21,5,'Nồi chiên không dầu','Home Living',NULL,1590000.00,1,1590000.00),(7,3,25,5,'Bàn làm việc gỗ','Home Living',NULL,1750000.00,1,1750000.00),(8,4,2,1,'Samsung Galaxy S24','TechZone Store',NULL,15990000.00,1,15990000.00),(9,4,7,2,'Quần jean nam Slim Fit','Fashion House',NULL,450000.00,1,450000.00),(10,5,12,3,'Giày thể thao Nike Air','Sneaker World',NULL,1890000.00,1,1890000.00),(11,5,18,4,'Son môi dưỡng ẩm','Beauty Corner',NULL,250000.00,1,250000.00),(12,6,22,5,'Máy xay sinh tố','Home Living',NULL,650000.00,1,650000.00),(13,7,4,1,'Laptop ASUS Vivobook 15','TechZone Store',NULL,14990000.00,1,14990000.00),(14,7,20,4,'Sách Đắc Nhân Tâm','Beauty Corner',NULL,86000.00,1,86000.00),(15,8,15,3,'Bóng đá tiêu chuẩn','Sneaker World',NULL,350000.00,1,350000.00),(16,8,23,5,'Bộ nồi inox gia đình','Home Living',NULL,990000.00,1,990000.00),(17,9,8,2,'Váy nữ dáng chữ A','Fashion House',NULL,390000.00,1,390000.00),(18,9,9,2,'Áo kiểu nữ Hàn Quốc','Fashion House',NULL,320000.00,1,320000.00),(19,10,24,5,'Kệ sách gỗ hiện đại','Home Living',NULL,1200000.00,1,1200000.00),(20,10,25,5,'Bàn làm việc gỗ','Home Living',NULL,1750000.00,1,1750000.00),(21,11,6,2,'Áo sơ mi nam công sở','Fashion House','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762532/products/zo9teyrvrr0a98x5hyzf.webp',299000.00,1,299000.00),(22,12,15,3,'Bóng đá tiêu chuẩn','Sneaker World','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763166/products/fosvnoxf94ld8msq5th3.webp',350000.00,1,350000.00),(23,13,6,2,'Áo sơ mi nam công sở','Fashion House','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762532/products/zo9teyrvrr0a98x5hyzf.webp',299000.00,1,299000.00),(24,14,15,3,'Bóng đá tiêu chuẩn','Sneaker World','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763166/products/fosvnoxf94ld8msq5th3.webp',350000.00,1,350000.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `order_code` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_amount` decimal(15,2) NOT NULL,
  `shipping_address` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `receiver_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('PENDING','CONFIRMED','SHIPPING','DELIVERED','COMPLETED','CANCELLED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `payment_method` enum('COD','E_WALLET') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'COD',
  `note` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_code` (`order_code`),
  KEY `idx_orders_user` (`user_id`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_created` (`created_at` DESC),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_orders_total` CHECK ((`total_amount` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,2,'ORD20261201001',19588000.00,'25 Nguyễn Trãi, Thanh Xuân, Hà Nội','Nguyễn Văn An','0987654321','COMPLETED','COD','Giao hàng giờ hành chính','2026-12-01 09:30:00','2026-12-03 14:20:00',NULL),(2,2,'ORD20261204002',1336000.00,'25 Nguyễn Trãi, Thanh Xuân, Hà Nội','Nguyễn Văn An','0987654321','COMPLETED','E_WALLET','Giao hàng cẩn thận','2026-12-04 10:15:00','2026-12-06 16:30:00',NULL),(3,2,'ORD20261207003',3340000.00,'25 Nguyễn Trãi, Thanh Xuân, Hà Nội','Nguyễn Văn An','0987654321','COMPLETED','COD',NULL,'2026-12-07 08:45:00','2026-12-07 18:00:00',NULL),(4,2,'ORD20261208004',16440000.00,'25 Nguyễn Trãi, Thanh Xuân, Hà Nội','Nguyễn Văn An','0987654321','COMPLETED','COD','Giao giờ hành chính','2026-12-08 09:00:00','2026-12-10 14:00:00',NULL),(5,3,'ORD20261209005',2140000.00,'12 Cầu Giấy, Hà Nội','Trần Thị Bình','0987654322','COMPLETED','E_WALLET','Gọi trước khi giao','2026-12-09 10:30:00','2026-12-11 15:00:00',NULL),(6,4,'ORD20261210006',650000.00,'45 Lê Lợi, Đà Nẵng','Lê Văn Cường','0987654323','COMPLETED','COD',NULL,'2026-12-10 08:15:00','2026-12-12 16:00:00',NULL),(7,5,'ORD20261211007',15076000.00,'78 Nguyễn Huệ, TP.HCM','Phạm Thị Dung','0987654324','COMPLETED','E_WALLET','Đóng gói cẩn thận','2026-12-11 13:20:00','2026-12-13 10:00:00',NULL),(8,6,'ORD20261212008',1340000.00,'89 Hoàng Diệu, Hà Nội','Hoàng Văn Nam','0987654325','COMPLETED','COD',NULL,'2026-12-12 11:00:00','2026-12-14 09:30:00',NULL),(9,2,'ORD20261213009',710000.00,'25 Nguyễn Trãi, Thanh Xuân, Hà Nội','Nguyễn Văn An','0987654321','COMPLETED','E_WALLET','Giao buổi sáng','2026-12-13 09:45:00','2026-12-15 11:00:00',NULL),(10,3,'ORD20261214010',2950000.00,'12 Cầu Giấy, Hà Nội','Trần Thị Bình','0987654322','COMPLETED','COD',NULL,'2026-12-14 14:00:00','2026-12-16 16:30:00',NULL),(11,2,'ORD2612202229326498',299000.00,'Ha Noi','Nguyễn Văn An','0813006047','PENDING','COD',NULL,'2026-12-20 22:29:33',NULL,NULL),(12,2,'ORD2612202229337420',350000.00,'Ha Noi','Nguyễn Văn An','0813006047','PENDING','COD',NULL,'2026-12-20 22:29:34',NULL,NULL),(13,2,'ORD2612202255089835',299000.00,'Ha Noi','Nguyễn Xuân Lộc','0813006047','PENDING','COD','Yêu cầu đóng hàng cẩn thận','2026-12-20 22:55:09',NULL,NULL),(14,2,'ORD2612202255082275',350000.00,'Ha Noi','Nguyễn Xuân Lộc','0813006047','PENDING','COD','Yêu cầu đóng hàng cẩn thận','2026-12-20 22:55:09',NULL,NULL);
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `product_id` bigint NOT NULL,
  `image_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  `sort_order` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_pimg_product` (`product_id`),
  CONSTRAINT `fk_pimg_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (1,1,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762145/products/auh0qudj4yklravozqml.webp',1,0),(2,2,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762200/products/czb8kez6usvxwkdztzpl.webp',1,0),(3,3,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762262/products/xkawsb7jigqzittgcbze.webp',1,0),(4,4,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762302/products/ymwceinvqn5qsmrggd3f.webp',1,0),(5,5,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762380/products/ch39jzzrosompr6xm801.webp',1,0),(6,6,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762532/products/zo9teyrvrr0a98x5hyzf.webp',1,0),(7,7,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762596/products/hhbqp08j8hn50j7urtun.webp',1,0),(8,8,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762684/products/jnjpyc2y8wuyqqb0yykq.webp',1,0),(10,10,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762784/products/h6arqku03okyu3b2f62v.webp',1,0),(11,9,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762838/products/u65dgvxsd4scvn9mdctn.webp',1,0),(12,11,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797762953/products/rxctcwn7gppeqktxqz4l.webp',1,0),(13,12,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763010/products/gbpfnc9ikudvwthwrcfi.webp',1,0),(14,13,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763054/products/yqlztuhjmqvmb89syuux.webp',1,0),(15,14,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763097/products/tl136acc142xhjkxtfi2.webp',1,0),(16,15,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763166/products/fosvnoxf94ld8msq5th3.webp',1,0),(17,16,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763338/products/v3uxi7sqdn3qhvuvyr83.webp',1,0),(18,17,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763389/products/ygacbkrn75whchrgwlie.webp',1,0),(19,18,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763430/products/lu0fy0vfqsb1ivvcqmiq.webp',1,0),(20,19,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763483/products/xbigh4khwqlijvh7nuht.webp',1,0),(21,20,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763522/products/uhpdjgomamkbvuwtsdfh.webp',1,0),(22,21,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763575/products/zk1wmjer8g529skyepnl.webp',1,0),(23,22,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763617/products/psmy9ch5n6vaz4gues4o.webp',1,0),(24,23,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763660/products/anceerj3lc88t2na9hkl.webp',1,0),(25,24,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763703/products/okklrumrsuxy1799vx8f.webp',1,0),(26,25,'https://res.cloudinary.com/fi8c7yx0/image/upload/v1797763739/products/ibytwr6v4bynv7mkahqp.webp',1,0);
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `shop_id` bigint NOT NULL,
  `category_id` bigint DEFAULT NULL,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `price` decimal(15,2) NOT NULL,
  `stock_quantity` int NOT NULL DEFAULT '0',
  `sold_quantity` int NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `avg_rating` decimal(2,1) NOT NULL DEFAULT '0.0',
  `review_count` int NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_products_shop` (`shop_id`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_price` (`price`),
  KEY `idx_products_active` (`is_active`),
  KEY `idx_products_rating` (`avg_rating` DESC),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_products_shop` FOREIGN KEY (`shop_id`) REFERENCES `shops` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_products_price` CHECK ((`price` >= 0)),
  CONSTRAINT `chk_products_rating` CHECK (((`avg_rating` >= 0) and (`avg_rating` <= 5))),
  CONSTRAINT `chk_products_stock` CHECK ((`stock_quantity` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,1,1,'iPhone 15 128GB','Điện thoại Apple iPhone 15 chính hãng, thiết kế hiện đại.',18990000.00,50,12,1,0.0,0,'2026-12-20 09:46:40'),(2,1,1,'Samsung Galaxy S24','Điện thoại Samsung Galaxy S24 hiệu năng mạnh mẽ.',15990000.00,40,8,1,0.0,0,'2026-12-20 09:46:40'),(3,1,1,'Xiaomi Redmi Note 13','Điện thoại Xiaomi màn hình AMOLED, pin dung lượng lớn.',4990000.00,60,20,1,0.0,0,'2026-12-20 09:46:40'),(4,1,2,'Laptop ASUS Vivobook 15','Laptop ASUS phù hợp học tập và làm việc văn phòng.',14990000.00,25,6,1,0.0,0,'2026-12-20 09:46:40'),(5,1,2,'Laptop Lenovo IdeaPad Slim 3','Laptop Lenovo thiết kế mỏng nhẹ, hiệu năng ổn định.',13990000.00,30,9,1,0.0,0,'2026-12-20 09:46:40'),(6,2,3,'Áo sơ mi nam công sở','Áo sơ mi nam chất liệu cotton thoáng mát.',299000.00,98,27,1,0.0,0,'2026-12-20 09:46:41'),(7,2,3,'Quần jean nam Slim Fit','Quần jean nam kiểu dáng trẻ trung, hiện đại.',450000.00,80,18,1,0.0,0,'2026-12-20 09:46:41'),(8,2,4,'Váy nữ dáng chữ A','Váy nữ thiết kế thanh lịch, phù hợp đi chơi và đi làm.',390000.00,70,15,1,3.0,1,'2026-12-20 09:46:41'),(9,2,4,'Áo kiểu nữ Hàn Quốc','Áo kiểu nữ phong cách Hàn Quốc, chất liệu mềm mại.',320000.00,90,22,1,0.0,0,'2026-12-20 09:46:41'),(10,2,6,'Balo thời trang nữ','Balo nữ thiết kế trẻ trung, nhiều ngăn tiện dụng.',450000.00,50,10,1,0.0,0,'2026-12-20 09:46:41'),(11,3,5,'Giày sneaker Adidas','Giày sneaker phong cách thể thao, đế êm nhẹ.',1290000.00,45,15,0,0.0,0,'2026-12-20 09:46:41'),(12,3,5,'Giày thể thao Nike Air','Giày thể thao thiết kế năng động, phù hợp sử dụng hàng ngày.',1890000.00,35,12,1,0.0,0,'2026-12-20 09:46:41'),(13,3,5,'Giày lười nam','Giày lười nam phong cách đơn giản, lịch sự.',550000.00,40,8,1,0.0,0,'2026-12-20 09:46:41'),(14,3,11,'Thảm tập Yoga','Thảm tập Yoga chống trượt, chất liệu thân thiện.',250000.00,60,20,1,0.0,0,'2026-12-20 09:46:41'),(15,3,11,'Bóng đá tiêu chuẩn','Bóng đá dùng cho luyện tập và thi đấu phong trào.',350000.00,48,16,1,0.0,0,'2026-12-20 09:46:41'),(16,4,7,'Đồng hồ nam dây da','Đồng hồ nam thiết kế sang trọng, dây da cao cấp.',890000.00,30,7,1,0.0,0,'2026-12-20 09:46:42'),(17,4,7,'Đồng hồ nữ thời trang','Đồng hồ nữ kiểu dáng thanh lịch, phù hợp nhiều phong cách.',750000.00,35,9,1,0.0,0,'2026-12-20 09:46:42'),(18,4,8,'Son môi dưỡng ẩm','Son môi có thành phần dưỡng ẩm, màu sắc tự nhiên.',250000.00,100,30,1,0.0,0,'2026-12-20 09:46:42'),(19,4,8,'Sữa rửa mặt dịu nhẹ','Sữa rửa mặt làm sạch da, phù hợp sử dụng hàng ngày.',180000.00,80,24,1,0.0,0,'2026-12-20 09:46:42'),(20,4,12,'Sách Đắc Nhân Tâm','Cuốn sách nổi tiếng về nghệ thuật giao tiếp và ứng xử.',86000.00,50,16,1,0.0,0,'2026-12-20 09:46:42'),(21,5,9,'Nồi chiên không dầu','Nồi chiên không dầu dung tích 5 lít, tiện lợi cho gia đình.',1590000.00,30,10,1,0.0,0,'2026-12-20 09:46:42'),(22,5,9,'Máy xay sinh tố','Máy xay sinh tố công suất mạnh, dễ dàng vệ sinh.',650000.00,40,12,1,0.0,0,'2026-12-20 09:46:42'),(23,5,9,'Bộ nồi inox gia đình','Bộ nồi inox nhiều kích thước, phù hợp nấu ăn hàng ngày.',990000.00,25,6,1,0.0,0,'2026-12-20 09:46:42'),(24,5,10,'Kệ sách gỗ hiện đại','Kệ sách gỗ thiết kế tối giản, phù hợp phòng khách và phòng ngủ.',1200000.00,20,5,1,0.0,0,'2026-12-20 09:46:42'),(25,5,10,'Bàn làm việc gỗ','Bàn làm việc thiết kế hiện đại, tiết kiệm diện tích.',1750000.00,15,4,1,0.0,0,'2026-12-20 09:46:42');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `product_id` bigint NOT NULL,
  `order_id` bigint NOT NULL,
  `rating` tinyint NOT NULL,
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_review_user_product_order` (`user_id`,`product_id`),
  KEY `idx_reviews_product` (`product_id`),
  KEY `fk_reviews_order` (`order_id`),
  CONSTRAINT `fk_reviews_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_reviews_rating` CHECK (((`rating` >= 1) and (`rating` <= 5)))
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
INSERT INTO `reviews` VALUES (1,2,8,9,3,NULL,'2026-12-20 23:14:03');
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shops`
--

DROP TABLE IF EXISTS `shops`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shops` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `shop_name` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `logo_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_approved` enum('PENDING','ACTIVE','REJECTED','BANNED') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `idx_shops_approved` (`is_approved`),
  CONSTRAINT `fk_shops_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shops`
--

LOCK TABLES `shops` WRITE;
/*!40000 ALTER TABLE `shops` DISABLE KEYS */;
INSERT INTO `shops` VALUES (1,7,'TechZone Store','Chuyên kinh doanh điện thoại và laptop.',NULL,'123 Cầu Giấy, Hà Nội','0901234567','ACTIVE','2026-12-20 09:46:40'),(2,8,'Fashion House','Chuyên kinh doanh thời trang nam, thời trang nữ và túi xách.',NULL,'45 Nguyễn Trãi, Hà Nội','0912345678','ACTIVE','2026-12-20 09:46:40'),(3,9,'Sneaker World','Chuyên kinh doanh giày dép và dụng cụ thể thao.','https://res.cloudinary.com/fi8c7yx0/image/upload/v1797784531/shops/a9l6hdgqafylsm5cmyvl.webp','78 Trần Duy Hưng, Hà Nội','0923456789','ACTIVE','2026-12-20 09:46:40'),(4,10,'Beauty Corner','Chuyên kinh doanh mỹ phẩm, đồng hồ và sách.',NULL,'56 Xuân Thủy, Hà Nội','0934567890','ACTIVE','2026-12-20 09:46:40'),(5,11,'Home Living','Chuyên kinh doanh đồ gia dụng và nội thất.',NULL,'89 Hoàng Quốc Việt, Hà Nội','0945678901','ACTIVE','2026-12-20 09:46:40');
/*!40000 ALTER TABLE `shops` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(15) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar_url` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `role` enum('ADMIN','SELLER','BUYER') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'BUYER',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'admin','admin@example.com','$2a$10$WUFoExQgv50mV/SQedkCKOp4uLpP651.jR9GNTlxlCI7Lxlth9C.S','Quản trị viên',NULL,NULL,NULL,'ADMIN',1,'2026-12-20 16:16:44'),(2,'buyer1','buyer1@gmail.com','$2a$10$VLm9faGzsr8mnm8qCTB4C.fowymuXKYM3GJvsK44Cing/w4Qb0bxW','Nguyễn Văn An',NULL,NULL,NULL,'BUYER',1,'2026-12-20 16:16:45'),(3,'buyer2','buyer2@gmail.com','$2a$10$6XlPMa4mIIUPbkn49TVWve4E.TFStsFUnAvhjTem16Wg0gVeZqK5S','Trần Thị Bình',NULL,NULL,NULL,'BUYER',1,'2026-12-20 16:16:46'),(4,'buyer3','buyer3@gmail.com','$2a$10$XleQ9hMK7f5W3SYpSXERjePd8DhOKGk35YGjAU4TKZg7PEiw1KhbW','Lê Minh Cường',NULL,NULL,NULL,'BUYER',1,'2026-12-20 16:16:47'),(5,'buyer4','buyer4@gmail.com','$2a$10$m8phQWvi3dQllw79LuzpvuUwYri3BvehfBgRi9W2XVwDAE3cbWjMG','Phạm Thị Lan',NULL,NULL,NULL,'BUYER',1,'2026-12-20 16:16:48'),(6,'buyer5','buyer5@gmail.com','$2a$10$S3P9CIMhtKsVI0jvyl7b8.wZ.CcJhWR6pvkXfIe.psnpd5PZ2EfmC','Hoàng Quốc Việt',NULL,NULL,NULL,'BUYER',1,'2026-12-20 16:16:49'),(7,'seller1','seller1@gmail.com','$2a$10$f066EolqXTuAkartGK4PP.yJdZf6EaJFRiVu4hzOjKH6xe8ACmsAC','Nguyễn Thành Long',NULL,NULL,NULL,'SELLER',1,'2026-12-20 16:16:50'),(8,'seller2','seller2@gmail.com','$2a$10$Jdq2YwgRaaDTl6Iu1HK7nu8lLco/1dxwMsnCSamwoEavSKtk3TmdW','Trần Quang Huy',NULL,NULL,NULL,'SELLER',1,'2026-12-20 16:16:51'),(9,'seller3','seller3@gmail.com','$2a$10$peUUedcO2B.lms20oSMTGO5FG9B6USKSkfch0ev96hDzuB/uAhNLS','Võ Thu Hà',NULL,NULL,NULL,'SELLER',1,'2026-12-20 16:16:52'),(10,'seller4','seller4@gmail.com','$2a$10$mIj5B1SeEV5Oqog61bKho.aDJTBzBzP/Zyq1SGNX041B4hK7tHmSO','Đặng Minh Tuấn',NULL,NULL,NULL,'SELLER',1,'2026-12-20 16:16:53'),(11,'seller5','seller5@gmail.com','$2a$10$LX2mJSAtnDtxGdFob0C6u.Jp7G5lJhmwLqztyMxbHEyqnU63pQhmy','Bùi Lan Phương',NULL,NULL,NULL,'SELLER',1,'2026-12-20 16:16:54');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-21 18:37:10
