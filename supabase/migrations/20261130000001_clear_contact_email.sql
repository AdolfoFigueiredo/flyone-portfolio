update public.site_settings
set value = '""'::jsonb, updated_at = now()
where key = 'contact_email';
