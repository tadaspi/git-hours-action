# Git Hours Calculator Action

Calculate billable hours from your git commit history. Perfect for freelancers who need to track time spent on projects.

## How It Works

Analyzes commit timestamps to estimate work sessions. Commits within 2 hours of each other are grouped into the same session.

## Usage

```yaml
- uses: tadaspi/git-hours-action@v1
  with:
    since: '7 days ago'
    hourly-rate: 100  # Optional: your hourly rate for earnings estimate
```

## Inputs

| Input | Description | Default |
|-------|-------------|--------|
| `since` | Start date (YYYY-MM-DD or relative) | `7 days ago` |
| `until` | End date (YYYY-MM-DD or relative) | `now` |
| `hourly-rate` | Your hourly rate in USD | - |
| `max-session-gap` | Hours between commits for same session | `2` |

## Outputs

| Output | Description |
|--------|-------------|
| `total-hours` | Calculated billable hours |
| `total-commits` | Number of commits analyzed |
| `sessions` | Number of work sessions |
| `estimated-earnings` | Earnings estimate (if rate provided) |

## Example: Weekly Time Report

```yaml
name: Weekly Hours Report
on:
  schedule:
    - cron: '0 9 * * 1'  # Every Monday at 9am
  workflow_dispatch:

jobs:
  report:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Need full history
      
      - uses: tadaspi/git-hours-action@v1
        id: hours
        with:
          since: '7 days ago'
          hourly-rate: 100
      
      - name: Print Report
        run: |
          echo "Hours this week: ${{ steps.hours.outputs.total-hours }}"
          echo "Estimated earnings: ${{ steps.hours.outputs.estimated-earnings }}"
```

## What Should You Charge?

Not sure what hourly rate to use? Most freelancers undercharge by 30-50%.

**[Calculate Your Ideal Rate →](https://hourly-rate-calculator.tp-business.workers.dev)**

Factors in taxes, expenses, non-billable time, and desired income.

## License

MIT
