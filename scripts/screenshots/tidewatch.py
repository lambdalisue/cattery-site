#!/usr/bin/env python3
"""A made-up program for the screenshots: prints a tide table under a picture
of it, drawn with the kitty graphics protocol."""
import base64
from pathlib import Path

COLUMNS, ROWS = 84, 12

data = base64.standard_b64encode((Path(__file__).parent / "tide.png").read_bytes()).decode()
chunks = [data[at : at + 4096] for at in range(0, len(data), 4096)]
print("\x1b[1mPort Merrow\x1b[0m  Friday 25 December\n")
for i, chunk in enumerate(chunks):
    control = f"a=T,f=100,c={COLUMNS},r={ROWS}," if i == 0 else ""
    more = int(i < len(chunks) - 1)
    print(f"\x1b_G{control}m={more};{chunk}\x1b\\", end="")
print("\n")
for at, kind, height in [("03:48", "low", "0.9 m"), ("10:02", "high", "4.6 m"), ("16:21", "low", "1.1 m"), ("22:37", "high", "4.2 m")]:
    colour = 36 if kind == "high" else 34
    print(f"  {at}  \x1b[{colour}m{kind:<5}\x1b[0m {height}")
print("\n  \x1b[2mSource:\x1b[0m \x1b]8;;https://tides.example.com\x1b\\\x1b[4mtides.example.com\x1b[0m\x1b]8;;\x1b\\\n")
