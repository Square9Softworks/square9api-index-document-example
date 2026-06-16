/** Describes the license object returned when retrieving a license. */
export interface License {
  /** Token to be included in requests that require a token. */
  Token: string;
}

export interface UploadedFileItem {
  /** Filename as it exists in the cache. This is the fillename used to import a document. */
  name: string;
  /** Contains the original filename of the file uploaded. */
  originalName: string;
}

/** Describes the object return by the upload request. */
export interface UploadResponse {
  files: UploadedFileItem[];
}

/** Field payload item used when setting index data. */
export interface FieldDataItem {
  ID: number;
  VAL: string;
  MVAL?: string[];
}

/** Table payload item used when setting table data. */
export interface TableDataItem {
  id: number;
  /** Field ids for the fields in the table field. */
  fields: number[];
  /** Two dimensional array of row and column data to be stored in the table. */
  data: string[][];
}

export interface AnnotationPayload {
  [pageNumber: string]: AnnotationItem[];
}

export interface AnnotationItem {
  type: string;
  rotation: number;
  burn: boolean;
  extra: AnnotationExtra;
  fill: AnnotationFill;
  height: number;
  movable: boolean;
  outline: AnnotationOutline;
  points: unknown[];
  readonly: boolean;
  resizable: boolean;
  rotatable: boolean;
  cornerradius: number;
  selectable: boolean;
  selected: boolean;
  src: string;
  text: AnnotationText;
  tooltip: string;
  username: string;
  visible: boolean;
  width: number;
  x: number;
  y: number;
}

export interface AnnotationExtra {
  S9Type: string;
}

export interface AnnotationFill {
  color: string;
  opacity: number;
}

export interface AnnotationOutline {
  startcap: AnnotationCap;
  endcap: AnnotationCap;
  color: string;
  opacity: number;
  width: number;
}

export interface AnnotationCap {
  style: string;
  width: number;
  height: number;
}

export interface AnnotationText {
  value: string;
  font: AnnotationFont;
  align: string;
}

export interface AnnotationFont {
  bold: boolean;
  italic: boolean;
  strike: boolean;
  underline: boolean;
  color: string;
  family: string;
  size: number;
}
