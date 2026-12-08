export const MARKETS = [
  { countryCode: "NG", countryName: "Nigeria", currency: "NGN", currencyName: "Nigerian naira", defaultMethods: ["bank_transfer"] },
  { countryCode: "GH", countryName: "Ghana", currency: "GHS", currencyName: "Ghanaian cedi", defaultMethods: ["bank_transfer", "mobile_money"] },
  { countryCode: "KE", countryName: "Kenya", currency: "KES", currencyName: "Kenyan shilling", defaultMethods: ["mobile_money", "bank_transfer"] },
  { countryCode: "ZA", countryName: "South Africa", currency: "ZAR", currencyName: "South African rand", defaultMethods: ["bank_transfer"] }
] as const;

export type CountryCode = (typeof MARKETS)[number]["countryCode"];
export type FiatCurrency = (typeof MARKETS)[number]["currency"];

export interface DeliveryMethod {
  name: string;
  description?: string;
}

export interface MarketView {
  countryCode: CountryCode;
  countryName: string;
  currency: FiatCurrency;
  currencyName: string;
  configured: boolean;
  availableMethods: DeliveryMethod[];
  mode: "live" | "unconfigured";
  reason?: string;
}
