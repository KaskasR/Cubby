"""Print the title of the incident note (its first line, without the leading '#')."""
from pathlib import Path

NOTE = Path(__file__).parent / "data" / "starter" / "incident_note.md"

first_line = NOTE.read_text().splitlines()[0]
print(first_line.lstrip("#").strip())
