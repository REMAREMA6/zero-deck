# Context of use: ZeroDeck

ISO 9241-210:2010, 6.2. "Not known" means nobody has said; it is not guessed.

## Users and other stakeholders
| Group | Goals | Limits |
|---|---|---|
| People checking their own files and links (issue #9) | Know whether a file or link is a known threat; contain a bad file | Who they are is not known |
| Owner | Switch link checking on, give Pro, run the product | One person |

## What the users are like
Knowledge, skill, accessibility needs and habits: not known.

## Tasks
| Task | Who | Depends on |
|---|---|---|
| Sign up, verify, sign in, recover, delete | User | Email sending (not configured yet) |
| Scan a file | User | Published malware signatures |
| Quarantine, restore, delete | User | Device storage |
| Check a link | Pro user | Owner switch, consent, Cloudflare |

How often and how long: not known.

## Risks
| Task | Possible harm | What happens then |
|---|---|---|
| Reading a result | Believing a file or link is safe | User opens something harmful |
| Quarantine | Believing the original file was removed | The bad file is still on the device |
| Delete | Losing a quarantined copy | Cannot be undone |

## Surroundings
Web browser on phone or computer, and an Android app. Physical and social surroundings: not known.

## How we know
Owner: the outcomes in issue #9. The app: its screens and code. Users: none asked.
