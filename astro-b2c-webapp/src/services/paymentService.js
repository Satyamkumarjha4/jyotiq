// Payment Gateway Service for B2C app
import { PAYMENT_CONFIG, API_BASE_URL, APP_CONFIG } from '../config';
import { authService } from './authService';

class PaymentService {
  constructor() {
    this.supportedGateways = ['razorpay', 'payu', 'stripe', 'paypal', 'mock'];
    this.isScriptLoaded = {};
  }

  // Load payment gateway scripts dynamically
  async loadPaymentScript(gateway) {
    if (this.isScriptLoaded[gateway]) {
      return true;
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      
      switch (gateway) {
        case 'razorpay':
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          break;
        case 'stripe':
          script.src = 'https://js.stripe.com/v3/';
          break;
        case 'paypal':
          script.src = `https://www.paypal.com/sdk/js?client-id=${PAYMENT_CONFIG.PAYPAL_CLIENT_ID}&currency=${APP_CONFIG.CURRENCY}`;
          break;
        case 'payu':
          script.src = 'https://secure.payu.in/_payment';
          break;
        default:
          resolve(true); // For mock payments
          return;
      }

      script.onload = () => {
        this.isScriptLoaded[gateway] = true;
        resolve(true);
      };
      
      script.onerror = () => {
        reject(new Error(`Failed to load ${gateway} payment script`));
      };

      document.head.appendChild(script);
    });
  }

  // Get available token packages
  async getTokenPackages() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tokens/packages`);
      const data = await response.json();
      
      if (data.success) {
        return data.packages;
      } else {
        // Return default packages if API is not available
        return this.getDefaultPackages();
      }
    } catch (error) {
      console.warn('Failed to fetch packages from API, using defaults:', error);
      return this.getDefaultPackages();
    }
  }

  // Default token packages
  getDefaultPackages() {
    return [
      {
        id: 'starter',
        name: 'Starter Pack',
        tokens: 10,
        price: 99,
        bonusTokens: 2,
        description: 'Perfect for trying out our services',
        popular: false,
        features: ['10 Chat Sessions', '2 Bonus Tokens', 'Basic Support']
      },
      {
        id: 'popular',
        name: 'Popular Pack',
        tokens: 25,
        price: 199,
        bonusTokens: 5,
        description: 'Most popular choice for regular users',
        popular: true,
        features: ['25 Chat Sessions', '5 Bonus Tokens', 'Priority Support', 'Kundali Access']
      },
      {
        id: 'premium',
        name: 'Premium Pack',
        tokens: 50,
        price: 349,
        bonusTokens: 15,
        description: 'Best value for power users',
        popular: false,
        features: ['50 Chat Sessions', '15 Bonus Tokens', 'Premium Support', 'All Features', 'Chat History Export']
      },
      {
        id: 'enterprise',
        name: 'Enterprise Pack',
        tokens: 100,
        price: 599,
        bonusTokens: 35,
        description: 'For businesses and heavy users',
        popular: false,
        features: ['100 Chat Sessions', '35 Bonus Tokens', '24/7 Support', 'API Access', 'Custom Features']
      }
    ];
  }

  // Process payment based on selected gateway
  async processPayment(packageData, gateway = 'mock', userDetails = {}) {
    try {
      const user = authService.getCurrentUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Load payment gateway script
      await this.loadPaymentScript(gateway);

      const paymentData = {
        packageId: packageData.id,
        amount: packageData.price,
        currency: APP_CONFIG.CURRENCY,
        tokens: packageData.tokens + (packageData.bonusTokens || 0),
        userId: user.id,
        userEmail: user.user_email || user.email,
        userName: user.userName || user.name,
        gateway: gateway,
        ...userDetails
      };

      switch (gateway) {
        case 'razorpay':
          return await this.processRazorpayPayment(paymentData);
        case 'payu':
          return await this.processPayUPayment(paymentData);
        case 'stripe':
          return await this.processStripePayment(paymentData);
        case 'paypal':
          return await this.processPayPalPayment(paymentData);
        case 'mock':
        default:
          return await this.processMockPayment(paymentData);
      }
    } catch (error) {
      console.error('Payment processing error:', error);
      throw error;
    }
  }

  // Razorpay payment processing
  async processRazorpayPayment(paymentData) {
    return new Promise((resolve, reject) => {
      const options = {
        key: PAYMENT_CONFIG.RAZORPAY_KEY_ID,
        amount: paymentData.amount * 100, // Convert to paisa
        currency: paymentData.currency,
        name: APP_CONFIG.APP_NAME,
        description: `${paymentData.tokens} Tokens Purchase`,
        order_id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        handler: async (response) => {
          try {
            // Verify payment on backend
            const result = await this.verifyPayment({
              ...paymentData,
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
              gateway: 'razorpay'
            });
            resolve(result);
          } catch (error) {
            reject(error);
          }
        },
        prefill: {
          name: paymentData.userName,
          email: paymentData.userEmail,
        },
        theme: {
          color: '#6366f1'
        },
        modal: {
          ondismiss: () => {
            reject(new Error('Payment cancelled by user'));
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    });
  }

  // PayU payment processing
  async processPayUPayment(paymentData) {
    // PayU requires form submission to their gateway
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = PAYMENT_CONFIG.ENVIRONMENT === 'production' 
      ? 'https://secure.payu.in/_payment'
      : 'https://sandboxsecure.payu.in/_payment';

    const params = {
      key: PAYMENT_CONFIG.PAYU_MERCHANT_KEY,
      txnid: `txn_${Date.now()}`,
      amount: paymentData.amount,
      productinfo: `${paymentData.tokens} Tokens`,
      firstname: paymentData.userName,
      email: paymentData.userEmail,
      surl: `${window.location.origin}/payment-success`,
      furl: `${window.location.origin}/payment-failure`,
      service_provider: 'payu_paisa',
      hash: await this.generatePayUHash(paymentData)
    };

    // Add hidden fields to form
    Object.keys(params).forEach(key => {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = key;
      input.value = params[key];
      form.appendChild(input);
    });

    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);

    return { success: true, redirect: true };
  }

  // Stripe payment processing
  async processStripePayment(paymentData) {
    const stripe = window.Stripe(PAYMENT_CONFIG.STRIPE_PUBLISHABLE_KEY);
    
    // Create payment intent on backend
    const response = await fetch(`${API_BASE_URL}/api/payments/create-stripe-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authService.getToken()}`
      },
      body: JSON.stringify(paymentData)
    });

    // Check for 401 unauthorized
    if (response.status === 401) {
      authService.handleTokenExpiration();
      throw new Error('Session expired. Please login again.');
    }

    const { clientSecret } = await response.json();

    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: {
          // This would be handled by Stripe Elements in a real implementation
        },
        billing_details: {
          name: paymentData.userName,
          email: paymentData.userEmail,
        },
      }
    });

    if (result.error) {
      throw new Error(result.error.message);
    }

    return await this.verifyPayment({
      ...paymentData,
      paymentId: result.paymentIntent.id,
      gateway: 'stripe'
    });
  }

  // PayPal payment processing
  async processPayPalPayment(paymentData) {
    return new Promise((resolve, reject) => {
      window.paypal.Buttons({
        createOrder: (data, actions) => {
          return actions.order.create({
            purchase_units: [{
              amount: {
                value: paymentData.amount,
                currency_code: paymentData.currency === 'INR' ? 'USD' : paymentData.currency
              },
              description: `${paymentData.tokens} Tokens Purchase`
            }]
          });
        },
        onApprove: async (data, actions) => {
          try {
            const order = await actions.order.capture();
            const result = await this.verifyPayment({
              ...paymentData,
              paymentId: order.id,
              gateway: 'paypal'
            });
            resolve(result);
          } catch (error) {
            reject(error);
          }
        },
        onError: (err) => {
          reject(new Error('PayPal payment error: ' + err));
        },
        onCancel: () => {
          reject(new Error('Payment cancelled by user'));
        }
      }).render('#paypal-button-container');
    });
  }

  // Mock payment processing (for testing)
  async processMockPayment(paymentData) {
    // Simulate payment processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Simulate payment success
    const mockResponse = {
      success: true,
      paymentId: `mock_${Date.now()}`,
      orderId: `order_${Date.now()}`,
      amount: paymentData.amount,
      currency: paymentData.currency,
      tokens: paymentData.tokens,
      gateway: 'mock',
      timestamp: new Date().toISOString()
    };

    // Add tokens to user account
    authService.addTokens(paymentData.tokens);

    return mockResponse;
  }

  // Verify payment on backend and add tokens
  async verifyPayment(paymentData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/payments/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getToken()}`
        },
        body: JSON.stringify(paymentData)
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const result = await response.json();

      if (result.success) {
        // Add tokens to user account
        authService.addTokens(paymentData.tokens);
        return result;
      } else {
        throw new Error(result.message || 'Payment verification failed');
      }
    } catch (error) {
      // Fallback: add tokens locally for mock payments
      if (paymentData.gateway === 'mock') {
        authService.addTokens(paymentData.tokens);
        return {
          success: true,
          message: 'Mock payment processed successfully',
          tokens_added: paymentData.tokens
        };
      }
      throw error;
    }
  }

  // Generate PayU hash (would typically be done on backend for security)
  async generatePayUHash(paymentData) {
    // This is a simplified hash generation
    // In production, this should be done on the backend
    const hashString = `${PAYMENT_CONFIG.PAYU_MERCHANT_KEY}|${paymentData.txnid}|${paymentData.amount}|${paymentData.productinfo}|${paymentData.firstname}|${paymentData.email}|||||||||||${PAYMENT_CONFIG.PAYU_SALT}`;
    
    // For demo purposes, return a mock hash
    return 'mock_hash_' + btoa(hashString).substr(0, 32);
  }

  // Get payment history
  async getPaymentHistory() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/payments/history`, {
        headers: {
          'Authorization': `Bearer ${authService.getToken()}`
        }
      });

      // Check for 401 unauthorized
      if (response.status === 401) {
        authService.handleTokenExpiration();
        throw new Error('Session expired. Please login again.');
      }

      const data = await response.json();
      return data.history || [];
    } catch (error) {
      console.warn('Failed to fetch payment history:', error);
      return [];
    }
  }

  // Check if user has sufficient tokens
  hasTokens(required = 1) {
    const tokens = authService.getUserTokens();
    return tokens.balance >= required;
  }

  // Get user token balance
  getTokenBalance() {
    return authService.getUserTokens();
  }
}

export const paymentService = new PaymentService();
