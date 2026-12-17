#!/bin/sh
set -eu

CDPATH='' cd -P "$(dirname "$0")"
export PATH="$PATH:${CARGO_HOME:-$HOME/.cargo}/bin"

cargo build --locked --release --target-dir target
printf 'Release directory: %s/target/release\n' "$PWD"
