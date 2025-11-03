// Environment configuration for B2C app
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';
export const ASTRO_API_BASE_URL = import.meta.env.VITE_ASTRO_API_BASE_URL || 'https://app.astroraag.com';

// Payment gateway configuration
export const PAYMENT_CONFIG = {
  // Razorpay configuration (replace with your actual keys)
  RAZORPAY_KEY_ID: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_xxxxxxxxx',
  RAZORPAY_KEY_SECRET: import.meta.env.VITE_RAZORPAY_KEY_SECRET || 'rzp_test_xxxxxxxxx',
  
  // PayU configuration (replace with your actual keys)
  PAYU_MERCHANT_KEY: import.meta.env.VITE_PAYU_MERCHANT_KEY || 'xxxxxxxx',
  PAYU_SALT: import.meta.env.VITE_PAYU_SALT || 'xxxxxxxx',
  
  // Stripe configuration (replace with your actual keys)
  STRIPE_PUBLISHABLE_KEY: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_xxxxxxxxx',
  
  // PayPal configuration
  PAYPAL_CLIENT_ID: import.meta.env.VITE_PAYPAL_CLIENT_ID || 'xxxxxxxxx',
  
  // Environment
  ENVIRONMENT: import.meta.env.VITE_ENVIRONMENT || 'development'
};

// App configuration
export const APP_CONFIG = {
  APP_NAME: 'Jyotiq',
  APP_VERSION: '1.0.0',
  TOKEN_COST_PER_MESSAGE: 1, // 1 token per chat message
  FREE_TRIAL_TOKENS: 5, // Free tokens for new users
  CURRENCY: 'INR',
  CURRENCY_SYMBOL: '₹',
  
  // Session configuration
  SESSION_TIMEOUT: 3600000, // 1 hour in milliseconds
  
  // Chat configuration
  MAX_MESSAGE_LENGTH: 1000,
  MAX_CHAT_HISTORY: 50,
  
  // Profile configuration
  REQUIRED_PROFILE_FIELDS: ['birth_date', 'birth_time', 'birth_place', 'gender']
};

// Feature flags
export const FEATURES = {
  PAYMENT_GATEWAY: true,
  TOKEN_SYSTEM: true,
  CHAT_HISTORY: true,
  KUNDALI_VIEWER: true,
  PROFILE_MANAGEMENT: true,
  PUSH_NOTIFICATIONS: false // Future feature
};
