from django.core.management.base import BaseCommand
from apps.categories.models import Category
from apps.products.models import Product, ProductImage


class Command(BaseCommand):
    help = 'Seeds initial categories and curated products into the database'

    def handle(self, *args, **kwargs):
        categories_data = [
            {'name': 'Audio & Acoustics', 'description': 'Precision studio headphones, wireless speakers, and acoustic gear.'},
            {'name': 'Minimalist Carry', 'description': 'Architectural backpacks, leather totes, and everyday organizers.'},
            {'name': 'Workspace & Desk', 'description': 'Mechanical keyboards, desk lamps, and ergonomic accessories.'},
            {'name': 'Horology & Wearables', 'description': 'Chronographs, minimalist watches, and smart timepieces.'},
        ]

        cats = {}
        for item in categories_data:
            cat, _ = Category.objects.get_or_create(name=item['name'], defaults={'description': item['description']})
            cats[item['name']] = cat

        products_data = [
            {
                'category': cats['Audio & Acoustics'],
                'name': 'Aether ANC Studio Headphones',
                'brand': 'Aether Audio',
                'description': 'Active noise-cancelling over-ear headphones crafted with anodized aluminum yokes, memory-foam lambskin cushions, and 40-hour battery endurance.',
                'price': '14999.00',
                'discount_price': '11999.00',
                'stock': 24,
                'is_featured': True,
                'img': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Horology & Wearables'],
                'name': 'Nordic Automatic Chronograph 40mm',
                'brand': 'Vespera',
                'description': 'Sapphire crystal glass, brushed 316L surgical steel case, and full-grain Italian vegetable-tanned leather strap.',
                'price': '18500.00',
                'discount_price': '15499.00',
                'stock': 15,
                'is_featured': True,
                'img': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Minimalist Carry'],
                'name': 'Nomad Weatherproof Commuter Pack 22L',
                'brand': 'Kanso Goods',
                'description': 'Ballistic Cordura shell with waterproof YKK AquaGuard zippers, suspended 16-inch laptop vault, and magnetic sternum strap.',
                'price': '7499.00',
                'discount_price': '5999.00',
                'stock': 32,
                'is_featured': True,
                'img': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Workspace & Desk'],
                'name': 'Keychron Q1 Custom Mechanical Keyboard',
                'brand': 'Keychron',
                'description': 'CNC machined 6063 aluminum body, gasket-mounted design, hot-swappable tactile switches, and south-facing RGB.',
                'price': '12999.00',
                'discount_price': None,
                'stock': 18,
                'is_featured': True,
                'img': 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Workspace & Desk'],
                'name': 'Lumina Architect Brass Desk Lamp',
                'brand': 'Atelier Light',
                'description': 'Stepless warm-to-daylight CRI 97+ LED illumination with weighted solid brass base and touch dimmer.',
                'price': '6499.00',
                'discount_price': '4999.00',
                'stock': 12,
                'is_featured': False,
                'img': 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Audio & Acoustics'],
                'name': 'Sonos Roam Portable Acoustic Speaker',
                'brand': 'Sonos',
                'description': 'IP67 waterproof and dustproof smart speaker with automatic Trueplay tuning for rich room-filling sound anywhere.',
                'price': '9999.00',
                'discount_price': '8499.00',
                'stock': 20,
                'is_featured': False,
                'img': 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Minimalist Carry'],
                'name': 'Heritage Full-Grain Leather Weekender',
                'brand': 'Kanso Goods',
                'description': 'Handcrafted from drum-dyed top-grain leather with solid brass hardware and dedicated shoe compartment.',
                'price': '16999.00',
                'discount_price': '13999.00',
                'stock': 9,
                'is_featured': False,
                'img': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=900&q=80',
            },
            {
                'category': cats['Horology & Wearables'],
                'name': 'Aero Titanium Fitness & Sleep Ring',
                'brand': 'Aura Labs',
                'description': 'Grade-5 aerospace titanium ring tracking HRV, sleep stages, and recovery with 7-day battery life.',
                'price': '21999.00',
                'discount_price': '18999.00',
                'stock': 14,
                'is_featured': False,
                'img': 'https://images.unsplash.com/photo-1617043786394-f977fa12eddf?auto=format&fit=crop&w=900&q=80',
            },
        ]

        for p in products_data:
            product, created = Product.objects.get_or_create(
                name=p['name'],
                defaults={
                    'category': p['category'],
                    'brand': p['brand'],
                    'description': p['description'],
                    'price': p['price'],
                    'discount_price': p['discount_price'],
                    'stock': p['stock'],
                    'is_featured': p['is_featured'],
                },
            )
            if created:
                ProductImage.objects.create(product=product, image_url=p['img'], alt_text=p['name'], is_primary=True)

        self.stdout.write(self.style.SUCCESS('Successfully seeded categories and products!'))