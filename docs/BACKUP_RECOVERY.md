# Backup and recovery policy

- Never back up plaintext pairing secrets, private keys, or raw location history into Git.
- Keep environment files local and excluded from version control.
- Back up only documented non-sensitive configuration.
- Encrypt any operational backup and restrict access to named maintainers.
- Test restore procedures before a pilot.
- Define deletion of backups when participant data is removed.
- Record recovery point and recovery time objectives only after measuring them.

The current prototype has no production account database or managed backup service.