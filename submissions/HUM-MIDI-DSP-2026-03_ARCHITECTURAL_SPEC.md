# 🎛️ Architectural & Commercial SOW Specification: `HUM-MIDI-DSP-2026-03` (Vocode-MIDI / HumSynth)

- **Opportunity / Product ID:** `HUM-MIDI-DSP-2026-03`
- **Lane:** `COMMERCIAL_PRODUCT_SOW` (`Fit Score: 0.7850` — Highest-Fit Pipeline Lead)
- **Target Commercial Valuation:** `\$15,000.00 – \$25,000.00` (Fixed-Milestone B2B SOW / Commercial SDK & Plugin License)
- **Core Implementation Anchor:** [`claw-mcp-server/src/audio/`](../claw-mcp-server/src/audio/) + CLI Binary [`claw-mcp-server/src/bin/humsynth_demo.rs`](../claw-mcp-server/src/bin/humsynth_demo.rs)
- **Specification Status:** `ARCHITECTURAL_SPEC_COMPLETE_READY_FOR_SOW_CONVERSION` (`T-119`, `2026-11-29`)

---

## 1. Executive Summary & Product Wedge

**HumSynth (`Vocode-MIDI`)** is a deterministic, zero-allocation Rust real-time vocal-to-MIDI and melodic-contour-to-AI-prompt DSP engine. Musicians, producers, and generative-audio platforms need sub-`12 ms` monophonic vocal/hum pitch tracking that emits expressive **14-bit MIDI Pitch Bend + CC 11 Expression** alongside structured **natural-language melodic contour prompts**—without cloud round-trips, GC pauses, or neural-inference jitter on the audio callback thread.

---

## 2. Real-Time Audio & DSP Architecture (Deterministic Real-Time Core / Zero-Alloc Hot Path)

```text
[CPAL Audio Input Callback (48 kHz f32, 128–256 frames)]
        │  (Lock-free / Zero heap allocation on audio thread)
        ▼
[1. AudioRingBuffer (`src/audio/ingest.rs`)]
   • Pre-allocated circular f32 ring buffer (2048-sample sliding window, 256-sample hop = 5.33 ms)
   • Deterministic RMS noise-floor gate (default -26 dBFS / 0.05 RMS) suppressing room bleed
        │
        ▼
[2. YinPitchDetector (`src/audio/pitch.rs`)]
   • Difference function d(τ) + Cumulative Mean Normalized Difference d'(τ) over [60 Hz .. 1,200 Hz]
   • Absolute clarity threshold (τ_thresh = 0.15 -> clarity >= 0.85) + parabolic 3-point interpolation
   • Sub-cent frequency accuracy (< 0.8 Hz error @ A4 = 440.0 Hz, verified in unit suite)
        │
        ▼
[3. MidiMapper & Contour Engine (`src/audio/midi_mapper.rs`)]
   ├── Real-Time MIDI Stream (ALSA / CoreMIDI / WinMM / CLAP-VST3 Event Port):
   │     • NoteOn / NoteOff with RMS-scaled velocity (1..=127) & legato transition ordering
   │     • Continuous 14-bit PitchBend (0..=16383, center 8192, configurable ±2..±12 semitone range)
   │     • Continuous CC 11 Expression (0..=127) mapped from vocal RMS envelope
   └── Generative AI Bridge (`summarize_contour_prompt`):
         • Translates phrase pitch range (e.g. A3–E5), melodic trajectory (ascending / descending / arched),
           and dynamic articulation (soft/intimate vs expressive/forte) into a deterministic text prompt
```

---

## 3. Latency & Performance Invariants

| Stage | Window / Hop | Worst-Case CPU (Single Core) | Latency Budget | Heap Allocations |
| :--- | :--- | :--- | :--- | :--- |
| **CPAL Capture + Ring Write** | `256` frames @ `48 kHz` | `< 0.05 ms` | `5.33 ms` | `0` |
| **YIN CMNDF + Parabolic Refine** | `2048` samples (`60–1200 Hz`) | `< 0.35 ms` | `0.35 ms` | `0` (pre-sized buffers) |
| **MIDI Voice + 14-Bit Bend Dispatch** | Per hop (`187.5 Hz` update rate) | `< 0.02 ms` | `0.02 ms` | `0` on steady-state |
| **End-to-End Mouth-to-MIDI** | — | **`< 0.45 ms` DSP** | **`< 10.0 ms` Total** | **Real-Time Safe** |

---

## 4. Commercial SOW Milestone Schedule (`\$18,500` Baseline Target)

| Milestone | Deliverable | Verification Gate | Fee (USD) |
| :--- | :--- | :--- | :--- |
| **M1 — Core Rust DSP & CLI Reference (`DONE`)** | `AudioRingBuffer`, `YinPitchDetector`, `MidiMapper`, `summarize_contour_prompt`, & `humsynth_demo` CLI | `cargo test --lib audio` + `humsynth_demo --self-test` (`exit 0`) | `\$5,500.00` |
| **M2 — Cross-Platform CPAL + Virtual MIDI Port** | Live `cpal` mic input + `midir` virtual MIDI port (`macOS CoreMIDI`, `Linux ALSA`, `Windows WinMM`) + pitch-hysteresis anti-flutter filter | `< 10 ms` p99 mouth-to-MIDI latency across 60-min soak test (`0` xruns) | `\$6,500.00` |
| **M3 — `nih-plug` CLAP / VST3 Plugin & C-ABI SDK** | Embeddable `extern "C"` FFI library (`libhumsynth`) + minimal GPU-free `nih-plug` VST3/CLAP DAW wrapper & JSON/OSC contour webhook | DAW host validation (Reaper / Ableton / Bitwig) + C header integration test | `\$6,500.00` |
| **Total Baseline SOW** | **Full Commercial Delivery + MIT/Commercial Dual-License Option** | **All 3 Deterministic Gates Green** | **`\$18,500.00`** |
