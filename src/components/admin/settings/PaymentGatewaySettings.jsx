import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard } from 'lucide-react';

const PaymentGatewaySettings = ({ paymentSettings, handlePaymentSettingChange }) => (
  <div className="space-y-6 p-6 border rounded-lg bg-background dark:bg-slate-800/50">
    <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4 flex items-center"><CreditCard className="mr-2 h-5 w-5 text-green-500" /> Payment Gateway Settings</h3>
    
    <div className="space-y-2">
      <Label htmlFor="paymentGatewayName" className="text-md font-medium">Payment Gateway Name</Label>
      <Input id="paymentGatewayName" type="text" value={paymentSettings.paymentGatewayName} onChange={(e) => handlePaymentSettingChange('paymentGatewayName', e.target.value)} placeholder="e.g., Stripe, PayPal"/>
      <p className="text-sm text-muted-foreground">Name of the payment provider you are using (e.g., Stripe, PayPal).</p>
    </div>

    {paymentSettings.paymentGatewayName?.toLowerCase() === 'stripe' && (
      <div className="space-y-2">
        <Label htmlFor="stripePublishableKey" className="text-md font-medium">Stripe Publishable Key</Label>
        <Input id="stripePublishableKey" type="text" value={paymentSettings.stripePublishableKey} onChange={(e) => handlePaymentSettingChange('stripePublishableKey', e.target.value)} placeholder="pk_live_..."/>
        <p className="text-sm text-muted-foreground">Your Stripe Publishable API Key. Required if using Stripe Checkout.</p>
      </div>
    )}

    <div className="border-t pt-6 mt-6 space-y-4">
      <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300">Membership Fee Payments</h4>
      <Label className="text-md font-medium">Payment Method</Label>
      <Select value={paymentSettings.membershipPaymentMethod} onValueChange={(value) => handlePaymentSettingChange('membershipPaymentMethod', value)}>
        <SelectTrigger><SelectValue placeholder="Select payment method" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="stripe_checkout">Stripe Checkout Page</SelectItem>
          <SelectItem value="payment_link">Generic Payment Link</SelectItem>
        </SelectContent>
      </Select>

      {paymentSettings.membershipPaymentMethod === 'stripe_checkout' && paymentSettings.paymentGatewayName?.toLowerCase() === 'stripe' && (
        <div className="space-y-2"><Label htmlFor="stripeMembershipPriceId">Stripe Membership Fee Price ID</Label><Input id="stripeMembershipPriceId" type="text" value={paymentSettings.stripeMembershipPriceId} onChange={(e) => handlePaymentSettingChange('stripeMembershipPriceId', e.target.value)} placeholder="price_..."/><p className="text-sm text-muted-foreground">Required for Stripe Checkout.</p></div>
      )}
      {paymentSettings.membershipPaymentMethod === 'payment_link' && (
        <div className="space-y-2"><Label htmlFor="membershipPaymentLinkUrl">Membership Payment Link URL</Label><Input id="membershipPaymentLinkUrl" type="url" value={paymentSettings.membershipPaymentLinkUrl} onChange={(e) => handlePaymentSettingChange('membershipPaymentLinkUrl', e.target.value)} placeholder="https://provider.com/pay/..."/></div>
      )}
    </div>

    <div className="border-t pt-6 mt-6 space-y-4">
      <h4 className="text-lg font-medium text-gray-700 dark:text-gray-300">Graduating Student Fee Payments</h4>
      <Label className="text-md font-medium">Payment Method</Label>
       <Select value={paymentSettings.graduatingFeePaymentMethod} onValueChange={(value) => handlePaymentSettingChange('graduatingFeePaymentMethod', value)}>
        <SelectTrigger><SelectValue placeholder="Select payment method" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="stripe_checkout">Stripe Checkout Page</SelectItem>
          <SelectItem value="payment_link">Generic Payment Link</SelectItem>
        </SelectContent>
      </Select>

      {paymentSettings.graduatingFeePaymentMethod === 'stripe_checkout' && paymentSettings.paymentGatewayName?.toLowerCase() === 'stripe' && (
        <div className="space-y-2"><Label htmlFor="stripeGraduatingFeePriceId">Stripe Graduating Student Fee Price ID</Label><Input id="stripeGraduatingFeePriceId" type="text" value={paymentSettings.stripeGraduatingFeePriceId} onChange={(e) => handlePaymentSettingChange('stripeGraduatingFeePriceId', e.target.value)} placeholder="price_..."/><p className="text-sm text-muted-foreground">Required for Stripe Checkout.</p></div>
      )}
      {paymentSettings.graduatingFeePaymentMethod === 'payment_link' && (
        <div className="space-y-2"><Label htmlFor="graduatingFeePaymentLinkUrl">Graduating Student Fee Payment Link URL</Label><Input id="graduatingFeePaymentLinkUrl" type="url" value={paymentSettings.graduatingFeePaymentLinkUrl} onChange={(e) => handlePaymentSettingChange('graduatingFeePaymentLinkUrl', e.target.value)} placeholder="https://provider.com/pay/..."/></div>
      )}
    </div>
    <p className="text-sm text-muted-foreground pt-2">
      If using Stripe Checkout, ensure client-only integration is enabled in your <a href="https://dashboard.stripe.com/settings/checkout" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Stripe Checkout settings</a>. For generic payment links, ensure your success/cancel URLs can handle parameters like `user_id`, `email`, and `payment_status`.
    </p>
  </div>
);

export default PaymentGatewaySettings;