import type { StoreProduct } from '../components/ProductCard';

export interface MockProduct extends StoreProduct {
  description: string;
  short_description: string;
  category: string;
  image: string;
  gallery_images: string[];
  video_url: string;
  visible: boolean;
}

export const MOCK_STATS = {
  total_users: 1248,
  total_products: 34,
};

export const MOCK_BUYERS = [
  { rank: 1, username: 'AlexV_RP', avatar: '/logo.png', products_count: 18 },
  { rank: 2, username: 'KiraMods', avatar: '/logo.png', products_count: 14 },
  { rank: 3, username: 'SantiDev', avatar: '/logo.png', products_count: 11 },
  { rank: 4, username: 'NeonDrift', avatar: '/logo.png', products_count: 9 },
  { rank: 5, username: 'Zack_99', avatar: '/logo.png', products_count: 7 },
];

export const MOCK_PRODUCTS: MockProduct[] = [
  {
    id: 1,
    name: 'Sistema de Inventario Elite',
    short_description: 'Inventario moderno con drag & drop, peso, slots rápidos y soporte OX/QB.',
    description:
      'Sistema completo de inventario optimizado a 0.01ms en resmon. Incluye interfaz limpia, slots rápidos, crafteo básico y compatibilidad con ESX y QBCore.',
    price: 24.99,
    category: 'scripts',
    image: '/logo.png',
    gallery_images: ['/logo.png'],
    video_url: '',
    visible: true,
  },
  {
    id: 2,
    name: 'HUD Minimalista Pro',
    short_description: 'HUD configurable con velocímetro, voz, vida, hambre y modo cinemático.',
    description:
      'HUD ligero y personalizable desde el cliente. Incluye editor de posición, colores dinámicos y bajo consumo de recursos.',
    price: 0,
    category: 'scripts',
    image: '/logo.png',
    gallery_images: ['/logo.png'],
    video_url: '',
    visible: true,
  },
  {
    id: 3,
    name: 'Ducati Panigale V4 Custom',
    short_description: 'Moto deportiva optimizada con sonido personalizado y tuning completo.',
    description:
      'Modelo 3D de alta calidad con LODs optimizados para servidores FiveM, físicas ajustadas y piezas modificables.',
    price: 19.99,
    category: 'motorcycles',
    image: '/logo.png',
    gallery_images: ['/logo.png'],
    video_url: '',
    visible: true,
  },
  {
    id: 4,
    name: 'Nissan GT-R R35 Widebody',
    short_description: 'Vehículo deportivo con kit widebody, luces LED y manejo realista.',
    description:
      'Incluye múltiples liveries, interior detallado con diales funcionales y handling balanceado para roleplay.',
    price: 29.99,
    category: 'cars',
    image: '/logo.png',
    gallery_images: ['/logo.png'],
    video_url: '',
    visible: true,
  },
  {
    id: 5,
    name: 'Concesionario Central MLO',
    short_description: 'Interior MLO moderno con sala de exposición, oficinas y taller.',
    description:
      'Mapeo optimizado sin caídas de FPS, iluminación cuidada y colisiones verificadas.',
    price: 34.99,
    category: 'models',
    image: '',
    gallery_images: [],
    video_url: '',
    visible: true,
  },
  {
    id: 6,
    name: 'Garaje Avanzado + Impound',
    short_description: 'Control total de vehículos personales, de facción e incautados.',
    description:
      'Script de garajes con vista previa, transferencia entre jugadores y registro de multas.',
    price: 15.0,
    category: 'scripts',
    image: '',
    gallery_images: [],
    video_url: '',
    visible: true,
  },
  {
    id: 7,
    name: 'Plan VIP Mensual',
    short_description: 'Acceso a scripts exclusivos, soporte prioritario y descuentos en tienda.',
    description: 'Suscripción mensual con beneficios en toda la tienda.',
    price: 39.99,
    category: 'plans',
    image: '',
    gallery_images: [],
    video_url: '',
    visible: true,
    _isPlan: true,
  },
];

export const MOCK_FEEDBACK = [
  {
    id: 1,
    user: { username: 'AlexV_RP', avatar: '/logo.png' },
    rating: 5,
    comment: 'Excelente optimización en los scripts, el soporte por Discord respondió en minutos.',
  },
  {
    id: 2,
    user: { username: 'KiraMods', avatar: '/logo.png' },
    rating: 5,
    comment: 'Las motos tienen un manejo brutal y no consumen nada de FPS en el servidor.',
  },
  {
    id: 3,
    user: { username: 'SantiDev', avatar: '/logo.png' },
    rating: 5,
    comment: 'Instalación súper sencilla y código muy limpio para adaptar a nuestro framework.',
  },
  {
    id: 4,
    user: { username: 'NeonDrift', avatar: '/logo.png' },
    rating: 4,
    comment: 'Muy buen nivel de detalle en los autos, totalmente recomendado.',
  },
  {
    id: 5,
    user: { username: 'Zack_99', avatar: '/logo.png' },
    rating: 5,
    comment: 'El MLO del concesionario quedó increíble en nuestra ciudad, cero bugs.',
  },
  {
    id: 6,
    user: { username: 'LunaRP', avatar: '/logo.png' },
    rating: 5,
    comment: 'Entrega automática al instante después de pagar. Volveré a comprar seguro.',
  },
  {
    id: 7,
    user: { username: 'MateoFX', avatar: '/logo.png' },
    rating: 5,
    comment: 'El HUD gratis es mejor que muchos de pago. Gran calidad.',
  },
];

export const MOCK_COUPONS = [
  {
    code: 'ELITE20',
    description: 'Descuento de bienvenida en toda la tienda',
    discount_type: 'percentage' as const,
    discount_value: 20,
    min_purchase: 10,
  },
];
