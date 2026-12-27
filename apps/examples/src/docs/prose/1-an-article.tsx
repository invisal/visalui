import { Prose } from "@visaldb/design";

export default function Example() {
  return (
    <Prose className="max-w-xl">
      <h1>Backups</h1>
      <p>
        Every database is backed up once a day, and a backup is kept for <strong>30 days</strong>.
        Nothing has to be turned on.
      </p>
      <h2>Restoring one</h2>
      <p>
        A backup is restored into a new database, so the one you have is never overwritten. Run{" "}
        <code>visal restore</code>, or pick a day in the dashboard.
      </p>
      <ol>
        <li>Choose the day to go back to.</li>
        <li>Name the new database.</li>
        <li>Point your app at it when you are sure.</li>
      </ol>
      <blockquote>Restoring 100 GB takes about ten minutes.</blockquote>
    </Prose>
  );
}
