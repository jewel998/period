# Import, export and shortcuts

🟡 built, formats from other apps not yet tried on real files.

## Export

- **Download my data** gives one JSON file with the profile, the cycle profile, every logged day and every mood. It is
  the only file that restores everything.
- **Download as a spreadsheet** gives a CSV with the columns `date,flow,start,mood`, one row for each date. Every cell is a
  fixed word or a number, so nothing she typed can be read as a formula by a spreadsheet.

## Import

Settings, Your data, Import. She chooses a file, is shown what was found and how much of it is new, and only then are the
days saved. A date that already has a log is never changed, so an import cannot overwrite what she wrote herself.
New days are stamped with the time of the import, so they take part in sync like any other change. Only trackers see it.

| File                       | How it is read                                                                                                                                 |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| This app's JSON            | Exact. Days and moods come back, including period starts she marked.                                                                           |
| CSV                        | A `date` or `day` column, then optionally `flow` and `mood` (1 to 5). Or `start` and `end` columns for whole periods. Comma, semicolon or tab. |
| Clue (`measurements.json`) | ❓ Matched by shape. Entries whose type names a period (or spotting) and that carry a date, with the flow from `value.option`.                 |
| Flo (the JSON it sends)    | ❓ Matched by shape. Anything under a key or type that names a period, with a date or a start and end date.                                    |

**Why "matched by shape".** Neither Clue nor Flo publishes the layout of its export. Clue's help says the file is JSON
inside a password-protected zip, and a third party says the file inside is `measurements.json`. Flo's help says the file is
JSON and gives no layout. The reader therefore walks the file, takes entries about a period, and leaves everything else.
It has only been tried on files written from those descriptions. **Try it on a real export and send a copy with names and
dates changed**, and the reader can be made exact.

Limits: 5 MB, 20,000 days. Dates in the future or before 1990 are left out and counted. The zip from Clue has to be opened
first, because the browser cannot open a password-protected zip.

Clue does not mark where a period starts. That does not matter here: the app finds starts from runs of flow.

## Home Screen shortcuts

The web manifest lists two shortcuts, which Android and desktop browsers show when the installed app is pressed and held:

- **How do I feel today** opens `/period/?sheet=mood`, a small sheet to pick today's mood.
- **Log a day** opens `/period/?sheet=log`, the log sheet.

Safari on an iPhone does not show manifest shortcuts. The same addresses can be used from the Shortcuts app ("Open URL")
or a bookmark. The shortcut names are in English, because a manifest has one language.
