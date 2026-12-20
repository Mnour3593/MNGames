INSERT INTO products (title, description, category, price, stock_quantity, image_url)
SELECT seed.title, seed.description, seed.category, seed.price, seed.stock_quantity, seed.image_url
FROM (VALUES
    ('Aetherfall: Shattered Crown', 'A story-driven fantasy action RPG with a handcrafted open world and a full single-player campaign.', 'DIGITAL_GAME', 59.99, 120, NULL),
    ('Neon Drift: Circuit Breaker', 'High-speed arcade racing through a rain-soaked near-future city, with time trials and local split-screen.', 'DIGITAL_GAME', 34.99, 85, NULL),
    ('Deep Signal', 'A tense science-fiction exploration game set aboard an abandoned research vessel.', 'DIGITAL_GAME', 29.99, 70, NULL),
    ('Ironwood Tactics', 'A turn-based strategy game featuring a branching campaign and skirmish mode.', 'DIGITAL_GAME', 39.99, 55, NULL),
    ('Wild Meridian', 'Explore a remote frontier in this narrative adventure with an original orchestral score.', 'DIGITAL_GAME', 49.99, 90, NULL),
    ('Aetherfall: Founders Edition (Collector Box)', 'Limited physical run with the complete game, cloth map, art booklet, and numbered steel case.', 'PHYSICAL_GAME', 129.99, 18, NULL),
    ('Deep Signal: Archive Edition', 'Limited physical edition including the game, soundtrack disc, and developer field notes.', 'PHYSICAL_GAME', 89.99, 24, NULL),
    ('Ironwood Tactics: Commander Edition', 'Physical strategy game edition with a printed campaign atlas and exclusive unit cards.', 'PHYSICAL_GAME', 74.99, 30, NULL),
    ('Nova X Home Console - 1 TB', 'Current-generation home console with 1 TB storage, wireless networking, and one included controller.', 'CONSOLE', 499.99, 12, NULL),
    ('Nova S Compact Console - 512 GB', 'Compact digital-only home console with 512 GB storage and quiet thermal design.', 'CONSOLE', 329.99, 16, NULL),
    ('Arc Wireless Controller - Midnight', 'Wireless gamepad with adjustable vibration, a 3.5 mm headset jack, and USB-C charging.', 'CONTROLLER', 69.99, 40, NULL),
    ('Arc Wireless Controller - Glacier', 'Wireless gamepad with adjustable vibration, a 3.5 mm headset jack, and USB-C charging.', 'CONTROLLER', 69.99, 32, NULL),
    ('Forge Pro Controller', 'Precision controller with remappable rear paddles, textured grips, and replaceable thumbsticks.', 'CONTROLLER', 119.99, 14, NULL),
    ('Arc Compact Controller', 'Lightweight wired controller with a 2.5 m USB-C cable for desktop and console play.', 'CONTROLLER', 39.99, 28, NULL)
) AS seed(title, description, category, price, stock_quantity, image_url)
WHERE NOT EXISTS (
    SELECT 1 FROM products existing WHERE existing.title = seed.title
);

INSERT INTO users (firebase_uid, email, display_name, role)
VALUES
    ('seed-customer-001', 'sam.player@example.test', 'Sam Player', 'USER'),
    ('seed-admin-001', 'store.admin@example.test', 'Store Admin', 'ADMIN')
ON CONFLICT (firebase_uid) DO NOTHING;

INSERT INTO product_questions (product_id, user_id, question_text, answer_text, answered_by, answered_at)
SELECT p.id, u.id, q.question_text, q.answer_text, a.id, CURRENT_TIMESTAMP
FROM (VALUES
    ('Aetherfall: Shattered Crown', 'Is the digital edition delivered as soon as checkout completes?', 'Yes. Your order history shows the generated game key immediately after checkout.', 'store.admin@example.test'),
    ('Aetherfall: Founders Edition (Collector Box)', 'Is this collector edition a limited production run?', 'Yes. This listing is limited to the remaining stock shown on the product page.', 'store.admin@example.test'),
    ('Nova X Home Console - 1 TB', 'Does the console include a controller?', 'Yes, one Arc Wireless Controller is included in the box.', 'store.admin@example.test'),
    ('Arc Wireless Controller - Midnight', 'Can this controller connect to a PC?', 'Yes. It supports a wired USB-C connection and compatible wireless pairing.', 'store.admin@example.test')
) AS q(product_title, question_text, answer_text, admin_email)
JOIN products p ON p.title = q.product_title
JOIN users u ON u.firebase_uid = 'seed-customer-001'
JOIN users a ON a.email = q.admin_email
WHERE NOT EXISTS (
    SELECT 1
    FROM product_questions existing
    WHERE existing.product_id = p.id AND existing.question_text = q.question_text
);
