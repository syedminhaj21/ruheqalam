-- Example seed (dev). Run after 001_ruheqalam_schema.sql

INSERT INTO ruheqalam.art_pieces (title, description, price, media_urls, tags)
VALUES (
  'Desert Horizon',
  'Oil on canvas exploring light across dunes.',
  1200.00,
  ARRAY[
    'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    'https://res.cloudinary.com/demo/image/upload/sample.jpg',
    'https://res.cloudinary.com/demo/video/upload/dog.mp4'
  ],
  ARRAY['landscape', 'oil']
);
