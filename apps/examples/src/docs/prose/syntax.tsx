import { Prose } from "@visaldb/design";

// Plain tags, such as what Markdown gives. Only those directly inside are styled.
<Prose>
  <h1>Title</h1>
  <p>
    Text with a <a href="/docs">link</a>, <code>code</code> and <strong>bold</strong>.
  </p>
  <h2>Section</h2>
  <ul>
    <li>A list</li>
  </ul>
  <figure>
    {/* Left as it is: a chart, a picture, your own component. */}
    <figcaption>What it shows</figcaption>
  </figure>
</Prose>;
