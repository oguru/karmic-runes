#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# ///
"""Map exactly which lines of the current files a change touched, and check line references against that map.

    change_map.py map   --repo <path> --base <rev> [--head <rev>]
    change_map.py check --repo <path> --base <rev> [--head <rev>] <path:line[-line]>...

--base is the tree id or commit the change is measured from.

--head defaults to a fresh snapshot of the working tree (tracked and untracked files exactly as on disk, built by
the sibling bmad-build-auto/scripts/worktree_snapshot.py without touching HEAD, the index or the stash), so the
reported line numbers match the files the user has open. Pass --head <rev> to map a committed revision instead;
line numbers then refer to that revision, not to the working tree.

Every report is computed from the files as they are now. Re-run after any edit; never reuse an earlier report.
"""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
from dataclasses import dataclass, field
from pathlib import Path

sys.dont_write_bytecode = True

SNAPSHOT_SCRIPT = Path(__file__).resolve().parents[2] / "bmad-build-auto" / "scripts" / "worktree_snapshot.py"
HUNK_HEADER = re.compile(r"^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")
FILE_HEADER_PREFIX = "diff --git "
SAME_PATH_HEADER = re.compile(r"^diff --git a/(.+) b/\1$")
ANY_PATH_HEADER = re.compile(r"^diff --git a/.+ b/(.+)$")
REFERENCE = re.compile(r"^(?P<path>.+):(?P<start>\d+)(?:-(?P<end>\d+))?$")


class ChangeMapError(RuntimeError):
    """Raised when git or the snapshot script cannot produce what was asked for."""


@dataclass
class FileChange:
    path: str
    status: str = "modified"
    renamed_from: str | None = None
    binary: bool = False
    added: int = 0
    removed: int = 0
    changed: list[tuple[int, int]] = field(default_factory=list)
    deleted_after: list[int] = field(default_factory=list)

    def changed_lines(self) -> set[int]:
        return {line for start, end in self.changed for line in range(start, end + 1)}


def run(command: list[str]) -> bytes:
    try:
        result = subprocess.run(command, capture_output=True, check=False)
    except FileNotFoundError as error:
        raise ChangeMapError(f"{command[0]} is not available") from error
    if result.returncode != 0:
        message = result.stderr.decode("utf-8", errors="replace").strip()
        raise ChangeMapError(f"{' '.join(command)} failed: {message}")
    return result.stdout


def git(repo: Path, *args: str) -> bytes:
    return run(["git", "-c", "core.quotepath=off", "-C", str(repo), *args])


def resolve_tree(repo: Path, revision: str) -> str:
    return git(repo, "rev-parse", "--verify", f"{revision}^{{tree}}").decode().strip()


def resolve_head(repo: Path, head: str | None) -> str:
    if head:
        return resolve_tree(repo, head)
    if not SNAPSHOT_SCRIPT.is_file():
        raise ChangeMapError(f"{SNAPSHOT_SCRIPT} not found; pass --head <rev> instead")
    return run([sys.executable, str(SNAPSHOT_SCRIPT), "snapshot", "--repo", str(repo)]).decode().strip()


def parse_diff(text: str) -> list[FileChange]:
    changes: list[FileChange] = []
    current: FileChange | None = None
    in_hunk = False
    for raw_line in text.split("\n"):
        line = raw_line.rstrip("\r")
        if line.startswith(FILE_HEADER_PREFIX):
            header = SAME_PATH_HEADER.match(line) or ANY_PATH_HEADER.match(line)
            current = FileChange(path=header.group(1) if header else line[len(FILE_HEADER_PREFIX):])
            changes.append(current)
            in_hunk = False
            continue
        if current is None:
            continue
        hunk = HUNK_HEADER.match(line)
        if hunk:
            in_hunk = True
            removed = int(hunk.group(1)) if hunk.group(1) is not None else 1
            new_start = int(hunk.group(2))
            added = int(hunk.group(3)) if hunk.group(3) is not None else 1
            current.removed += removed
            current.added += added
            if added == 0:
                current.deleted_after.append(new_start)
            else:
                current.changed.append((new_start, new_start + added - 1))
            continue
        if in_hunk:
            continue
        if line.startswith("new file mode"):
            current.status = "added"
        elif line.startswith("deleted file mode"):
            current.status = "deleted"
        elif line.startswith("rename from "):
            current.status = "renamed"
            current.renamed_from = line[len("rename from "):]
        elif line.startswith("rename to "):
            current.path = line[len("rename to "):]
        elif line.startswith("Binary files"):
            current.binary = True
    return changes


