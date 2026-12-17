### Running Tests
This project uses manual end-to-end and endpoint verification tests:
1. **GET Database Entries:** Visit `/api/entries` and confirm a JSON array of rows from Supabase `public.api_entries` is returned.
2. **POST New Entry:** On `directory.html`, submit the **Add a New API** form, confirm the SweetAlert2 success popup appears, refresh the page, and verify the new row persists in Supabase.
3. **External API Proxy:** Visit `/api/external` and confirm live currency JSON is returned from the Frankfurter API via the Express backend.
