insert into services(code, name) values
 ('BATH','Bath & Dry'),
 ('FULL_GROOM','Full Groom'),
 ('NAIL_TRIM','Nail Trim'),
 ('TEETH','Teeth Cleaning'),
 ('DESHED','De-shedding')
on conflict (code) do nothing;

insert into groomer_profiles(business_name,bio,years_exp,lat,lng,rating) values
 ('Paws & Relax','Mobile groomer specializing in doodles',5, 45.5200,-122.6740,4.8),
 ('Bark & Bubbles','Salon with weekend hours',7, 45.5260,-122.6800,4.6),
 ('Fresh Pup Co.','Solo groomer, gentle handling',3, 45.5150,-122.6700,4.9)
on conflict do nothing;

insert into groomer_services(groomer_id,service_code,price_min,price_max,duration_min) values
 (1,'FULL_GROOM',85,140,120),(1,'NAIL_TRIM',15,25,15),(1,'DESHED',60,100,60),
 (2,'BATH',40,70,60),(2,'FULL_GROOM',90,160,120),(2,'TEETH',20,30,15),
 (3,'NAIL_TRIM',12,22,15),(3,'BATH',35,65,60),(3,'FULL_GROOM',80,130,110);
