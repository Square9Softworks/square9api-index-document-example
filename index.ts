import {
  type AnnotationPayload,
  type FieldDataItem,
  type License,
  type TableDataItem,
  type UploadResponse,
} from "./models";

const baseUrl = process.env.SQUARE9_BASEURL ?? "http://localhost/square9api/api";
const username = process.env.SQUARE9_USERNAME ?? "myuser";
const password = process.env.SQUARE9_PASSWORD ?? "mypassword";

if (!username || !password) {
  throw new Error(
    "Missing Square9 credentials. Set SQUARE9_USERNAME and SQUARE9_PASSWORD, or define them in the index.ts.",
  );
}

const databaseId = 1; // change these values for your environment
const archiveId = 3; // change these values for your environment
const base64EncodedCredentials = btoa(username + ":" + password);
const authorizationHeader = "Basic " + base64EncodedCredentials;

const getToken = async (): Promise<string> => {
  const response = await fetch(`${baseUrl}/licenses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: authorizationHeader,
    },
  });
  const license = (await response.json()) as License;
  return license.Token;
};

const uploadFile = async (token: string, filePath: string) => {
  const file = Bun.file(filePath);

  if (!(await file.exists())) {
    throw new Error(`File not found: ${filePath}`);
  }

  const formData = new FormData();
  formData.append("file", file, "sample.pdf");

  const response = await fetch(`${baseUrl}/files`, {
    method: "POST",
    headers: {
      Authorization: authorizationHeader,
      "auth-token": token,
    },
    body: formData,
  });

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(
      `Upload failed (${response.status} ${response.statusText}): ${bodyText}`,
    );
  }

  const responseValue = (await response.json()) as UploadResponse;

  const uploadedFile = responseValue.files[0];
  if (!uploadedFile) {
    throw new Error("Upload failed.");
  }

  return uploadedFile;
};

const importDocument = async (
  token: string,
  filename: string,
  databaseId: number,
  archiveId: number,
  sessionId: string,
  sessionActions: string,
) => {
  const jsonBody = {
    fields: [],
    files: [
      {
        name: filename,
      },
    ],
  };
  const response = await fetch(
    `${baseUrl}/dbs/${databaseId}/archives/${archiveId}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: authorizationHeader,
        "auth-token": token,
        "Session-ID": sessionId,
        "Session-Actions": sessionActions,
      },
      body: JSON.stringify(jsonBody),
    },
  );

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(
      `Import failed (${response.status} ${response.statusText}): ${bodyText}`,
    );
  }

  const documentString = response.headers.get("Doc-Hashes");
  if (!documentString) {
    throw new Error("Document hashes header was not returned.");
  }

  const documents: { id: number; hash: string }[] = [];
  const documentsAndSecureIds = documentString.split(",");
  for (
    let index = 0, length = documentsAndSecureIds.length;
    index < length;
    index += 2
  ) {
    const documentId = Number(documentsAndSecureIds[index]);
    const documentHash = documentsAndSecureIds[index + 1];
    if (Number.isNaN(documentId)) {
      throw new Error("Document id was not a number.");
    }
    if (!documentHash) {
      throw new Error("Document hash was not found.");
    }
    documents.push({ id: documentId, hash: documentHash });
  }

  const document = documents[0];

  if (!document) {
    throw new Error("No documents were imported.");
  }

  return document;
};

const updateFieldData = async (
  token: string,
  databaseId: number,
  archiveId: number,
  documentId: number,
  documentHash: string,
  sessionId: string,
  sessionActions: string,
) => {
  const fieldData: FieldDataItem[] = [
    {
      ID: 1,
      VAL: "Field data for field 1",
    },
    {
      ID: 3,
      VAL: "",
      MVAL: ["Hello", "World", "Field 3"],
    },
  ];
  const response = await fetch(
    `${baseUrl}/UpdateDocument/databases/${databaseId}/archive/${archiveId}/document/${documentId}/fielddata`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: authorizationHeader,
        "auth-token": token,
        SecureId: documentHash,
        "Session-ID": sessionId,
        "Session-Actions": sessionActions,
      },
      body: JSON.stringify(fieldData),
    },
  );

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(
      `Field data update failed (${response.status} ${response.statusText}): ${bodyText}`,
    );
  }

  // There is no response other than a success status code.
};

const updateTableData = async (
  token: string,
  databaseId: number,
  archiveId: number,
  documentId: number,
  documentHash: string,
  sessionId: string,
  sessionActions: string,
) => {
  const tableData: TableDataItem[] = [
    {
      id: 11,
      fields: [7, 10, 8, 9, 12],
      data: [
        ["hello", "12.23", "", "", ""],
        ["world", "43.32", "", "", ""],
      ],
    },
  ];
  const response = await fetch(
    `${baseUrl}/UpdateDocument/databases/${databaseId}/archive/${archiveId}/document/${documentId}/tabledata`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: authorizationHeader,
        "auth-token": token,
        SecureId: documentHash,
        "Session-ID": sessionId,
        "Session-Actions": sessionActions,
      },
      body: JSON.stringify(tableData),
    },
  );

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(
      `Table data update failed (${response.status} ${response.statusText}): ${bodyText}`,
    );
  }

  // There is no response other than a success status code.
};

