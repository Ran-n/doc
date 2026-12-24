#!/usr/bin/env python3
"""
Authors: Ran# <ran.hash@proton.me>
Created: 2026/12/24 09:39:42.671406
Revised: 2026/12/24 09:39:42.671406
"""


# Publishes docs/ of the pushed main to GitLab Pages (https://ran-n.gitlab.io/doc/), from this PC.
# GitHub publishes docs/ by itself on every push; run this after pushing main to GitLab: python scripts/publish_gitlab_pages.py
#
# GitLab only takes a site from a pipeline, and its own runners stop when the account's free minutes end. So this
# lends it a runner on this PC for one job: it creates a runner that only this project's job with TAG may use, starts
# it, pushes a throwaway branch holding docs/ and the pipeline, waits for the page to be published, and deletes the
# runner and the branch. main keeps no .gitlab-ci.yml, so a push there starts nothing.
# Needs glab (signed in as a maintainer) and gitlab-runner: winget install GitLab.Runner

import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PROJECT = "projects/Ran-n%2Fdoc"
REMOTE = "gitlab"
BRANCH = "ci/gitlab-pages"
TAG = "doc-pages-from-pc"
MINUTES = 10
PIPELINE = f"""pages:
  tags: [{TAG}]
  script:
    - Copy-Item -Recurse docs public
  artifacts:
    paths: [public]
    expire_in: 1 day
"""


def run(*command: str, stdin: str | None = None) -> str:
    sent = None if stdin is None else stdin.encode()  # bytes: as text, Windows would end the lines in CR LF
    r = subprocess.run(command, check=False, cwd=REPO, input=sent, capture_output=True)
    if r.returncode:
        raise RuntimeError(f"{' '.join(command[:3])}: {r.stderr.decode(errors='replace').strip()}")
    return r.stdout.decode().strip()


def api(path: str, *options: str) -> dict | list:
    return json.loads(run("glab", "api", path, *options) or "{}")


def branch_commit() -> str:
    """A commit without history: docs/ of main and the pipeline."""
    docs = run("git", "rev-parse", f"{REMOTE}/main:docs")
    pipeline = run("git", "hash-object", "-w", "--stdin", stdin=PIPELINE)
    endings = run("git", "rev-parse", f"{REMOTE}/main:.gitattributes")  # or Windows would publish CR LF
    files = f"100644 blob {endings}\t.gitattributes\n100644 blob {pipeline}\t.gitlab-ci.yml\n"
    tree = run("git", "mktree", stdin=f"{files}040000 tree {docs}\tdocs\n")
    of = run("git", "rev-parse", "--short", f"{REMOTE}/main")
    return run("git", "commit-tree", tree, "-m", "[C] publish docs/ to GitLab Pages", "-m", f"chore: docs/ of {of}")


def start_runner(token: str, folder: str) -> subprocess.Popen:
    """One job at most; it stops by itself when none comes."""
    options = ["--executor", "shell", "--shell", "powershell", "--builds-dir", folder, "--max-builds", "1"]
    options += ["--wait-timeout", str(MINUTES * 60)]
    env = os.environ | {"CI_SERVER_URL": "https://gitlab.com", "CI_SERVER_TOKEN": token}
    program = shutil.which("gitlab-runner") or shutil.which("gitlab-runner-windows-amd64")
    if not program:
        raise RuntimeError("gitlab-runner is not on PATH: winget install GitLab.Runner")
    return subprocess.Popen([program, "run-single", *options], cwd=folder, env=env)


def wait_for(commit: str) -> None:
    """Until the pipeline ends, its last step (pages:deploy, which GitLab runs itself) included."""
    start = time.monotonic()
    while (waited := time.monotonic() - start) < MINUTES * 60:
        found = api(f"{PROJECT}/pipelines?sha={commit}")
        if not found and waited > 60:
            raise RuntimeError("GitLab started no pipeline for the branch")
        if found and found[0]["status"] in ("success", "failed", "canceled", "skipped"):
            jobs = api(f"{PROJECT}/pipelines/{found[0]['id']}/jobs")
            print(", ".join(f"{job['name']}: {job['status']}" for job in jobs), found[0]["web_url"])
            if found[0]["status"] != "success":
                raise RuntimeError("GitLab did not publish the page")
            return
        time.sleep(5)
    raise RuntimeError(f"nothing was published in {MINUTES} minutes")


def publish(folder: str) -> None:
    run("git", "fetch", "--quiet", REMOTE, "main")
    commit = branch_commit()
    project = api(PROJECT)["id"]
    fields = [
        "runner_type=project_type",
        f"project_id={project}",
        f"tag_list={TAG}",
        "run_untagged=false",
        "locked=true",
        "description=doc pages from the PC",
    ]
    runner = api("user/runners", "-X", "POST", *(x for field in fields for x in ("-f", field)))
    process = None
    try:
        process = start_runner(runner["token"], folder)
        time.sleep(5)  # GitLab must have heard from it before the job exists
        run("git", "push", "--quiet", "--force", REMOTE, f"{commit}:refs/heads/{BRANCH}")
        wait_for(commit)
    finally:
        if process and process.poll() is None:
            process.terminate()
            process.wait()
        run("glab", "api", f"runners/{runner['id']}", "-X", "DELETE")
        if run("git", "ls-remote", REMOTE, f"refs/heads/{BRANCH}"):
            run("git", "push", "--quiet", REMOTE, f":refs/heads/{BRANCH}")


def main() -> int:
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
        try:
            publish(folder)
        except RuntimeError as e:
            print(f"publish_gitlab_pages: {e}", file=sys.stderr)
            return 1
    print("published: https://ran-n.gitlab.io/doc/")
    return 0


if __name__ == "__main__":
    sys.exit(main())
