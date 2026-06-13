---
name: enquiry-pipeline
description: Implements the Ruheqalam enquiry flow with vault-encrypted PII, Telegram, and Resend. Use when working on contact, enquiry, or art-detail drawer submissions.
---

# Enquiry Pipeline

## Flow

1. `submitEnquiry` in `src/actions/enquiry.ts` (Zod validation)
2. `sqlWrite` → `SELECT ruheqalam.create_enquiry(...)` (encrypts name/email via Vault key)
3. Parallel: Telegram + Resend (`replyTo` = customer email)

## Routes

- General: `/[locale]/contact`, `/[locale]/enquiry`
- Contextual: `EnquiryDrawer` on art detail (`artPieceId` = bigint string)

## Rules

- Never insert plaintext PII into `ruheqalam.enquiries` from app code.
- `art_piece_id` is `bigint`, not UUID.
