# Nepal and India deployment considerations

SURAKSHA is initially designed around users in Nepal and India. Regional availability must be verified before any pilot.

## Emergency information
- Do not hard-code a single emergency number as universally valid.
- Display region-specific public emergency information only after checking current official government sources.
- Make it clear that SURAKSHA is not connected to police or ambulance dispatch.
- Do not automatically call public services from an untested prototype.

## Cellular connectivity
- Confirm the exact modem variant, supported LTE/2G bands, SIM provisioning, and operator compatibility in the pilot area.
- Verify SMS and voice availability with the selected carrier; do not assume a module works with every network.
- Show "network unavailable" and "delivery unknown" as separate states.
- Never claim delivery based only on a successful modem command.

## Radio and LoRa
- Check current national frequency allocation, equipment certification, transmit power, duty-cycle, and import requirements before using LoRa.
- LoRa devices do not provide internet by themselves. A deployed gateway and backhaul are required for off-site delivery.

## Language and accessibility
- Plan for Nepali and English first.
- Use local-language user testing rather than machine translation alone.
- Make emergency instructions readable without requiring high-speed internet.

## Pilot checklist
- [ ] Written consent and guardian/school approvals where legally required.
- [ ] Local telecom compatibility confirmed.
- [ ] Radio compliance reviewed.
- [ ] Data retention and deletion policy published.
- [ ] A non-digital fallback plan exists.
- [ ] No participant is asked to rely on the prototype for protection.
