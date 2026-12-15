#!/usr/bin/env python3
# /// script
# requires-python = ">=3.11"
# ///
"""Snapshot the git working tree as a tree id, and diff the working tree against a snapshot.

A snapshot captures tracked and untracked (non-ignored) files exactly as they are on disk.
It is built in a throwaway index, so HEAD, the real index, the stash and the working tree
are never modified and no commit is created.

    worktree_snapshot.py snapshot --repo <path>
    worktree_snapshot.py diff --repo <path> --base <tree-id> --out <file>
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.dont_write_bytecode = True

WHOLE_REPO_PATHSPEC = ":/"


class SnapshotError(RuntimeError):
    """Raised when git cannot produce or read a snapshot."""


def run_git(repo: Path, args: list[str], env: dict[str, str] | None = None) -> bytes:
    try:
        result = subprocess.run(
            ["git", "-C", str(repo), *args], capture_output=True, env=env, check=False
        )
    except FileNotFoundError as error:
        raise SnapshotError("git is not available") from error
    if result.returncode != 0:
        message = result.stderr.decode("utf-8", errors="replace").strip()
        raise SnapshotError(f"git {' '.join(args)} failed: {message}")
    return result.stdout


def has_head(repo: Path) -> bool:
    try:
        run_git(repo, ["rev-parse", "--verify", "--quiet", "HEAD"])
    except SnapshotError:
        return False
    return True


def seed_throwaway_index(repo: Path, index_path: Path, env: dict[str, str]) -> None:
    real_index = Path(run_git(repo, ["rev-parse", "--path-format=absolute", "--git-path", "index"]).decode().strip())
    if real_index.is_file():
        shutil.copyfile(real_index, index_path)
        return
    if has_head(repo):
        run_git(repo, ["read-tree", "HEAD"], env)


def snapshot_tree(repo: Path) -> str:
    """Return the id of a tree object holding the whole working tree as it is now."""
    with tempfile.TemporaryDirectory() as scratch:
        index_path = Path(scratch) / "index"
        env = {**os.environ, "GIT_INDEX_FILE": str(index_path)}
        seed_throwaway_index(repo, index_path, env)
        run_git(repo, ["add", "--all", "--", WHOLE_REPO_PATHSPEC], env)
        return run_git(repo, ["write-tree"], env).decode().strip()


def require_tree(repo: Path, tree_id: str) -> None:
    object_type = run_git(repo, ["cat-file", "-t", tree_id]).decode().strip()
    if object_type not in ("tree", "commit"):
        raise SnapshotError(f"{tree_id} is a {object_type}, expected a tree or commit")


def write_diff(repo: Path, base: str, out_path: Path) -> None:
    require_tree(repo, base)
    current = snapshot_tree(repo)
    diff = run_git(repo, ["diff", "--binary", "--no-color", "--no-ext-diff", base, current])
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(diff)


def parse_args(argv: list[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    subcommands = parser.add_subparsers(dest="command", required=True)
    snapshot = subcommands.add_parser("snapshot", help="print the tree id of the current working tree")
    snapshot.add_argument("--repo", required=True, type=Path)
    diff = subcommands.add_parser("diff", help="write a unified diff from a snapshot to the current working tree")
    diff.add_argument("--repo", required=True, type=Path)
    diff.add_argument("--base", required=True, help="tree id printed by the snapshot command")
    diff.add_argument("--out", required=True, type=Path)
    return parser.parse_args(argv)


def main(argv: list[str]) -> int:
    args = parse_args(argv)
    try:
        if args.command == "snapshot":
            print(snapshot_tree(args.repo))
            return 0
        write_diff(args.repo, args.base, args.out)
        print(args.out.resolve())
        return 0
    except SnapshotError as error:
        print(f"worktree_snapshot: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
