# NAVOX cloud mode

Runs on GitHub Actions every 30 minutes (only on the default branch) and pushes to your phone with the free ntfy app, even when your phone is off.

1. Phone: install **ntfy** from Play Store, tap **+**, subscribe to your topic (NAVOX app → Settings → Cloud mode → Generate random topic).
2. GitHub (works in the mobile browser): repo **Settings → Secrets and variables → Actions → New repository secret**
   - `NTFY_TOPIC` = the same topic
   - `GROQ_API_KEY` = your free key from console.groq.com
3. Edit `tasks.json` to change times (IST) or add tasks. Default: 07:00 morning brief (Guntur weather + date + motivation) and 08:00 gold price.

Test now: Actions → NAVOX cloud mode → Run workflow → force = `all`.
Without secrets the workflow does nothing and exits successfully. Last-run state is kept in the Actions cache (no commits).
