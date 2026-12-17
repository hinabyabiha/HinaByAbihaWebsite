-- Explicit table grants are required in addition to RLS policies.
-- Admin and public server requests use the service_role-backed secret key.
grant usage on schema public to anon, authenticated, service_role;

grant select on table
  public.categories,
  public.designs,
  public.design_images,
  public.packages,
  public.package_addons,
  public.testimonials,
  public.faqs
to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
