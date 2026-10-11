# KeyClack Audio Asset Manifest & Licensing

All sound assets bundled with KeyClack are original, synthetically modeled acoustic samples created specifically for KeyClack. They are released under the **MIT License** and **Creative Commons Zero (CC0 1.0 Universal - Public Domain)**.

## Bundled Profiles

1. **Blue Switch (`blue/`)**
   - Profile: Clicky (Cherry MX Blue / Kailh Box White inspired)
   - Acoustics: Crisp high-frequency metallic click-leaf snap (~3.3kHz) with tactile bottom-out clack (~650Hz).
   - Samples:
     - `default.wav`: Standard alphanumeric keystroke click
     - `space.wav`: Heavy 6.25u stabilized keycap clack with deep acoustic resonance
     - `enter.wav`: 2.25u return key clack
     - `backspace.wav`: Snappy 2u backspace clack
     - `tab.wav`: Crisp tab key snap

2. **Brown Switch (`brown/`)**
   - Profile: Tactile (Cherry MX Brown / Gateron Brown inspired)
   - Acoustics: Gentle tactile bump friction (~1.2kHz) with rounded bottom-out housing clack (~780Hz).
   - Samples: `default.wav`, `space.wav`, `enter.wav`, `backspace.wav`, `tab.wav`

3. **Red Switch (`red/`)**
   - Profile: Linear (Cherry MX Red / Gateron Yellow inspired)
   - Acoustics: Smooth travel without click leaf, direct clean housing bottom-out impact (~640Hz).
   - Samples: `default.wav`, `space.wav`, `enter.wav`, `backspace.wav`, `tab.wav`

4. **Creamy Thock (`thock/`)**
   - Profile: Deep / Thocky (Lubed POM/Nylon switches with thick PBT keycaps)
   - Acoustics: Low-pass filtered warm resonance (180Hz–340Hz fundamental), muted high-frequencies, rich bass body.
   - Samples: `default.wav`, `space.wav`, `enter.wav`, `backspace.wav`, `tab.wav`

5. **OneStroke (`onestroke/` & `oneStroke.mp3`)**
   - Profile: Custom Recorded Mechanical Stroke
   - Acoustics: Authentic recorded mechanical keyboard strike featuring a realistic tactile snap and hollow cavity clack.
   - Sample: `oneStroke.mp3` (also mapped as `onestroke/default.mp3`)

6. **Typing.com (`typingdotcom/`)**
   - Profile: Typing.com Official Typing Test Sound
   - Acoustics: Crisp, responsive digital mechanical keyboard click extracted directly from Typing.com's official key sprite. Includes dedicated samples for standard alphanumeric keys, spacebar, enter, backspace, and tab.
   - Samples: `default.wav`, `space.wav`, `enter.wav`, `backspace.wav`, `tab.wav`, `modifier.wav`

7. **Silent**
   - Profile: Silent (No sound emitted).

8. **Special Fallbacks (`special/`)**
   - Shared fallback samples for space, enter, backspace, tab, and default in case a profile omits specific samples.

## Adding or Replacing Sound Samples

To use your own recorded or custom mechanical keyboard switch audio:
1. Place 16-bit or 24-bit PCM `.wav` files into the corresponding folder inside `public/sounds/<profile>/` (or the installation `sounds` folder).
2. The recommended format is 44.1 kHz, 16-bit mono WAV, under 100ms in duration for minimal memory footprint and zero latency.
3. Filenames must match:
   - `default.wav`
   - `space.wav`
   - `enter.wav`
   - `backspace.wav`
   - `tab.wav`
