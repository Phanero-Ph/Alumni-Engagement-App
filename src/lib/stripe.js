import { loadStripe } from '@stripe/stripe-js';
import { fetchData, STORAGE_KEYS } from '@/lib/storage';

const STRIPE_PRICE_ID_PLACEHOLDERS = ["your_stripe_price_id_here", "prod_SHdaE664Ns0b0V"];
const STRIPE_MEMBERSHIP_PRICE_ID_PLACEHOLDERS = ["your_stripe_membership_price_id_here"];

let stripePromise = null;

const initializeStripe = (publishableKey) => {
  if (publishableKey && publishableKey !== "your_stripe_publishable_key_here_from_platform_settings" && publishableKey.startsWith("pk_")) {
    if (!stripePromise || stripePromise.key !== publishableKey) {
      stripePromise = loadStripe(publishableKey);
      stripePromise.key = publishableKey; 
    }
  } else {
    stripePromise = null; 
    console.warn("Stripe Publishable Key is not set, is a placeholder, or is invalid in Platform Settings. Stripe Checkout functionality will be disabled.");
  }
  return stripePromise;
};

export const createCheckoutSession = async (priceId, quantity = 1, clientReferenceData, successQueryParam = 'clearance=success', cancelQueryParam = 'clearance=cancelled') => {
  const platformSettings = fetchData(STORAGE_KEYS.PLATFORM_SETTINGS);
  const stripePublishableKey = platformSettings?.paymentSettings?.stripePublishableKey;
  
  const currentStripePromise = initializeStripe(stripePublishableKey);

  if (!currentStripePromise) {
    throw new Error('Stripe is not initialized. Please ensure Stripe Publishable Key is correctly set in Platform Settings.');
  }
  
  const configuredGraduatingFeePriceId = platformSettings?.paymentSettings?.stripeGraduatingFeePriceId;
  const configuredMembershipFeePriceId = platformSettings?.paymentSettings?.stripeMembershipPriceId;

  const isGraduatingFee = configuredGraduatingFeePriceId === priceId;
  const isMembershipFee = configuredMembershipFeePriceId === priceId;

  if (isGraduatingFee) {
    if (!configuredGraduatingFeePriceId || STRIPE_PRICE_ID_PLACEHOLDERS.includes(configuredGraduatingFeePriceId)) {
      throw new Error('Stripe Graduating Fee Price ID is not set or is a placeholder. Please set it in Platform Settings.');
    }
  } else if (isMembershipFee) {
    if (!configuredMembershipFeePriceId || STRIPE_MEMBERSHIP_PRICE_ID_PLACEHOLDERS.includes(configuredMembershipFeePriceId)) {
       throw new Error('Stripe Membership Fee Price ID is not set or is a placeholder. Please set it in Platform Settings.');
    }
  } else if (!priceId) {
    throw new Error('A valid Stripe Price ID must be provided for Stripe Checkout.');
  }


  try {
    const stripe = await currentStripePromise;
    if (!stripe) throw new Error('Stripe failed to initialize after promise resolution.');

    const successUrlBase = clientReferenceData?.isMembershipPayment ? `${window.location.origin}${window.location.pathname}` : `${window.location.origin}/register`;
    const cancelUrlBase = clientReferenceData?.isMembershipPayment ? `${window.location.origin}${window.location.pathname}` : `${window.location.origin}/register`;
    
    const successDataParam = clientReferenceData?.isMembershipPayment ? `user_id=${clientReferenceData.id}&payment_type=membership` : `data=${encodeURIComponent(JSON.stringify(clientReferenceData))}&payment_type=graduating_fee`;
    const cancelDataParam = clientReferenceData?.isMembershipPayment ? `user_id=${clientReferenceData.id}&payment_type=membership` : `data=${encodeURIComponent(JSON.stringify(clientReferenceData))}&payment_type=graduating_fee`;

    const checkoutOptions = {
      lineItems: [{ price: priceId, quantity }],
      mode: isMembershipFee ? 'subscription' : 'payment',
      successUrl: `${successUrlBase}?payment_status=${successQueryParam}&${successDataParam}`,
      cancelUrl: `${cancelUrlBase}?payment_status=${cancelQueryParam}&${cancelDataParam}`,
    };

    if (clientReferenceData && clientReferenceData.email) {
        checkoutOptions.customerEmail = clientReferenceData.email;
    }
    
    if (clientReferenceData && clientReferenceData.id) {
        checkoutOptions.clientReferenceId = clientReferenceData.id;
    }

    const { error } = await stripe.redirectToCheckout(checkoutOptions);

    if (error) {
      console.error('Stripe redirectToCheckout error:', error);
      throw error;
    }
  } catch (error) {
    console.error('Error in createCheckoutSession:', error);
    throw error;
  }
};