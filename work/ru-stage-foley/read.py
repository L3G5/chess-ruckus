"""Index the three local books without reproducing their text in the work log."""
from pathlib import Path
import re
here=Path(__file__).resolve().parents[2]
phrases={
    "rhythm": r"\b(?:rhythm|timing|paus\w*|silenc\w*|beat|pace|pacing)\b",
    "foley": r"\b(?:sound|voice|noises?|audio|music|radio)\b",
    "response": r"\b(?:react\w*|listen\w*|respond\w*|gesture\w*|contrast\w*)\b",
    "structure": r"\b(?:repeat\w*|repetition|pattern\w*|surpris\w*|payoff|heighten\w*)\b",
}
for book in sorted((here/'books_comedy').glob('*.md')):
    lines=book.read_text().rstrip('\n').split('\n')
    print(book.stem,len(lines))
    for subject,pat in phrases.items():
        refs=[j for j,line in enumerate(lines,1) if re.search(pat,line,re.I)]
        print(subject,*refs)
