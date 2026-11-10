# Dependency review policy

Before adding a dependency:
1. Confirm the package is actively maintained and comes from its expected publisher.
2. Review license, transitive dependencies, install scripts, and known advisories.
3. Prefer a small dependency footprint and pinned lockfile.
4. Update through a focused pull request with build and test evidence.
5. Avoid copying unreviewed scripts from issue comments or random repositories.
6. Document why a dependency is needed and how it is updated.

A clean dependency scan does not prove application security. Review runtime permissions and secrets handling too.