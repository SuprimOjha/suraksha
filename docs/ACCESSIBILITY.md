# Accessibility guidelines

SURAKSHA should remain usable under stress, on small screens, and with different access needs.

## Interaction
- Use semantic buttons and form labels.
- Keep every action reachable by keyboard.
- Provide a visible focus indicator.
- Do not rely on color alone for connected, failed, or warning states.
- Make touch targets comfortably large (aim for at least 44 × 44 CSS pixels).
- Avoid time pressure in setup and contact-management flows.

## Content
- Use short, plain-language labels.
- Explain technical terms such as GPS fix, serial port, and delivery receipt.
- Distinguish "device connected" from "alert delivered".
- Provide English and Nepali language support as the project matures.
- Avoid alarming animations, flashing effects, or sound-only feedback.

## Visual design
- Keep the interface light-mode only.
- Maintain WCAG AA contrast for normal text where practical.
- Respect reduced-motion preferences.
- Do not use red as the only indication of an emergency state.

## Testing
- Keyboard-only navigation.
- 200% browser zoom.
- Screen-reader label review.
- High-contrast and reduced-motion settings.
- Narrow mobile viewport.
- Test with users who have varied vision, hearing, dexterity, and language needs.

Accessibility is a product requirement, not a final styling pass.
