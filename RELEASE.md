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
- [ ] Check the [AGPL license](LICENSE), upstream notices and permission to redistribute all bundled components and data. Run `work/check_export.py` and provide the matching source with the release. Assess browser downloads separately from remote interaction.
- [ ] For a demo, identify the code that actually runs. The sole copyright holder can use their own code without relying on their own license. Third-party terms still apply. Under [AGPLv3 §13](LICENSE#L540-L551), if you modify a covered program under the AGPL and the modified version supports remote interaction, prominently offer remote users free network access to its Corresponding Source. Apply this test to any demo incorporating Swiss Ephemeris under its AGPL option. The current standalone app ships [precomputed results](docs/references.md#what-travels-with-a-release) and does not run the Swiss Ephemeris library.
- [ ] Review GitHub Actions results, description, topics and the intended visibility. For a hosted deployment, publish only the reviewed standalone page, test storage in a fresh browser and verify source access. Never deploy the development directory.

## Access and monitoring

- [ ] In repository settings, inspect **GitHub Apps**, collaborators, deploy keys and webhooks. For each app check installation scope and read/write grants. Record the review privately. Review the effect on other repositories before changing any account-wide grant.
- [ ] Check secret scanning, push protection, private reporting, Dependabot alerts and automated security fixes. After merging, check **Insights → Dependency graph** for both `work/package-lock.json` and `work/requirements.txt`. Confirm the pinned `pysweph` version appears. Reproduce the [benchmark](docs/references.md#longitude-benchmark) before accepting a generator update.
- [ ] Record the last completed historical scan when available. If the service does not expose it, scan a fresh full clone including branches and tags, the extracted ZIP, and available workflow logs and artifacts with redaction enabled. Review commit metadata separately. Record coverage and exceptions privately. An empty alerts list is insufficient evidence of a completed scan.

## Recover a broken release

The maintainer pauses distribution and records the affected SHA, symptoms and last tested revision. For a credential or data exposure, follow the privacy procedure above first. Do not republish a sensitive revision. For a functional regression, preserve user storage and reproduce the failure with fictional profiles in a disposable browser context.

1. Clone into an empty directory. Check out the last tested full SHA with `git switch --detach <sha>`. Check the revision against the release record, including any known limitations. Use a revision that supports the affected storage format.
2. Install the locked dependencies with `npm ci --prefix work --ignore-scripts`. Run the following checks in that disposable clone. Set up Chrome as described in [Contributing](CONTRIBUTING.md).

   ```sh
   python -X utf8 work/check_export.py
   python -X utf8 work/build_visual.py
   git diff --exit-code -- outputs/planetary-positions.html
   python -X utf8 work/check_export.py
   npm test --prefix work
   npm run test:browser --prefix work
   python -c "import hashlib,pathlib; print(hashlib.sha256(pathlib.Path('outputs/planetary-positions.html').read_bytes()).hexdigest())"
   ```

3. Compare the digest with the independently recorded good build. For a damaged download only, replace the damaged file from the verified revision. For a source regression, branch from current main and fix or selectively revert the offending change. Rebuild and add a regression test. Preserve newer privacy and storage safeguards.
4. Submit a pull request. Require the usual passing `verify` check. After merge, download a fresh public archive and compare the extracted HTML with the rebuilt merge revision. Run the offline tests again. Record the SHA, digest, CI URL and outcome before resuming distribution. Keep branch protections in force.

### Rehearsal

In a disposable clone only, record the clean digest and append a harmless HTML comment to the exported file. Confirm the first export check fails on the altered bytes. Run the remaining commands above. The rebuilt digest must equal the original and the working tree must be clean. Stop if any other step fails. This drill exercises artifact recovery without publishing or touching real profiles.
