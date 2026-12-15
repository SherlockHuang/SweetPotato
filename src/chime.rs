use rodio::{buffer::SamplesBuffer, OutputStreamBuilder, Sink};
use std::f32::consts::TAU;

const RATE: u32 = 44_100;

#[derive(Clone, Copy, Debug)]
pub enum Cue {
    Start,
    Complete,
}

fn melody(cue: Cue) -> Vec<f32> {
    let (duration, decay, notes): (f32, f32, &[(f32, f32, f32)]) = match cue {
        Cue::Start => (0.9, 8.0, &[(0.0, 440.0, 0.15), (0.16, 659.25, 0.13)]),
        Cue::Complete => (
            2.0,
            5.0,
            &[
                (0.0, 587.33, 0.17),
                (0.15, 739.99, 0.15),
                (0.30, 880.00, 0.14),
                (0.53, 987.77, 0.12),
                (0.72, 587.33, 0.13),
                (0.72, 1174.66, 0.10),
            ],
        ),
    };
    let mut samples = vec![0.0; (RATE as f32 * duration) as usize];
    for &(offset, hz, level) in notes {
        let start = (offset * RATE as f32) as usize;
        for (i, sample) in samples[start..].iter_mut().enumerate() {
            let t = i as f32 / RATE as f32;
            let phase = TAU * hz * t;
            let attack = 1.0 - (-180.0 * t).exp();
            let tone = phase.sin() + 0.19 * (phase * 2.01).sin() * (-6.0 * t).exp();
            *sample += level * attack * (-decay * t).exp() * tone;
        }
    }
    samples
}

pub fn play(cue: Cue) {
    tauri::async_runtime::spawn_blocking(move || {
        if let Err(error) = play_blocking(cue) {
            eprintln!("Could not play {cue:?} chime: {error}");
        }
    });
}

fn play_blocking(cue: Cue) -> Result<(), Box<dyn std::error::Error>> {
    let mut stream = OutputStreamBuilder::open_default_stream()?;
    stream.log_on_drop(false);
    let sink = Sink::connect_new(stream.mixer());
    sink.append(SamplesBuffer::new(1, RATE, melody(cue)));
    sink.sleep_until_end();
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn chime_is_audible_without_clipping_and_fades_out() {
        for (cue, ms) in [(Cue::Start, 900), (Cue::Complete, 2000)] {
            let audio = melody(cue);
            assert_eq!(audio.len(), RATE as usize * ms / 1000);
            assert!(audio.iter().all(|v| v.abs() < 1.0));
            assert!(audio.iter().any(|v| v.abs() > 0.1));
            assert_eq!(audio[0], 0.0);
            assert!(audio.iter().rev().take(512).all(|v| v.abs() < 0.001));
        }
    }
}
