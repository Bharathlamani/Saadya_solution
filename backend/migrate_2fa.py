"""Add 2FA columns to admin_users table."""

import asyncio
import logging
from sqlalchemy import text
from database import engine

logger = logging.getLogger(__name__)


async def add_2fa_columns():
    """Add two_fa_enabled and two_fa_secret columns to admin_users table."""
    async with engine.begin() as conn:
        try:
            # Check if columns exist
            result = await conn.execute(
                text("""
                    SELECT COLUMN_NAME 
                    FROM INFORMATION_SCHEMA.COLUMNS 
                    WHERE TABLE_NAME='admin_users' 
                    AND COLUMN_NAME IN ('two_fa_enabled', 'two_fa_secret')
                """)
            )
            existing_columns = {row[0] for row in result}
            
            # Add two_fa_enabled if it doesn't exist
            if 'two_fa_enabled' not in existing_columns:
                await conn.execute(
                    text("""
                        ALTER TABLE admin_users 
                        ADD COLUMN two_fa_enabled BOOLEAN DEFAULT FALSE
                    """)
                )
                logger.info("Added two_fa_enabled column")
            
            # Add two_fa_secret if it doesn't exist
            if 'two_fa_secret' not in existing_columns:
                await conn.execute(
                    text("""
                        ALTER TABLE admin_users 
                        ADD COLUMN two_fa_secret VARCHAR(255) NULL
                    """)
                )
                logger.info("Added two_fa_secret column")
                
            logger.info("2FA columns added successfully")
            
        except Exception as e:
            logger.error(f"Error adding 2FA columns: {str(e)}")
            raise


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    asyncio.run(add_2fa_columns())
    print("Migration completed!")