def compress(lines: list[int]) -> str:
    ranges: list[str] = []
    start = previous = None
    for line in sorted(lines):
        if start is None:
            start = previous = line
        elif line == previous + 1:
            previous = line
        else:
            ranges.append(str(start) if start == previous else f"{start}-{previous}")
            start = previous = line
    if start is not None:
        ranges.append(str(start) if start == previous else f"{start}-{previous}")
    return ", ".join(ranges)


def describe_ranges(ranges: list[tuple[int, int]]) -> str:
    return ", ".join(str(start) if start == end else f"{start}-{end}" for start, end in ranges)


def render_map(changes: list[FileChange], base: str, head: str, snapshot: bool) -> str:
    lines = [f"base: {base}", f"head: {head}{' (working-tree snapshot)' if snapshot else ''}", f"{len(changes)} files changed", ""]
    for change in changes:
        label = change.status if not change.renamed_from else f"renamed from {change.renamed_from}"
        counts = "binary" if change.binary else f"+{change.added} -{change.removed}"
        lines.append(f"{change.path}  {label}  {counts}")
        if change.status == "deleted" or change.binary:
            continue
        if change.changed:
            lines.append(f"  changed lines: {describe_ranges(change.changed)}")
        elif change.status == "renamed":
            lines.append("  no content changes")
        if change.deleted_after and change.status != "added":
            lines.append(f"  lines removed after: {', '.join(str(line) for line in change.deleted_after)}")
    return "\n".join(lines)


def count_lines(repo: Path, head: str, path: str) -> int | None:
    try:
        content = git(repo, "show", f"{head}:{path}")
    except ChangeMapError:
        return None
    return content.count(b"\n") + (0 if not content or content.endswith(b"\n") else 1)


def check_reference(repo: Path, head: str, by_path: dict[str, FileChange], reference: str) -> tuple[str, str]:
    match = REFERENCE.match(reference.replace("\\", "/").removeprefix("./"))
    if not match:
        return "BAD REF", "expected path:line or path:start-end"
    path = match.group("path")
    start = int(match.group("start"))
    end = int(match.group("end") or start)
    if end < start or start < 1:
        return "BAD REF", "line range is empty or starts below 1"
    file_length = count_lines(repo, head, path)
    if file_length is None:
        return "MISSING", "file does not exist in the current version"
    if end > file_length:
        return "OUT OF RANGE", f"file has {file_length} lines"
    change = by_path.get(path)
    if change is None:
        return "UNCHANGED", "file is not part of this change"
    requested = set(range(start, end + 1))
    changed = requested & change.changed_lines()
    if changed == requested:
        return "OK", "every line is changed code"
    if not changed:
        return "UNCHANGED", "file changed elsewhere; these lines are untouched context"
    unchanged = compress(sorted(requested - changed))
    return "PARTIAL", f"changed {compress(sorted(changed))}; unchanged context {unchanged}"


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    subcommands = parser.add_subparsers(dest="command", required=True)
    for name, help_text in (("map", "list the changed line ranges of every changed file"), ("check", "classify path:line references as changed or unchanged")):
        sub = subcommands.add_parser(name, help=help_text)
        sub.add_argument("--repo", required=True, type=Path)
        sub.add_argument("--base", required=True, help="tree id or commit the change is measured from")
        sub.add_argument("--head", help="revision to map instead of the working tree")
        if name == "check":
            sub.add_argument("references", nargs="+", help="path:line or path:start-end, repo-relative")
    return parser.parse_args(argv)


def main(argv: list[str]) -> int:
    args = parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")
    try:
        head = resolve_head(args.repo, args.head)
        base = resolve_tree(args.repo, args.base)
        diff = git(args.repo, "diff", "-U0", "--no-color", "--no-ext-diff", "--no-textconv", "--find-renames", base, head)
    except ChangeMapError as error:
        print(f"change_map: {error}", file=sys.stderr)
        return 2
    changes = parse_diff(diff.decode("utf-8", errors="replace"))
    if args.command == "map":
        print(render_map(changes, base, head, snapshot=args.head is None))
        return 0
    by_path = {change.path: change for change in changes}
    needs_attention = 0
    for reference in args.references:
        verdict, detail = check_reference(args.repo, head, by_path, reference)
        needs_attention += verdict != "OK"
        print(f"{verdict:<12} {reference}  {detail}")
    print(f"\n{len(args.references) - needs_attention} of {len(args.references)} references are fully changed code; fix the rest or label them unchanged context.")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
