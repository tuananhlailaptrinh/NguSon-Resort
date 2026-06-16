-- Run on existing ResortSpaDB if spa_booking was created before IN_PROGRESS was added
USE ResortSpaDB;
GO

IF EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_spa_booking_Status')
BEGIN
    ALTER TABLE dbo.spa_booking DROP CONSTRAINT CK_spa_booking_Status;
END
GO

ALTER TABLE dbo.spa_booking ADD CONSTRAINT CK_spa_booking_Status
    CHECK (status IN ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NOSHOW'));
GO
