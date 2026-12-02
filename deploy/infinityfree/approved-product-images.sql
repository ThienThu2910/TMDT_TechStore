-- Apply after publishing the three JPEGs and the frontend with photo attribution.

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS image_backup_20261201_three_approved LIKE product_images;

START TRANSACTION;

-- Keep locking reads inside SET so phpMyAdmin does not append its display LIMIT.
SET @locked_products = (SELECT GROUP_CONCAT(id ORDER BY id) FROM products WHERE id IN (5,7,12) FOR UPDATE);
SET @locked_images = (SELECT GROUP_CONCAT(id ORDER BY id) FROM product_images WHERE product_id IN (5,7,12) FOR UPDATE);

SET @identity_count = (SELECT COUNT(*) FROM products p JOIN brands b ON b.id=p.brand_id WHERE
    (p.id = 5 AND BINARY p.slug = 'sony-wh-1000xm5' AND BINARY p.name = 'Sony WH-1000XM5 chống ồn' AND BINARY b.name = 'Sony')
 OR     (p.id = 7 AND BINARY p.slug = 'samsung-galaxy-s24-ultra' AND BINARY p.name = 'Samsung Galaxy S24 Ultra 256GB' AND BINARY b.name = 'Samsung')
 OR     (p.id = 12 AND BINARY p.slug = 'samsung-galaxy-tab-s9-fe' AND BINARY p.name = 'Samsung Galaxy Tab S9 FE 128GB' AND BINARY b.name = 'Samsung'));

SET @gallery_count = (SELECT COUNT(*) FROM (
  SELECT pi.product_id FROM product_images pi WHERE pi.product_id IN (5,7,12)
  GROUP BY pi.product_id HAVING
       (pi.product_id = 5 AND COUNT(*) = 3 AND SHA2(GROUP_CONCAT(pi.image_url ORDER BY pi.sort_order,pi.id SEPARATOR '|'),256) = '23d0bb8d8ee8478d77696c22d720f288ea3aa214f3a2d04ac090651884426f59')
    OR        (pi.product_id = 7 AND COUNT(*) = 2 AND SHA2(GROUP_CONCAT(pi.image_url ORDER BY pi.sort_order,pi.id SEPARATOR '|'),256) = 'e1d72dd783e643aa168c9de40265351d425f8206c08af587f6d001b5461c2bc1')
    OR        (pi.product_id = 12 AND COUNT(*) = 2 AND SHA2(GROUP_CONCAT(pi.image_url ORDER BY pi.sort_order,pi.id SEPARATOR '|'),256) = 'd90f1c1dc81e200d698cbe81ab3379432456c36c35658d2cbc5c965ef80f8f2a')
) AS matched);

SET @backup_rows = (SELECT COUNT(*) FROM image_backup_20261201_three_approved);

SET @apply = (@identity_count=3 AND @gallery_count=3 AND @backup_rows=0);

INSERT INTO image_backup_20261201_three_approved (id,product_id,image_url,alt_text,sort_order,created_at)
SELECT id,product_id,image_url,alt_text,sort_order,created_at FROM product_images
WHERE @apply=1 AND product_id IN (5,7,12);

SET @apply = (@apply=1 AND 7 = (SELECT COUNT(*) FROM image_backup_20261201_three_approved b
  JOIN product_images pi ON pi.id=b.id AND pi.product_id=b.product_id AND BINARY pi.image_url=BINARY b.image_url
    AND pi.alt_text <=> b.alt_text AND pi.sort_order=b.sort_order AND pi.created_at <=> b.created_at
  WHERE pi.product_id IN (5,7,12)));

SET @first_5 = (SELECT id FROM product_images WHERE product_id=5 ORDER BY sort_order,id LIMIT 1);
SET @first_7 = (SELECT id FROM product_images WHERE product_id=7 ORDER BY sort_order,id LIMIT 1);
SET @first_12 = (SELECT id FROM product_images WHERE product_id=12 ORDER BY sort_order,id LIMIT 1);

UPDATE product_images SET image_url = CASE product_id
  WHEN 5 THEN '/uploads/products/62ec8844-e625-5254-bc96-056488f56338.jpg'
  WHEN 7 THEN '/uploads/products/e3b9bec5-4d4f-581a-9580-1620227e3052.jpg'
  WHEN 12 THEN '/uploads/products/7549f89a-1abd-5f28-a925-6ba0722932b2.jpg'
  ELSE image_url END, alt_text = CASE product_id
  WHEN 5 THEN 'Sony WH-1000XM5 chống ồn'
  WHEN 7 THEN 'Samsung Galaxy S24 Ultra 256GB'
  WHEN 12 THEN 'Samsung Galaxy Tab S9 FE 128GB'
  ELSE alt_text END
WHERE @apply=1 AND id IN (@first_5,@first_7,@first_12);

SET @updated = (SELECT COUNT(*) FROM product_images WHERE
     (id=@first_5 AND image_url='/uploads/products/62ec8844-e625-5254-bc96-056488f56338.jpg')
  OR (id=@first_7 AND image_url='/uploads/products/e3b9bec5-4d4f-581a-9580-1620227e3052.jpg')
  OR (id=@first_12 AND image_url='/uploads/products/7549f89a-1abd-5f28-a925-6ba0722932b2.jpg'));

DELETE FROM product_images WHERE @apply=1 AND @updated=3 AND product_id IN (5,7,12)
  AND id NOT IN (@first_5,@first_7,@first_12);

COMMIT;


