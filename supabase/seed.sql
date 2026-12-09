-- Nestora seed (run after creating users/profiles)
-- Replace UUIDs with real auth.users/profile ids.

insert into public.properties (id, agent_id, title, description, listing_type, property_type, price, currency, address, city, state, postal_code, latitude, longitude, bedrooms, bathrooms, area_sqft, furnishing, amenities, features, status, is_featured)
values
('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000001', 'The Verdant Residence', 'A calm, light-filled apartment surrounded by greenery.', 'sale', 'apartment', 425000, 'USD', '18 Parkview Avenue', 'San Francisco', 'CA', '94107', 37.7749, -122.4194, 3, 2, 1680, 'semi-furnished', array['Parking','Gym','Garden'], array['Park View','Smart Home'], 'approved', true)
on conflict (id) do nothing;
