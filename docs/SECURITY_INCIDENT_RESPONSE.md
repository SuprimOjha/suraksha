# Security incident response

## Scope
For suspected account, device, contact-data, or location-data exposure during development and any future pilot.

## First actions
1. Stop affected data collection and disable the impacted integration.
2. Preserve minimal technical evidence; do not copy private location traces into issue trackers.
3. Revoke exposed device credentials and rotate affected secrets.
4. Notify the project maintainer and supervising mentor.
5. If pilot participants may be affected, follow the consent form's contact and notification plan.

## Recovery
Patch the root cause, test revocation and recovery, review logs for accidental secret retention, and document the incident timeline without unnecessary personal data.

Do not promise confidentiality or regulatory compliance until reviewed by qualified counsel.