const updateAnnotations = async (
  token: string,
  databaseId: number,
  archiveId: number,
  documentId: number,
  documentHash: string,
  sessionId: string,
  sessionActions: string,
) => {
  // The following object creates a note on page 1.
  // The x and y coordinates may not be correct for the sample.pdf.
  const annotationData: AnnotationPayload = {
    "0": [
      {
        type: "text",
        rotation: 0,
        burn: false,
        extra: {
          S9Type: "text",
        },
        fill: {
          color: "#ffff00",
          opacity: 1,
        },
        height: 324.3142144638405,
        movable: true,
        outline: {
          startcap: {
            style: "none",
            width: 10,
            height: 10,
          },
          endcap: {
            style: "none",
            width: 10,
            height: 10,
          },
          color: "#000000",
          opacity: 1,
          width: 1,
        },
        points: [],
        readonly: false,
        resizable: true,
        rotatable: true,
        cornerradius: 0,
        selectable: true,
        selected: false,
        src: "",
        text: {
          value: "hello",
          font: {
            bold: false,
            italic: false,
            strike: false,
            underline: false,
            color: "#000000",
            family: "Arial",
            size: 70,
          },
          align: "left",
        },
        tooltip: "",
        username: "",
        visible: true,
        width: 394.26433915211976,
        x: 1240.02493765586,
        y: 89.02743142144644,
      },
    ],
  };

  const response = await fetch(
    `${baseUrl}/UpdateDocument/databases/${databaseId}/archive/${archiveId}/document/${documentId}/AnnotationData?pageCount=1&useApiCache=true`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: authorizationHeader,
        "auth-token": token,
        SecureId: documentHash,
        "Session-ID": sessionId,
        "Session-Actions": sessionActions,
      },
      body: JSON.stringify(annotationData),
    },
  );

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(
      `Annotation data update failed (${response.status} ${response.statusText}): ${bodyText}`,
    );
  }

  // There is no response other than a success status code.
};

const updateDocument = async (
  token: string,
  databaseId: number,
  archiveId: number,
  documentId: number,
  documentHash: string,
  sessionId: string,
  sessionActions: string,
  replacementFilename: string,
) => {
  const response = await fetch(
    `${baseUrl}/UpdateDocument/databases/${databaseId}/archive/${archiveId}/document/${documentId}/Document?cache=cache&filename=${replacementFilename}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: authorizationHeader,
        "auth-token": token,
        SecureId: documentHash,
        "Session-ID": sessionId,
        "Session-Actions": sessionActions,
      },
    },
  );

  if (!response.ok) {
    const bodyText = await response.text();
    throw new Error(
      `Field data update failed (${response.status} ${response.statusText}): ${bodyText}`,
    );
  }

  // There is no response other than a success status code.
};

try {
  console.log("Logging into Square9API...");

  const token = await getToken();
  console.log("Login succeeded.", token);

  console.log("Uploading sample.pdf to the api cache...");
  const uploadResult = await uploadFile(token, "./sample.pdf");
  console.log("Upload result:", uploadResult);

  console.log("Imported uploaded document...");
  const sessionId = crypto.randomUUID();
  const sessionActions = "fielddata,tabledata,annotationdata,document";

  const importedDocument = await importDocument(
    token,
    uploadResult.name,
    databaseId,
    archiveId,
    sessionId,
    sessionActions,
  );

  console.log("Document imported.", importedDocument);

  await updateFieldData(
    token,
    databaseId,
    archiveId,
    importedDocument.id,
    importedDocument.hash,
    sessionId,
    sessionActions,
  );

  console.log("Field data updated.");

  updateTableData(
    token,
    databaseId,
    archiveId,
    importedDocument.id,
    importedDocument.hash,
    sessionId,
    sessionActions,
  );

  console.log("Table data updated.");

  await updateAnnotations(
    token,
    databaseId,
    archiveId,
    importedDocument.id,
    importedDocument.hash,
    sessionId,
    sessionActions,
  );

  console.log("Annotation data updated.");

  //! Uncomment the code below to replace the document with the `minimal-document.pdf`.

  // Updating a document file cannot be done in a single version session
  // so the below update will create a second document version if the update
  // is occurring in a versioning archive

  // const updateDocumentSessionId = crypto.randomUUID();
  // const updateDocumentActions = "document";

  // const uploadedReplacementFile = await uploadFile(
  //   token,
  //   "./minimal-document.pdf",
  // );
  // await updateDocument(
  //   token,
  //   databaseId,
  //   archiveId,
  //   importedDocument.id,
  //   importedDocument.hash,
  //   updateDocumentSessionId,
  //   updateDocumentActions,
  //   uploadedReplacementFile.name,
  // );

  // console.log("Document updated.");
} catch (error) {
  console.error(error);
}
