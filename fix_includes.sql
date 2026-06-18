USE ResortSpaDB;
GO

-- Fix encoding: alter includes column to NVARCHAR first
ALTER TABLE dbo.retreat_packages ALTER COLUMN includes NVARCHAR(MAX) NULL;
GO

-- Update includes for package 1 (5-day Detox)
UPDATE dbo.retreat_packages
SET includes = N'Tắm Ngâm Lá Thảo Dược Dao Đỏ;Massage Trị Liệu Đá Núi Lửa;Liệu Pháp Trăn Trở Da Toàn Thân'
WHERE package_id = 1;

-- Update includes for package 2 (Yoga Weekend)
UPDATE dbo.retreat_packages
SET includes = N'Tắm Ngâm Lá Thảo Dược Dao Đỏ;Massage Trị Liệu Đá Núi Lửa;Liệu Pháp Trăn Trở Da Toàn Thân'
WHERE package_id = 2;

-- Update includes for package 3 (Weight Loss)
UPDATE dbo.retreat_packages
SET includes = N'Thực Đơn Keto/Vegan Riêng Biệt;5 Buổi Tập Luyện PT 1-1;Bồn Tắm Khoáng Nóng Riêng Biệt'
WHERE package_id = 3;

-- Update includes for package 4 (Stress Relief)
UPDATE dbo.retreat_packages
SET includes = N'Tắm Rừng Phục Hồi;Trị Liệu Chuông Xoay Tây Tạng;Massage Đá Muối Himalaya'
WHERE package_id = 4;

-- Update includes for package 5 (Spine Recovery)
UPDATE dbo.retreat_packages
SET includes = N'Khám Trực Tiếp Bác Sĩ Chuyên Khoa;3 Buổi Nắn Chỉnh Cột Sống;2 Buổi Vật Lý Trị Liệu'
WHERE package_id = 5;

-- Also fix description and other text columns for all packages
ALTER TABLE dbo.retreat_packages ALTER COLUMN description NVARCHAR(MAX) NULL;
GO

SELECT package_id, name, LEFT(includes, 60) AS inc FROM retreat_packages;
GO
