import { Input, SearchInput, Textarea } from "@visaldb/design";

// Both take the same props as the HTML elements.
<Input name="email" type="email" placeholder="name@example.com" required />;
<Textarea name="notes" />;

// className sets the width.
<SearchInput aria-label="Search" placeholder="Search" className="w-56" />;
