# Login outage after session-cache restart

Sample data, made up for the Cubby hackathon demo.

- Date: 2026-12-10, 09:12 to 09:47 UTC
- Impact: about 30% of users were logged out and could not sign back in
- Cause: a routine restart of the session cache cleared all active sessions,
  and the login service kept retrying against the empty cache until it timed out
- Fix: restarted the login service and added a back-off to its cache retries
- Follow-up: warn users before planned cache restarts
