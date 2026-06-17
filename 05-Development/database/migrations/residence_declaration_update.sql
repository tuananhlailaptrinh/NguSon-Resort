-- =========================================================================
-- DATABASE MIGRATION SCRIPT: ADD TEMPORARY RESIDENCE DETAILS
-- SYSTEM: RESORT & SPA MANAGEMENT (N NSRMS)
-- DIALECT: MICROSOFT SQL SERVER (T-SQL)
-- =========================================================================

USE ResortSpaDB;
GO

-- 1. Add new columns for Vietnam Residence Law 2020 compliance
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.room_guest_declaration') AND name = 'nationality')
BEGIN
    ALTER TABLE dbo.room_guest_declaration ADD nationality NVARCHAR(100) NULL;
    PRINT 'Added column nationality to dbo.room_guest_declaration';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.room_guest_declaration') AND name = 'visa_number')
BEGIN
    ALTER TABLE dbo.room_guest_declaration ADD visa_number VARCHAR(100) NULL;
    PRINT 'Added column visa_number to dbo.room_guest_declaration';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('dbo.room_guest_declaration') AND name = 'entry_date')
BEGIN
    ALTER TABLE dbo.room_guest_declaration ADD entry_date DATETIME2 NULL;
    PRINT 'Added column entry_date to dbo.room_guest_declaration';
END
GO

-- 2. Create index to optimize search and guest reporting
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_guest_decl_detail' AND object_id = OBJECT_ID('dbo.room_guest_declaration'))
BEGIN
    CREATE INDEX IX_guest_decl_detail ON dbo.room_guest_declaration(booking_detail_id);
    PRINT 'Created index IX_guest_decl_detail';
END
GO
