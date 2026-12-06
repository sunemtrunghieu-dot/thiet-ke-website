# Security Specification & Payload-First TDD (`security_spec.md`)

## 1. Data Invariants
1. **Public Price Isolation**: Unauthenticated users can read `/products/{productId}` and `/company/main`, but `products` documents never contain `priceVnd`. All confidential prices live exclusively in `/product_prices/{productId}` and require verified staff/admin auth.
2. **PII & Internal Operational Isolation**: Suppliers (`/suppliers/{supplierId}`), procurement fruit price lists (`/procurement_fruits/{itemId}`), cost sheets (`/cost_sheets/{sheetId}`), internal sales quotes (`/sales_quotes/{quoteId}`), customer inquiries (`/inquiries/{inquiryId}`), and staff allowlists (`/authorized_users/{uid}`, `/authorized_emails/{emailKey}`) cannot be read or listed by unauthenticated or non-staff users.
3. **Immutable Audit Ownership**: `createdByUid` on `/suppliers`, `/procurement_fruits`, `/cost_sheets`, and `/sales_quotes`, `createdAt` on `/inquiries`, `/authorized_users`, and `/authorized_emails`, `uid`/`username`/`email` on `/authorized_users`, `emailKey`/`email` on `/authorized_emails`, and `productId` on `/product_prices` cannot be spoofed or altered after creation.
4. **Server Timestamp Integrity**: Every write enforces `updatedAt == request.time` (or `createdAt == request.time`).
5. **Email Verification & RBAC Protection**: Bootstrapped admin defaults to `sunemtrunghieu@gmail.com` (`email_verified == true`) and can be edited or replaced via `/system_config/primary_admin` (admin-only writes, optionally revoking the original fallback email). Invited Gmail users must have `email_verified == true` and a matching admin-created entry in `/authorized_emails/{emailKey}`. Admin-created username/password accounts must have an explicit record at `/authorized_users/{request.auth.uid}` created solely by an existing admin.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Price Read**: `GET /product_prices/prod-xoai-nguyen-ban` without auth -> `PERMISSION_DENIED`.
2. **Unauthenticated Supplier List**: `LIST /suppliers` without auth -> `PERMISSION_DENIED`.
3. **Unauthenticated Cost Sheet Write**: `CREATE /cost_sheets/cost-1` without auth -> `PERMISSION_DENIED`.
4. **Unverified Email Admin Spoof**: `READ /suppliers/sup-01` with `email: "sunemtrunghieu@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
5. **Non-Staff Authenticated Inquiry Scraping**: `LIST /inquiries` as a random verified Google user not in `authorized_users` -> `PERMISSION_DENIED`.
6. **Self-Privilege Escalation**: Random authenticated user attempts `CREATE /authorized_users/{ownUid}` with `role: "admin"` -> `PERMISSION_DENIED`.
7. **Shadow Ghost Field Injection**: Staff attempts `CREATE /products/prod-x` with an extra unapproved field `isVerifiedByGov: true` -> `PERMISSION_DENIED` (`hasOnly` rejection).
8. **Public Price Injection on Public Catalog**: Staff attempts `CREATE /products/prod-x` with `priceVnd: 100000` -> `PERMISSION_DENIED` (`hasOnly` rejection keeps public catalog price-free).
9. **Identity Spoofing on Cost Sheet**: Staff A attempts `CREATE /cost_sheets/cs-1` with `createdByUid: "someone-else-uid"` -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: Staff attempts `UPDATE /suppliers/sup-01` with `updatedAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
11. **Inquiry Status Tampering on Create**: Anonymous visitor submits `CREATE /inquiries/inq-1` with `status: "Đã phản hồi"` instead of `"Mới tiếp nhận"` -> `PERMISSION_DENIED`.
12. **Resource Poisoning / Oversized Document ID**: Attacker attempts `CREATE /products/${"a".repeat(200)}` or invalid characters `../admin` -> `PERMISSION_DENIED` (`isValidId` rejection).
