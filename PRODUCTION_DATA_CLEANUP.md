# Production data cleanup

The application no longer seeds demo data in the frontend. If the existing Supabase account still contains the old demo rows, run `supabase/cleanup_demo_data.sql` **only after confirming those rows are sample data**. The script targets the sample customer names used in the development screenshots and related records.
