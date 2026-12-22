# Cryemic.in â€” Complete Site Map & Page Tree

> [!NOTE]
> Mapped from the 59 captured pages, sub-routes, and internal tabs on `https://cryemic.in` using demo account `aarambh@gmail.com` (tenant `aarambh`).

## Visual Flow Tree

```mermaid
flowchart LR
    root["/ (Landing Page)"] --> pub["Public & Marketing"]
    root --> demo["/cafe-mocha (Live Demo Menu)"]
    root --> auth["Auth"]

    pub --> pricing["/pricing"]
    pub --> about["/about"]
    pub --> contact["/contact"]
    pub --> feat["/features"]
    feat --> f1["/features/web-push"]
    feat --> f2["/features/qr-ordering"]
    feat --> f3["/features/kds"]
    feat --> f4["/features/gst-billing"]
    feat --> f5["/features/upi-qr"]
    feat --> f6["/features/inventory"]

    pub --> for["Use Cases (/for/*)"]
    for --> for1["/for/cafes"]
    for --> for2["/for/restaurants"]
    for --> for3["/for/bakeries"]
    for --> for4["/for/cloud-kitchens"]

    pub --> tools["/tools"]
    tools --> calc["/tools/whatsapp-vs-push-calculator"]
    pub --> cmp["/compare/web-push-vs-whatsapp-marketing"]
    pub --> city["/cities/bengaluru"]
    pub --> blog["/blog"]
    pub --> gloss["/glossary"]
    pub --> legal["Legal"]
    legal --> priv["/privacy"]
    legal --> terms["/terms"]
    legal --> ref["/refund"]

    auth --> signup["/signup"]
    auth --> login["/login"]
    login --> forgot["Forgot? State (/login)"]
    login --> tenant["Tenant: /aarambh"]

    tenant --> cust["Customer-Facing"]
    cust --> c_menu["/aarambh (Menu Overview)"]
    cust --> c_tbl["/aarambh/table-1 (Table QR)"]
    cust --> c_take["/aarambh/takeaway (Takeaway)"]

    tenant --> dash["/aarambh/dashboard (Live Orders & KDS)"]
    dash --> d_pos["/dashboard/pos"]
    dash --> d_tbl["/dashboard/tables"]
    dash --> d_bill["/dashboard/billing"]
    d_bill --> d_bill_1["Tab: Unbilled"]
    d_bill --> d_bill_2["Tab: Bill History"]
    dash --> d_sub["/dashboard/subscription"]
    dash --> d_menu["/dashboard/menu"]
    d_menu --> d_menu_1["Tab: Dishes & Items"]
    d_menu --> d_menu_2["Tab: Categories"]
    d_menu --> d_menu_3["Tab: Modifier Groups"]
    d_menu --> d_menu_imp["/dashboard/menu/import"]
    dash --> d_qr["/dashboard/qr"]
    d_qr --> d_qr_pr["/dashboard/qr/print"]
    dash --> d_inv["/dashboard/inventory"]
    d_inv --> d_inv_1["Tab: Stock Items"]
    d_inv --> d_inv_2["Tab: Movement Log"]
    dash --> d_rep["/dashboard/reports"]
    dash --> d_mkt["/dashboard/marketing"]
    d_mkt --> d_mkt_1["Tab: Push Campaigns"]
    d_mkt --> d_mkt_2["Tab: Offers & Coupons"]
    d_mkt --> d_mkt_tent["/dashboard/marketing/tent"]
    dash --> d_crm["/dashboard/customers"]
    dash --> d_staff["/dashboard/staff"]
    dash --> d_set["/dashboard/settings"]
    d_set --> s1["Tab: Profile & Location"]
    d_set --> s2["Tab: GST & Taxes"]
    d_set --> s3["Tab: UPI Payments"]
    d_set --> s4["Tab: Receipts & Discounts"]
    d_set --> s5["Tab: Store Operations"]
    d_set --> s6["Tab: Round-Up Rewards"]
    d_set --> s7["Tab: Discovery & Takeaway"]
```

