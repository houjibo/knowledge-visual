## Why

The high-school chemistry experiment page combines five interactive modes with two long supplemental labs below the main simulator. At 320px the unscrolled page begins with 972 visible non-whitespace characters and spans 3,789px. The supplemental labs are useful follow-up activities, while their full forms and explanations make the initial page feel like a long reading assignment.

## What Changes

- Put the inquiry-process and separation-balance activities behind separate native disclosure summaries that start closed.
- Keep short visible entry links and make each link open and focus its matching activity.
- Support direct fragment links to either activity by opening the matching disclosure on load and hash navigation.
- Preserve all five experiment modes, supplemental content, models, progress behavior and safety notices.

## Out of scope

Do not change chemistry facts, course crosswalk status, learning completion criteria, experiment models or safety guidance. Do not make the closed content unavailable to keyboard or pointer users.

## Validation

Add desktop/mobile tests before changing markup. Check initial disclosure state and 320px layout, keyboard summary toggling, visible shortcut links, direct fragment entry, and existing inquiry, separation, experiment-mode, file and release-path behavior.
