## ADDED Requirements

### Requirement: Keep diagram annotations readable and inside their frame
The lesson SHALL show readable annotations for vibration, echo and tone at narrow and desktop widths without changing the existing given-data models.

#### Scenario: Read each mode at four widths
- **WHEN** a learner uses the lesson at 320, 375, 768 or 1280 CSS pixels with device pixel ratio two
- **THEN** text in each active graphic has at least ten CSS pixels of visible glyph height, remains inside the frame and does not overlap neighboring annotations

### Requirement: Keep every parameter label and value within the panel
The lesson SHALL lay out labels, range inputs and displayed values within their panel and provide visible keyboard focus and input targets at least forty-four CSS pixels high.

#### Scenario: Adjust the right and left range limits
- **WHEN** a learner adjusts the distance, temperature, frequency or amplitude at a narrow width
- **THEN** the label, complete input and current value remain inside the panel without horizontal clipping and page scrolling can reach the controls

### Requirement: Make the drum action and diagram meaning available through semantic controls
The lesson SHALL provide a keyboard drum button, a mode-specific diagram name and text feedback for the selected medium while preserving pointer activation and the absence of sound propagation in vacuum.

#### Scenario: Strike and change the medium with a keyboard
- **WHEN** a learner activates the drum button and changes the medium to vacuum
- **THEN** the visible feedback distinguishes the vibrating drum from propagation, the image has an accessible name and the action does not save quiz completion

### Requirement: Preserve evaluation, parameters and static delivery
The lesson SHALL retain its given echo and waveform models, five-question correction and timestamp completion, parameter values through mode and size changes, direct file opening and publication subpaths.

#### Scenario: Resize after selecting parameters
- **WHEN** a learner changes echo and tone parameters, switches modes and resizes the page
- **THEN** the selected parameter values and feedback remain consistent while existing quiz behavior and historical records remain unchanged
