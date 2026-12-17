## Context

Cargo and artifact upload already use target/release.

## Goals / Non-Goals

Build the host executable. Installer packaging remains out of scope.

## Decisions

Resolve the repository from the script location and pass an explicit target directory to Cargo. Use the default Rust installation as a fallback when PATH lacks Cargo. Keep the batch window open for interactive use and allow CI to skip the pause.

## Risks / Trade-offs

A running Windows executable can block replacement. Report the build failure and leave the existing file alone.
