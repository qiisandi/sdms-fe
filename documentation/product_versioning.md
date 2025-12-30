# Versioning System

[Semantic Versioning](http://semver.org/)

# General Rules

1. Format is **X.Y.Z** (Major.Minor.Patch)
2. Each part of the version number is updated incrementally.
3. Backwards-compatible bug fixes increment the patch version.
4. Backwards compatible feature/API additions/changes, deprecation of features/APIs increment the minor version.
5. Backwards incompatible API/feature changes increment the major version.

# Versioning during development

1. Major version number is maintained at 0.
2. Every update to `master` signifies a new version and will involve an increment in minor version number.
3. Example:
   - Initial release version - 0.1.0
   - Subsequent update to the given release containing bug-fixes – 0.2.0

# Versioning Process

## Development & Testing Phase

1. A file is maintained on `dev` and `master` with the branch's current version number - just the X.Y.Z value.
2. When the `dev` branch is deemed ready to merge to `master` (based on Jenkins build, automation test results and developers' discretion), the person-in-charge (PIC) creates a PR to `dev` with the version number updated in the version file.
3. Once this PR is merged to `dev`, Jenkins will update the version file, appending meta-data containing the Jenkins build version and the branch name. Example: 0.1.0-82dev
4. PIC creates a PR to merge `dev` to `master`.
5. After PR is merged from `dev` to `master`, Jenkins will update the version file with the `master` branch's name and Jenkins build version. Example: 0.1.0-85master.
6. PIC will create another PR to `master` with the tag containing the updated version number.
7. Once the PR is merged to `master`, PIC informs the development and QA team regarding the new version release that is ready to be tested.
8. QA will specify the version number of the release they are testing in Redmine (using the Version field) when creating bugs.
9. The same version numbers will be maintained when releasing to NCS during the project testing phase.
10. The very first version number for this product will start at 0.1.0.

## Production Phase

1. When we go live (in 2019), the final release sent to NCS & LTA will be tagged with the first major-version-number change as 1.0.0.
2. Every subsequent update to the live product will follow the general rules of semantic versioning strictly for version number increment.

## Additional Notes

In the future, a script will be written to automate creation of corresponding version number on Redmine to enable QA to choose from the version number list when logging bugs.
