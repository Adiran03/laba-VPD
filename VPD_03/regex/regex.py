from argparse import ArgumentParser
from pathlib import Path
import re
import sys

FOLDER = Path(__file__).resolve().parent
SOURCE = FOLDER / "VPD_Lab3.txt"
TARGET = FOLDER / "VPD_Lab3_final.txt"
ASCII_NAME = "Adrian Chnvayan"
RANDOM_DIGITS = 100_000
POWERS = [str(2**n) for n in range(65)]


def main():
    parser = ArgumentParser(description="Count and remove powers of two in a digit stream.")
    parser.add_argument("--file", action="store_true", help=f"Read {SOURCE.name} instead of stdin.")
    args = parser.parse_args()
    from_stdin = not args.file and not sys.stdin.isatty()
    input_name = "stdin" if from_stdin else SOURCE.name

    try:
        raw = sys.stdin.buffer.read() if from_stdin else SOURCE.read_bytes()
        # Windows PowerShell may append a line ending when piping native output.
        digits = raw.removesuffix(b"\n").removesuffix(b"\r")
        text = digits.decode("ascii")
    except (OSError, UnicodeDecodeError) as error:
        parser.exit(1, f"Input error ({input_name}): {error}\n")

    marker = "".join(str(byte) for byte in ASCII_NAME.encode("ascii"))
    expected_size = RANDOM_DIGITS + 3 * len(marker)
    if len(text) != expected_size or not re.fullmatch(r"[0-9]+", text):
        parser.exit(1, f"Input error ({input_name}): expected {expected_size} ASCII digits, got {len(text)} bytes.\n"
                       r"Regenerate with: .\generator.exe | py regex.py" "\n")
    marker_positions = [match.start() for match in re.finditer(rf"(?={marker})", text)]
    expected_positions = [0, len(marker) + RANDOM_DIGITS // 2, len(text) - len(marker)]
    if marker_positions != expected_positions:
        parser.exit(1, f"Input error ({input_name}): expected marker offsets {expected_positions}, "
                       f"found {marker_positions}. Check that generator.c and regex.py use the same name.\n")

    print(f"Input bytes: {len(digits)}")
    print(f"Marker: {marker} ({len(marker)} digits)")
    print(f"Marker offsets: {marker_positions}")
    print(" n | 2**n                 | Count")
    total = 0
    for exponent, value in enumerate(POWERS):
        count = len(re.findall(re.escape(value), text))
        total += count
        print(f"{exponent:2} | {value:20} | {count}")

    result = text
    for value in reversed(POWERS):
        result = re.sub(re.escape(value), "", result)
    result_bytes = result.encode("ascii")
    if from_stdin:
        SOURCE.write_bytes(digits)
    TARGET.write_bytes(result_bytes)

    pattern = re.escape("1024")
    print(f"Independent count sum: {total}")
    print(f"Output bytes: {len(result_bytes)}")
    print("1024 normal / overlapping:",
          len(re.findall(pattern, text)), len(re.findall(rf"(?=({pattern}))", text)))
    print("11 in 111 normal / overlapping:",
          len(re.findall("11", "111")), len(re.findall(r"(?=(11))", "111")))


if __name__ == "__main__":
    main()
