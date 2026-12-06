import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

import Console from "../base/Console";
import Subtitle from "../base/Subtitle";

type EventDebugInfoProps = {
  title: string;
  marginTop?: string;
  data: unknown;
};

type Row = [string, unknown];

const mono = { fontFamily: "monospace", fontSize: "0.8125rem" };

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isEmpty = (v: unknown): boolean =>
  v === null ||
  v === undefined ||
  v === "" ||
  (typeof v === "object" && Object.keys(v).length === 0);

const byKey = (a: Row, b: Row) => a[0].localeCompare(b[0]);

// Custom data has no schema in the API. These are the shapes tsuru writes:
// a list of {name, value} form fields, a list holding one object, or an object.
const toRows = (data: unknown): Row[] => {
  if (Array.isArray(data)) {
    if (
      data.length > 0 &&
      data.every((i) => isPlainObject(i) && "name" in i && "value" in i)
    ) {
      // the API builds this list from a Go map, so its order is random
      return data.map((i): Row => [String(i.name), i.value]).sort(byKey);
    }
    if (data.length === 1 && isPlainObject(data[0])) {
      return Object.entries(data[0]).sort(byKey);
    }
    return data.map((v, i): Row => [String(i), v]);
  }
  if (isPlainObject(data)) {
    return Object.entries(data).sort(byKey);
  }
  return [["value", data]];
};

const Nested = ({ value }: { value: object }) => {
  const [open, setOpen] = useState(false);
  const count = Object.keys(value).length;
  const noun = Array.isArray(value) ? "item" : "field";

  return (
    <>
      <Button
        size="small"
        color="inherit"
        aria-expanded={open}
        startIcon={open ? <ExpandMoreIcon /> : <ChevronRightIcon />}
        onClick={() => setOpen(!open)}
        sx={{ textTransform: "none", marginLeft: "-6px" }}
      >
        {count} {noun}
        {count === 1 ? "" : "s"}
      </Button>
      {open && <DataTable data={value} />}
    </>
  );
};

const Value = ({ value }: { value: unknown }) => {
  if (isEmpty(value)) {
    return (
      <Typography component="span" variant="body2" color="text.disabled">
        —
      </Typography>
    );
  }
  if (typeof value === "boolean") {
    return (
      <Chip
        size="small"
        variant="outlined"
        color={value ? "success" : "default"}
        label={String(value)}
      />
    );
  }
  if (Array.isArray(value) && value.every((v) => !isPlainObject(v))) {
    return (
      <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
        {value.map((v, i) => (
          <Chip key={i} size="small" variant="outlined" label={String(v)} />
        ))}
      </Stack>
    );
  }
  if (typeof value === "object") {
    return <Nested value={value as object} />;
  }

  const text = String(value);
  if (/^https?:\/\/\S+$/.test(text)) {
    return (
      <Link
        href={text}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ ...mono, wordBreak: "break-all" }}
      >
        {text}
      </Link>
    );
  }
  return (
    <Box
      sx={{
        ...mono,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word",
        // long values, such as a Dockerfile, scroll instead of stretching the page
        maxHeight: 240,
        overflowY: "auto",
      }}
    >
      {text}
    </Box>
  );
};

const DataTable = ({ data }: { data: unknown }) => {
  const [showEmpty, setShowEmpty] = useState(false);
  const rows = toRows(data);
  const emptyCount = rows.filter(([, v]) => isEmpty(v)).length;
  const visible = showEmpty ? rows : rows.filter(([, v]) => !isEmpty(v));

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableBody>
          {visible.map(([key, value], i) => (
            <TableRow hover key={i}>
              <TableCell
                component="th"
                scope="row"
                sx={{
                  ...mono,
                  color: "text.secondary",
                  verticalAlign: "top",
                  whiteSpace: "nowrap",
                  width: "1%",
                }}
              >
                {key}
              </TableCell>
              <TableCell>
                <Value value={value} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {emptyCount > 0 && (
        <Button
          size="small"
          color="inherit"
          onClick={() => setShowEmpty(!showEmpty)}
          sx={{ textTransform: "none", margin: "4px 10px", opacity: 0.7 }}
        >
          {showEmpty ? "Hide" : "Show"} {emptyCount} empty
        </Button>
      )}
    </TableContainer>
  );
};

const EventDebugInfo = (props: EventDebugInfoProps) => {
  const [raw, setRaw] = useState(false);

  return (
    <>
      <Stack direction="row" alignItems="flex-end" spacing={1}>
        <Subtitle>{props.title}</Subtitle>
        <Button
          size="small"
          onClick={() => setRaw(!raw)}
          sx={{ textTransform: "none" }}
        >
          {raw ? "View table" : "View JSON"}
        </Button>
      </Stack>
      {raw ? (
        <Console whiteSpace="pre">
          {JSON.stringify(props.data, null, 2)}
        </Console>
      ) : (
        <DataTable data={props.data} />
      )}
    </>
  );
};

export { toRows };
export default EventDebugInfo;