---

## Complete Directory Tree (with Screenshots)

```text
https://cryemic.in/                                    [Landing Page]
â”œâ”€â”€ Public & Marketing
â”‚   â”œâ”€â”€ /pricing                                       [Pricing â€” â‚¹499/mo]
â”‚   â”œâ”€â”€ /about                                         [About Cryemic]
â”‚   â”œâ”€â”€ /contact                                       [Contact Us]
â”‚   â”œâ”€â”€ /cafe-mocha                                    [Live Demo Menu]
â”‚   â”œâ”€â”€ /features                                      [Features Overview]
â”‚   â”‚   â”œâ”€â”€ /features/web-push                         [Web Push Marketing]
â”‚   â”‚   â”œâ”€â”€ /features/qr-ordering                      [Table QR Ordering]
â”‚   â”‚   â”œâ”€â”€ /features/kds                              [Kitchen Display System]
â”‚   â”‚   â”œâ”€â”€ /features/gst-billing                      [Statutory GST Billing]
â”‚   â”‚   â”œâ”€â”€ /features/upi-qr                           [Dynamic NPCI UPI QR]
â”‚   â”‚   â””â”€â”€ /features/inventory                        [Recipe Inventory & Wastage]
â”‚   â”œâ”€â”€ /for/* (Segments)
â”‚   â”‚   â”œâ”€â”€ /for/cafes                                 [Specialty CafÃ©s]
â”‚   â”‚   â”œâ”€â”€ /for/restaurants                           [Casual Dining & Bistros]
â”‚   â”‚   â”œâ”€â”€ /for/bakeries                              [Bakeries]
â”‚   â”‚   â””â”€â”€ /for/cloud-kitchens                        [Cloud Kitchens & Takeaway]
â”‚   â”œâ”€â”€ /tools                                         [Free Tools]
â”‚   â”‚   â””â”€â”€ /tools/whatsapp-vs-push-calculator         [Cost Calculator]
â”‚   â”œâ”€â”€ /compare/web-push-vs-whatsapp-marketing        [2026 Comparison]
â”‚   â”œâ”€â”€ /cities/bengaluru                              [Bengaluru City Page]
â”‚   â”œâ”€â”€ /blog                                          [Blog Index]
â”‚   â”œâ”€â”€ /glossary                                      [POS & GST Glossary]
â”‚   â””â”€â”€ Legal
â”‚       â”œâ”€â”€ /privacy                                   [Privacy Policy]
â”‚       â”œâ”€â”€ /terms                                     [Terms of Service]
â”‚       â””â”€â”€ /refund                                    [Cancellation & Refund]
â”‚
â”œâ”€â”€ Auth & Onboarding
â”‚   â”œâ”€â”€ /signup                                        [Register Your Restaurant]
â”‚   â””â”€â”€ /login                                         [Staff Login]
â”‚       â””â”€â”€ (Forgot? state)                            [Password Reset View]
â”‚
â””â”€â”€ Authenticated Tenant (/aarambh)
    â”œâ”€â”€ Customer-Facing Pages
    â”‚   â”œâ”€â”€ /aarambh                                   [Customer Menu Overview]
    â”‚   â”œâ”€â”€ /aarambh/table-1                           [Table 1 QR Ordering]
    â”‚   â””â”€â”€ /aarambh/takeaway                          [Takeaway & Pickup Menu]
    â”‚
    â””â”€â”€ Staff Dashboard (/aarambh/dashboard)
        â”œâ”€â”€ /aarambh/dashboard                         [Main Dashboard / Live Orders & KDS]
        â”œâ”€â”€ /aarambh/dashboard/pos                     [New Order (POS)]
        â”œâ”€â”€ /aarambh/dashboard/tables                  [Tables]
        â”œâ”€â”€ /aarambh/dashboard/billing                 [Billing]
        â”‚   â”œâ”€â”€ [Tab] Unbilled
        â”‚   â””â”€â”€ [Tab] Bill History
        â”œâ”€â”€ /aarambh/dashboard/subscription            [Subscription]
        â”œâ”€â”€ /aarambh/dashboard/menu                    [Menu Management]
        â”‚   â”œâ”€â”€ [Tab] Dishes & Items
        â”‚   â”œâ”€â”€ [Tab] Categories
        â”‚   â”œâ”€â”€ [Tab] Modifier Groups
        â”‚   â””â”€â”€ /aarambh/dashboard/menu/import         [Menu Bulk Import]
        â”œâ”€â”€ /aarambh/dashboard/qr                      [Tables & QR Management]
        â”‚   â””â”€â”€ /aarambh/dashboard/qr/print            [Print A4 Sheet]
        â”œâ”€â”€ /aarambh/dashboard/inventory               [Inventory]
        â”‚   â”œâ”€â”€ [Tab] Stock Items
        â”‚   â””â”€â”€ [Tab] Movement Log
        â”œâ”€â”€ /aarambh/dashboard/reports                 [Reports & Analytics]
        â”œâ”€â”€ /aarambh/dashboard/marketing               [Marketing]
        â”‚   â”œâ”€â”€ [Tab] Push Campaigns
        â”‚   â”œâ”€â”€ [Tab] Offers & Coupons
        â”‚   â””â”€â”€ /aarambh/dashboard/marketing/tent      [Offers QR Table Tent]
        â”œâ”€â”€ /aarambh/dashboard/customers               [Customers CRM]
        â”œâ”€â”€ /aarambh/dashboard/staff                   [Staff & Team Management]
        â””â”€â”€ /aarambh/dashboard/settings                [Settings]
            â”œâ”€â”€ [Tab] Profile & Location
            â”œâ”€â”€ [Tab] GST & Taxes
            â”œâ”€â”€ [Tab] UPI Payments
            â”œâ”€â”€ [Tab] Receipts & Discounts
            â”œâ”€â”€ [Tab] Store Operations
            â”œâ”€â”€ [Tab] Round-Up Rewards
            â””â”€â”€ [Tab] Discovery & Takeaway
```

