export type Entitlement = {
  isActive: boolean;
  willRenew: boolean;
  expirationDate: string | null;
};
export type CustomerInfo = {
  entitlements: { active: Record<string, Entitlement> };
};
export type StorePackage = {
  identifier: string;
  packageType: string;
  product: { priceString: string; price: number; currencyCode: string };
};

/** Small on purpose so the adapter tests without the native module. */
export interface PurchasesApi {
  configure(options: { apiKey: string }): void;
  getCustomerInfo(): Promise<CustomerInfo>;
  getOfferings(): Promise<{
    current: {
      availablePackages: StorePackage[];
      /** Set in the RevenueCat dashboard; `founding: true` while the founding price is on sale. */
      metadata?: Record<string, unknown>;
    } | null;
    /** Every offering by its identifier: the tip jar is its own (`tips`). */
    all?: Record<string, { availablePackages: StorePackage[] }>;
  }>;
  purchasePackage(pkg: StorePackage): Promise<{ customerInfo: CustomerInfo }>;
  restorePurchases(): Promise<CustomerInfo>;
  /** Sends the store's receipt again, without restoring's sign-in prompt. Waits, unlike `syncPurchases`. */
  syncPurchasesForResult(): Promise<{ customerInfo: CustomerInfo }>;
  logIn(appUserID: string): Promise<{ customerInfo: CustomerInfo }>;
  logOut(): Promise<CustomerInfo>;
  isAnonymous(): Promise<boolean>;
  addCustomerInfoUpdateListener(listener: (info: CustomerInfo) => void): void;
  removeCustomerInfoUpdateListener(
    listener: (info: CustomerInfo) => void,
  ): boolean;
}
