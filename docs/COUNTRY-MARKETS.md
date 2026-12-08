# Country market matrix

| Market | Currency | Initial app method categories | Live method source |
|---|---|---|---|
| Nigeria (NG) | NGN | Bank transfer | Anchor SEP-38 `/info` |
| Ghana (GH) | GHS | Bank transfer / mobile money | Anchor SEP-38 `/info` |
| Kenya (KE) | KES | Mobile money / bank transfer | Anchor SEP-38 `/info` |
| South Africa (ZA) | ZAR | Bank transfer | Anchor SEP-38 `/info` |

These are product categories, not promises that every provider offers the method. The live UI uses the exact `buy_delivery_methods[].name` values published by the selected anchor. Method names in the anchor's SEP-38 response must be passed unchanged to quote and withdrawal requests.

No local payout provider is preselected. Partner selection requires commercial, regulatory, liquidity, service-level, and API due diligence.