---

## Screenshot Index

### Pre-Login & Public Pages
| Page | URL | Screenshot |
| :--- | :--- | :--- |
| Landing Page | `https://cryemic.in/` | [step_2_shot_1.png](./screenshots/step_2_shot_1.png) |
| Staff Login | `https://cryemic.in/login` | [step_4_shot_1.png](./screenshots/step_4_shot_1.png) |
| Forgot Password (Login state) | `https://cryemic.in/login` | [step_6_shot_1.png](./screenshots/step_6_shot_1.png) |
| Register Your Restaurant | `https://cryemic.in/signup` | [step_6_shot_2.png](./screenshots/step_6_shot_2.png) |
| Live Demo Menu (Cafe Mocha) | `https://cryemic.in/cafe-mocha` | [step_6_shot_3.png](./screenshots/step_6_shot_3.png) |
| Pricing | `https://cryemic.in/pricing` | [step_6_shot_4.png](./screenshots/step_6_shot_4.png) |
| About | `https://cryemic.in/about` | [step_6_shot_5.png](./screenshots/step_6_shot_5.png) |
| Contact | `https://cryemic.in/contact` | [step_6_shot_6.png](./screenshots/step_6_shot_6.png) |
| Features Overview | `https://cryemic.in/features` | [step_6_shot_7.png](./screenshots/step_6_shot_7.png) |
| Feature: Web Push Marketing | `https://cryemic.in/features/web-push` | [step_6_shot_8.png](./screenshots/step_6_shot_8.png) |
| Feature: Table QR Ordering | `https://cryemic.in/features/qr-ordering` | [step_6_shot_9.png](./screenshots/step_6_shot_9.png) |
| Feature: KDS | `https://cryemic.in/features/kds` | [step_6_shot_10.png](./screenshots/step_6_shot_10.png) |
| Feature: GST Billing | `https://cryemic.in/features/gst-billing` | [step_6_shot_11.png](./screenshots/step_6_shot_11.png) |
| Feature: Dynamic UPI QR | `https://cryemic.in/features/upi-qr` | [step_6_shot_12.png](./screenshots/step_6_shot_12.png) |
| Feature: Inventory & Wastage | `https://cryemic.in/features/inventory` | [step_6_shot_13.png](./screenshots/step_6_shot_13.png) |
| WhatsApp vs Web Push Calculator | `https://cryemic.in/tools/whatsapp-vs-push-calculator` | [step_8_shot_1.png](./screenshots/step_8_shot_1.png) |
| Web Push vs WhatsApp Comparison | `https://cryemic.in/compare/web-push-vs-whatsapp-marketing` | [step_8_shot_2.png](./screenshots/step_8_shot_2.png) |
| Built for CafÃ©s | `https://cryemic.in/for/cafes` | [step_8_shot_3.png](./screenshots/step_8_shot_3.png) |
| Built for Restaurants | `https://cryemic.in/for/restaurants` | [step_8_shot_4.png](./screenshots/step_8_shot_4.png) |
| Built for Bakeries | `https://cryemic.in/for/bakeries` | [step_8_shot_5.png](./screenshots/step_8_shot_5.png) |
| Built for Cloud Kitchens | `https://cryemic.in/for/cloud-kitchens` | [step_8_shot_6.png](./screenshots/step_8_shot_6.png) |
| Bengaluru City Page | `https://cryemic.in/cities/bengaluru` | [step_8_shot_7.png](./screenshots/step_8_shot_7.png) |
| Blog | `https://cryemic.in/blog` | [step_8_shot_8.png](./screenshots/step_8_shot_8.png) |
| Free Tools | `https://cryemic.in/tools` | [step_8_shot_9.png](./screenshots/step_8_shot_9.png) |
| Glossary | `https://cryemic.in/glossary` | [step_8_shot_10.png](./screenshots/step_8_shot_10.png) |
| Privacy Policy | `https://cryemic.in/privacy` | [step_8_shot_11.png](./screenshots/step_8_shot_11.png) |
| Terms of Service | `https://cryemic.in/terms` | [step_8_shot_12.png](./screenshots/step_8_shot_12.png) |
| Cancellation & Refund | `https://cryemic.in/refund` | [step_8_shot_13.png](./screenshots/step_8_shot_13.png) |

