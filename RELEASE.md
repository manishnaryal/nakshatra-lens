# Release checklist

Use this checklist before changing repository visibility, publishing a release or enabling hosting. The default branch ships a standalone browser file. Publishing a website is a separate decision.

## Privacy and credentials

- [ ] Start in a clean clone. Fetch all branches and tags from the intended remote. Confirm the repository, branch and commit with `git remote -v`, `git status -sb` and `git log -1`. Do not paste credentials or private URLs into reports.
- [ ] Run the checks below from the repository root using Python and [Gitleaks](https://github.com/gitleaks/gitleaks). The Python check reviews the Git index, working versions of tracked files and, with the flag, reachable history. It flags personal-looking paths and commit emails for review. CI runs the current-file check. No scanner guarantees complete coverage.

```sh
git fetch --all --tags
python -X utf8 work/audit_repository.py --history
gitleaks git --redact --log-opts="--all" .
gitleaks dir --redact .
git diff --cached --check
git diff --cached --stat
```

- [ ] Inspect screenshots, generated HTML, test fixtures, issue content and release archives. Check for local paths, names, email addresses, saved charts, API tokens, private keys and environment files. Use fictional dates and locations. Keep required third-party notices intact.
- [ ] If credentials were committed, revoke or rotate them first. Follow [GitHub’s sensitive data removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Coordinate any history rewrite with collaborators and check other refs, clones, forks, caches and artifacts.
- [ ] Check [GitHub email privacy settings](https://docs.github.com/en/account-and-profile/reference/email-addresses-reference) and the repository’s Git author settings before committing. A new email setting only affects new commits.
- [ ] After a rewrite, verify branch and tag history in a fresh clone. Separately check whether old commit IDs still resolve on GitHub. A clean branch scan does not cover cached commits, old workflow runs, artifacts or other clones. Keep visibility private while deciding whether additional cleanup or a separate public repository is needed.

## Build and verify

- [ ] Follow [Contributing](CONTRIBUTING.md) in a clean checkout. Test the committed browser copy, run the build and check that the export matches.
- [ ] Confirm that a missing manual offset blocks timed charts, an explicit zero works, a selected city resolves the birth-date offset and an unknown city clears stale information.
- [ ] Rerun the [longitude benchmark](docs/references.md#longitude-benchmark) when changing the position engine, reference data or date handling. Update the sample size, method and observed errors. Verify links and screenshot captions.
- [ ] Check the [AGPL license](LICENSE), upstream notices and permission to redistribute all bundled components and data. Confirm that `work/check_export.py` passes, so the app loads no remote scripts. Make the matching source available to recipients and network users.
- [ ] Review GitHub Actions results, description, topics and the intended visibility. For a hosted deployment, publish only the reviewed standalone page, test storage in a fresh browser and verify source access. Never deploy the development directory.
