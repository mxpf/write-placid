# Trackinghaus for Write Placid

An optional weekly reading report for a Write Placid publication. It shows daily page-view totals and a short observation when the numbers support one.

Each installation covers one publication. The report is public, so the writer can link to it from the site. It counts accepted page loads rather than proving that someone read a whole piece.

## Privacy and hosting

Check the report as a signed-out reader before linking to it. A private source repository does not restrict who can open the published report.

Trackinghaus keeps aggregate counters rather than individual reading histories. Global Privacy Control and Do Not Track prevent collection. The [main Trackinghaus project](https://github.com/mxpf/trackinghaus) explains the measures and their limits.

Running a report requires hosting and a database. This version uses Vercel for the service and Neon for its stored totals; it is not a hosted analytics account supplied by Write Placid.

The [technical reference](TECHNICAL.md) retains the local setup, database and hosting instructions. Start with the [Write Placid setup guide](../../docs/SETUP.md) if you are adding it to a publication.
