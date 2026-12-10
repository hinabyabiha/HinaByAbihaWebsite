insert into public.categories(name,slug,sort_order) values
('Bridal','bridal',1),('Arabic','arabic',2),('Indo-Pak','indo-pak',3),('Minimal','minimal',4),('Party & Eid','party-eid',5),('Kids','kids',6)
on conflict(slug) do nothing;

insert into public.faqs(question,answer,sort_order) values
('How long does mehndi take to dry?','Let it dry naturally for several hours. When it begins to flake, gently scrape it away; avoid washing it off with water.',1),
('How long will the colour last?','Stain depth varies by skin and aftercare. The colour develops over 24–48 hours and usually lasts one to two weeks.',2),
('Do you travel to my home or venue?','Home service is available around Sahiwal and Harappa. Share your location and we can discuss travel for your event.',3),
('Do I need to pay an advance?','An advance may be requested to secure your date. Your quote will include the details before anything is confirmed.',4)
on conflict do nothing;

insert into public.packages(name,short_description,price_type,price,duration,includes,badge,is_visible,show_on_home,sort_order) values
('Simple Hands','Delicate details for the little moments worth celebrating.','from',1500,'30–45 minutes',array['One side, both hands','Simple custom pattern'],'',true,true,1),
('Party & Eid Special','A little extra flourish for a day full of your favourite people.','from',3500,'1–1.5 hours',array['Both sides of both hands','Personalised design'],'A favourite',true,true,2),
('Bridal Complete','A bespoke bridal experience, created around your story.','quote',null,'By consultation',array['Custom bridal pattern','Hands and feet options'],'Bridal favourite',true,true,3)
on conflict do nothing;
insert into public.package_addons(name,price_note,sort_order) values ('Travel outside Sahiwal','Quoted by location',1),('Additional person','Ask for a group quote',2),('Feet design','Quoted by design',3);

insert into public.testimonials(name,text,is_visible,is_sample,sort_order) values
('SAMPLE - replace with real review','Sample placeholder only. Replace this entry with a real customer review before publishing.',false,true,1),
('SAMPLE - replace with real review','Sample placeholder only. Replace this entry with a real customer review before publishing.',false,true,2)
on conflict do nothing;

insert into public.designs(title,slug,short_description,description,tags,status,is_featured,sort_order) values
('Bridal Garden','bridal-garden','An intricate celebration of florals and fine lines.','Placeholder design: replace this description and upload Abiha’s real design photographs.','{bridal,floral}','draft',true,1),
('Eid Crescent','eid-crescent','A delicate pattern for festive evenings.','Placeholder design: replace this description and upload Abiha’s real design photographs.','{eid,minimal}','draft',true,2),
('Arabic Flow','arabic-flow','Bold petals and flowing movement.','Placeholder design: replace this description and upload Abiha’s real design photographs.','{arabic,party}','draft',true,3)
on conflict(slug) do nothing;

insert into public.site_settings(id,settings) values (1, jsonb_build_object(
  'adminEmail','hinabyabiha@gmail.com','businessName','Hina by Abiha','artistName','Abiha','tagline','Handcrafted mehndi for your most beautiful moments',
  'heroTitle','A little henna. A lot of heart.','heroSubtitle','Handcrafted mehndi for your most beautiful moments.',
  'about','Hi, I''m Abiha, the hands and heart behind Hina by Abiha. Mehndi has always been more than a design for me. It''s the excitement before a wedding, the laughter at an Eid night, the little moment when someone looks at their hands and smiles. Over the past two years I have been creating each design by hand, with close attention to detail, clean lines and patterns that feel personal to you. From delicate minimal designs to full bridal sets, I would love to be part of your special day. Send me a request and let''s create something beautiful together.',
  'yearsExperience',2,'whatsapp','923431154881','email','hinabyabiha@gmail.com','instagram','@hinabyabiha',
  'serviceAreas',jsonb_build_array('Sahiwal','Harappa','Surrounding areas'),'workingHours','10:00 AM to 8:00 PM daily','currency','PKR','acceptingBookings',true
)) on conflict(id) do nothing;
