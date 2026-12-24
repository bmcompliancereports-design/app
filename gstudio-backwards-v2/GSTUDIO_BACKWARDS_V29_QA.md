# G. Studio "Backwards" V2.9: a new reading in the client's own cloned voice

`GSTUDIO_BACKWARDS_34S_V29_WITH_AUDIO.mp4`: 1080 x 1920, 60/1, 2076 frames, 34.600 s, AAC stereo. The picture stream is identical to V2.7 (same MD5).

- Why: the client asked for fluent English and fluent Tagalog. Cleaning cannot change pronunciation, so the same script was read again.
- Voice: generated speech (ElevenLabs v4) with the client's existing voice clone. It is not the recording. Four readings were made, two with each clone in the account; the clone nearest to the recording was used.
- Likeness to the recording (Resemblyzer): 0.985. The two halves of the recording itself score 0.971.
- Words: a separate transcription of the finished voice track returned every word of the script, English and Tagalog.
- Timing (`tools/lines.py`): lines keep the speed of the reading; only silences changed. Lines start where they did in V2.7, except "I'm Bons" 0.2 s earlier, and "alam mo na" and "chances are" 0.3 to 0.4 s later. "tools." ends about 0.05 s after its caption starts to leave.
- Final sound: -16.8 LUFS, peak -1.0 dBFS, no clipped samples. No effects on the voice. Music as in V2.7.

Not done here: listening (accent and naturalness need a human ear), or watching in real time.
