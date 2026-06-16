# square9api-index-document-example

The repository contains an example of how one would use the Square9API to

1. Upload a document to the cache
2. Import that document into an archive
3. Creates a document update session
4. Update its field data
5. Update its table data
6. Update its annotation data
7. Replace the document contents with a new file.

## Running the example

### Setup

Install bun by following the instructions [here](https://bun.com/).

Run the following command: 

```bash
bun install
```

Open the `index.ts` file and update the username, password, database id, and archive id variables to match your GlobalSearch environment. You will also need to update the field ids in the `updateFieldData` and `updateTableData` to match your environment.

### Run
To run:

```bash
bun run index.ts
```

The `sample.pdf` document should be added to the archive with field data, table data, and an annotation. Uncomment the document replacement code block towards the bottom of the `index.ts` to also replace the contents of the imported document with the `minimal-document.pdf`.

This project was created using `bun init` in bun v1.3.14. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
