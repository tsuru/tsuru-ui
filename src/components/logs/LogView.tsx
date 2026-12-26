import { useEffect, useRef, useState } from "react";
import { useFetch } from "../../contexts/auth";
import { useInterval } from "react-use";
import {
  Button,
  Chip,
  ChipProps,
  Table,
  TableBody,
  TableCell,
  TableCellProps,
  TableContainer,
  TableHead,
  TableRow,
  TableRowProps,
  createTheme,
  styled,
} from "@mui/material";
import { humanDate, logTimestamp } from "../../utils/time";
import Streamer, { LogFilter } from "../../logStreamers/streamer";

type LogViewProps<T> = {
  streamer: Streamer<T>;
  // Memoize it: a new object starts the load again.
  target: T;
  // The names of the two filters, in the URL and in the API query.
  primaryKey: string;
  secondaryKey: string;
  // The filter chips do nothing when this is false.
  clickable?: boolean;
  // When the secondary filter is set, hide the primary chips.
  secondaryHidesPrimary?: boolean;
  cloudProviderLog?: (filter: LogFilter) => string;
};

const darkTheme = createTheme({
  palette: {
    mode: "dark",
  },
});

const LogTableRow = styled(TableRow)<TableRowProps>(() => ({
  backgroundColor: darkTheme.palette.background.default,

  ":hover td": {
    backgroundColor: darkTheme.palette.primary.contrastText,
  },
  "td, th": {
    fontSize: "11px",
    fontFamily: "Monospace",
    color: darkTheme.palette.text.primary,
    borderBottomColor: darkTheme.palette.background.paper,
  },
  th: {
    backgroundColor: darkTheme.palette.background.default,
    color: darkTheme.palette.text.secondary,
  },
}));

const DateLogTableCell = styled(TableCell)<TableCellProps>(() => ({
  width: "120px",
  whiteSpace: "nowrap",
}));

const MessageLogTableCell = styled(TableCell)<TableCellProps>(() => ({
  wordBreak: "break-all",
  fontFamily: "Monospace",
}));

const PrimaryLogChip = styled(Chip)<ChipProps>(() => ({
  fontSize: "11px",
  lineHeight: "1.22",
  color: "var(--mui-palette-primary-contrastText)",
  backgroundColor: "var(--mui-palette-primary-light)",
  ":hover": {
    backgroundColor: "var(--mui-palette-primary-light)",
  },
}));

const SecondaryLogChip = styled(Chip)<ChipProps>(() => ({
  fontSize: "11px",
  lineHeight: "1.22",
  color: "var(--mui-palette-secondary-contrastText)",
  backgroundColor: "var(--mui-palette-secondary-light)",
  ":hover": {
    backgroundColor: "var(--mui-palette-secondary-light)",
  },
}));

const LogView = <T,>({
  streamer,
  target,
  primaryKey,
  secondaryKey,
  clickable = true,
  secondaryHidesPrimary = false,
  cloudProviderLog,
}: LogViewProps<T>) => {
  const fetch = useFetch();
  const [filter, setFilter] = useState<LogFilter>(() => {
    const params = new URLSearchParams(window.location.search);
    const initial: LogFilter = {};
    for (const key of [primaryKey, secondaryKey]) {
      const value = params.get(key);
      if (value) {
        initial[key] = value;
      }
    }
    return initial;
  });
  const [count, setCount] = useState(0);
  const [streaming, setStreaming] = useState(false);

  useEffect(() => {
    if (streaming) {
      streamer.start({ fetch, target, filter });
    } else {
      if (!streamer.bufferPreviousPopulated({ target, filter })) {
        streamer.fillBuffer({ fetch, target, filter });
      }
      streamer.stop();
    }

    return () => streamer.stop();
  }, [filter, fetch, streaming, streamer, target]);

  useEffect(() => {
    const a = new URLSearchParams(filter).toString();
    window.history.replaceState(null, "", `?${a}`);
  }, [filter]);

  const tableRef = useRef<HTMLTableElement>(null);

  useEffect(() => {
    if (tableRef.current && streaming) {
      tableRef.current.scrollIntoView({ block: "end" });
    }
  }, [count, streaming]);

  useInterval(() => {
    setCount(count + 1);
  }, 1000);

  const primary = filter[primaryKey];
  const secondary = filter[secondaryKey];
  const primaryHidden = secondaryHidesPrimary && !!secondary;
  const providerLog = cloudProviderLog ? cloudProviderLog(filter) : "";

  const filteredLines = streamer.buffer.filter(
    (line) =>
      (!primary || line.primary === primary) &&
      (!secondary || line.secondary === secondary)
  );

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-start" }}>
        {primary && !primaryHidden && (
          <PrimaryLogChip
            size="small"
            label={`${primaryKey}: ${primary} ⅹ`}
            title="Clear filter"
            clickable={clickable}
            onClick={() => setFilter({})}
          />
        )}
        {secondary && (
          <SecondaryLogChip
            size="small"
            label={`${secondaryKey}: ${secondary} ⅹ`}
            title="Clear filter"
            clickable={clickable}
            onClick={() => setFilter({})}
          />
        )}

        <Button
          size="small"
          onClick={() => {
            if (streaming) {
              streamer.forceStop();
            }
            setStreaming(!streaming);
          }}
          variant="outlined"
          sx={{ marginLeft: "auto" }}
          color={streaming ? "error" : "primary"}
        >
          {streaming ? "Stop following logs to scroll" : "Follow logs"}
        </Button>

        {providerLog && (
          <Button
            size="small"
            variant="outlined"
            color="primary"
            sx={{ marginLeft: "5px" }}
            href={providerLog}
            target="_blank"
          >
            View logs on Cloud Provider
          </Button>
        )}
      </div>

      {filteredLines.length > 0 && (
        <TableContainer
          sx={{
            height: "calc(100% - 15px)",
            width: "100%",
            overflowY: streaming ? "hidden" : null,
          }}
        >
          <Table
            size="small"
            padding="none"
            stickyHeader
            sx={{ tableLayout: "fixed" }}
            ref={tableRef}
          >
            <TableHead>
              <LogTableRow>
                <DateLogTableCell
                  component="th"
                  scope="header"
                  sx={{ paddingLeft: "10px" }}
                >
                  TIMESTAMP
                </DateLogTableCell>
                <MessageLogTableCell component="th" scope="header">
                  MESSAGE
                </MessageLogTableCell>
              </LogTableRow>
            </TableHead>
            <TableBody>
              {filteredLines.map((line) => (
                <LogTableRow hover key={line.id}>
                  <DateLogTableCell
                    component="td"
                    scope="row"
                    sx={{ paddingLeft: "10px" }}
                  >
                    <span title={humanDate(line.date)}>
                      {logTimestamp(line.date)}
                    </span>
                  </DateLogTableCell>
                  <MessageLogTableCell component="td" scope="row">
                    {!primary && !primaryHidden && line.primary && (
                      <PrimaryLogChip
                        size="small"
                        label={line.primary}
                        clickable={clickable}
                        onClick={() =>
                          setFilter({ [primaryKey]: line.primary })
                        }
                      />
                    )}
                    {!secondary && (
                      <SecondaryLogChip
                        size="small"
                        label={line.secondary}
                        clickable={clickable}
                        onClick={() =>
                          setFilter({ [secondaryKey]: line.secondary })
                        }
                      />
                    )}{" "}
                    {line.message}
                  </MessageLogTableCell>
                </LogTableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </>
  );
};

export default LogView;
