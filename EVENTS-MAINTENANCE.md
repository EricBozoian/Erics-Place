# New England Fun Finder — maintenance

The public Events page reads events-data.json on each load. There is no server, API key, or personal account. The JSON file is the durable database; Git history provides recovery.

- Keep schemaVersion 1. Set updatedOn to the date the database was actually updated (YYYY-MM-DD).
- Each record has a permanent unique id, title, category, town, venue, address, approximate straight-line distanceMiles from Milford town center (0 = in Milford; null if unknown), description, sourceUrl (official HTTPS organizer), verifiedOn, status (active or archived), startDate, endDate, startTime, endTime, price, priceUnit, priceLabel, notes.
- Date and time fields use YYYY-MM-DD and 24-hour HH:mm Eastern time. Null startDate means an ongoing place. Null endDate means single day. Only explicit start/end times qualify for Happening now. Use endDate for a truly daily multi-day event; individual occurrences get separate stable IDs. Optional weeklyEndTimes (weekday numbers 0=Sunday) and dateEndTimes override closing hours.
- Price is per person unless priceUnit says otherwise. Use null for unknown; only confirmed zero is Free. Do not treat restaurant menu prices or per-car prices as admission per person.
- Research from official organizer/venue websites, verify dates/times and prices, and preserve source links. Recheck and update existing IDs in place. Do not fabricate missing information. Mark canceled records archived and explain in notes; past dates automatically appear under Past events. Preserve old records; never delete merely because they expired.
- Maintain categories for festivals/markets, restaurants, movies, music/theater, outdoors, classes, games, museums, sports, unusual finds. Add only research relevant to Milford-centered interests; avoid duplicates and false positives.
- Favorites and dismissals are local browser storage, not public GitHub data. They are not shared between browsers/devices.
- Before publishing, validate JSON, unique IDs, source URLs, schema, dates, and test search, quick filters, combined filters, sort, saved/dismissed/restore, archive and mobile layout.
- A later scheduled research task can retrieve and update this file, but scheduled GitHub read/write access must be confirmed before relying on it. No scheduled refresh is configured by this release.
