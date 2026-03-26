CleanOSS is a platform that can be connected to open source repos by a maintainer to help manage a large influx of AI generated pull requests.

Before contributing to a repo that has CleanOSS set up, users must connect their GitHub account to CleanOSS. If they open a pull request, it'll be automatically closed until they connect.

CleanOSS will keep track of users' activity across repositories. Maintainers can configure their repositories in order to define rules. For example:
- users with 3+ pull requests that were flagged as AI across all repos are banned from contributing
- users with 10+ closed pull requests and 0 approved pull requests in the repo are banned from contributing

<!-- stripe-projects-cli managed:claude-md:start -->
look at AGENTS.md for your rules
<!-- stripe-projects-cli managed:claude-md:end -->