### Authenticated Dashboard & Tenant Pages
| Page / Tab | URL | Screenshot |
| :--- | :--- | :--- |
| Main Dashboard (Onboarding) | `https://cryemic.in/aarambh/dashboard` | [step_12_shot_1.png](./screenshots/step_12_shot_1.png) |
| Main Dashboard (Kitchen & Live Orders) | `https://cryemic.in/aarambh/dashboard` | [step_20_shot_1.png](./screenshots/step_20_shot_1.png) |
| New Order (POS) | `https://cryemic.in/aarambh/dashboard/pos` | [step_14_shot_1.png](./screenshots/step_14_shot_1.png) |
| Tables | `https://cryemic.in/aarambh/dashboard/tables` | [step_14_shot_2.png](./screenshots/step_14_shot_2.png) |
| Billing (Unbilled) | `https://cryemic.in/aarambh/dashboard/billing` | [step_14_shot_3.png](./screenshots/step_14_shot_3.png) |
| Billing (Bill History) | `https://cryemic.in/aarambh/dashboard/billing` | [step_18_shot_4.png](./screenshots/step_18_shot_4.png) |
| Subscription | `https://cryemic.in/aarambh/dashboard/subscription` | [step_14_shot_4.png](./screenshots/step_14_shot_4.png) |
| Menu (Dishes & Items) | `https://cryemic.in/aarambh/dashboard/menu` | [step_14_shot_5.png](./screenshots/step_14_shot_5.png) |
| Menu (Categories) | `https://cryemic.in/aarambh/dashboard/menu` | [step_18_shot_1.png](./screenshots/step_18_shot_1.png) |
| Menu (Modifier Groups) | `https://cryemic.in/aarambh/dashboard/menu` | [step_18_shot_2.png](./screenshots/step_18_shot_2.png) |
| Menu Bulk Import | `https://cryemic.in/aarambh/dashboard/menu/import` | [step_16_shot_1.png](./screenshots/step_16_shot_1.png) |
| Tables & QR Management | `https://cryemic.in/aarambh/dashboard/qr` | [step_14_shot_6.png](./screenshots/step_14_shot_6.png) |
| Tables & QR Print A4 | `https://cryemic.in/aarambh/dashboard/qr/print` | [step_16_shot_2.png](./screenshots/step_16_shot_2.png) |
| Inventory (Stock Items) | `https://cryemic.in/aarambh/dashboard/inventory` | [step_14_shot_7.png](./screenshots/step_14_shot_7.png) |
| Inventory (Movement Log) | `https://cryemic.in/aarambh/dashboard/inventory` | [step_18_shot_3.png](./screenshots/step_18_shot_3.png) |
| Reports & Analytics | `https://cryemic.in/aarambh/dashboard/reports` | [step_14_shot_8.png](./screenshots/step_14_shot_8.png) |
| Marketing (Push Campaigns) | `https://cryemic.in/aarambh/dashboard/marketing` | [step_14_shot_9.png](./screenshots/step_14_shot_9.png) |
| Marketing (Offers & Coupons) | `https://cryemic.in/aarambh/dashboard/marketing` | [step_18_shot_5.png](./screenshots/step_18_shot_5.png) |
| Marketing (QR Table Tent) | `https://cryemic.in/aarambh/dashboard/marketing/tent` | [step_16_shot_3.png](./screenshots/step_16_shot_3.png) |
| Customers CRM | `https://cryemic.in/aarambh/dashboard/customers` | [step_14_shot_10.png](./screenshots/step_14_shot_10.png) |
| Staff & Team Management | `https://cryemic.in/aarambh/dashboard/staff` | [step_14_shot_11.png](./screenshots/step_14_shot_11.png) |
| Settings (Profile & Location) | `https://cryemic.in/aarambh/dashboard/settings` | [step_14_shot_12.png](./screenshots/step_14_shot_12.png) |
| Settings (GST & Taxes) | `https://cryemic.in/aarambh/dashboard/settings` | [step_18_shot_6.png](./screenshots/step_18_shot_6.png) |
| Settings (UPI Payments) | `https://cryemic.in/aarambh/dashboard/settings` | [step_18_shot_7.png](./screenshots/step_18_shot_7.png) |
| Settings (Receipts & Discounts) | `https://cryemic.in/aarambh/dashboard/settings` | [step_18_shot_8.png](./screenshots/step_18_shot_8.png) |
| Settings (Store Operations) | `https://cryemic.in/aarambh/dashboard/settings` | [step_18_shot_9.png](./screenshots/step_18_shot_9.png) |
| Settings (Round-Up Rewards) | `https://cryemic.in/aarambh/dashboard/settings` | [step_18_shot_10.png](./screenshots/step_18_shot_10.png) |
| Settings (Discovery & Takeaway) | `https://cryemic.in/aarambh/dashboard/settings` | [step_18_shot_11.png](./screenshots/step_18_shot_11.png) |
| Customer Menu Overview | `https://cryemic.in/aarambh` | [step_14_shot_13.png](./screenshots/step_14_shot_13.png) |
| Customer Table 1 QR Ordering | `https://cryemic.in/aarambh/table-1` | [step_16_shot_4.png](./screenshots/step_16_shot_4.png) |
| Customer Takeaway Menu | `https://cryemic.in/aarambh/takeaway` | [step_16_shot_5.png](./screenshots/step_16_shot_5.png) |

