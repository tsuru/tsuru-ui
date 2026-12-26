import {
  Alert,
  Breadcrumbs,
  Button,
  ButtonGroup,
  LinearProgress,
  Typography,
} from "@mui/material";
import Link from "../../components/base/MuiLink";
import { useNavigate, useParams } from "react-router-dom";
import { FunctionComponent, useState } from "react";
import DeployLogViewer from "../../components/deploys/DeployLogViewer";
import DisplayError from "../../components/base/DisplayError";
import { useAppStreamAction } from "../../hooks/app";
import Title from "../../components/base/Title";

const actions = {
  start: { label: "Start", ing: "Starting", past: "started", color: "success" },
  stop: { label: "Stop", ing: "Stopping", past: "stopped", color: "error" },
  restart: {
    label: "Restart",
    ing: "Restarting",
    past: "restarted",
    color: "primary",
  },
} as const;

type AppActionViewProps = {
  verb: keyof typeof actions;
};

const AppActionView: FunctionComponent<AppActionViewProps> = ({ verb }) => {
  const params = useParams();
  const navigate = useNavigate();
  const { label, ing, past, color } = actions[verb];

  const [initialized, setInitialized] = useState(false);

  const { action, stream } = useAppStreamAction(
    `/apps/${params.name}/${verb}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    !initialized
  );

  return (
    <>
      <Breadcrumbs aria-label="breadcrumb" sx={{ marginBottom: "10px" }}>
        <Link underline="hover" color="inherit" href="/apps">
          Apps
        </Link>
        <Link underline="hover" color="inherit" href={`/apps/${params.name}`}>
          {params.name}
        </Link>
        <Typography color="text.primary">{label}</Typography>
      </Breadcrumbs>

      {!initialized ? (
        <>
          <Title>
            Do you want to {verb} the app {params.name}?
          </Title>

          <ButtonGroup sx={{ marginTop: "20px" }}>
            <Button
              variant="contained"
              color={color}
              onClick={() => {
                setInitialized(true);
              }}
            >
              {label}
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate(`/apps/${params.name}`)}
            >
              Cancel
            </Button>
          </ButtonGroup>
        </>
      ) : (
        <>
          <Title>
            {ing} app {params.name}
          </Title>
          {action.loading && <LinearProgress sx={{ my: 2 }} />}
          {action.error && (
            <Alert severity="error" sx={{ my: 2 }}>
              Error {ing.toLowerCase()} app {params.name}
            </Alert>
          )}
          {action.value && (
            <Alert severity="success" sx={{ my: 2 }}>
              App {params.name} {past} successfully!
            </Alert>
          )}

          <DeployLogViewer log={stream} />
          {action.error && <DisplayError error={action.error} />}
          {!action.loading && (
            <Button
              variant="contained"
              sx={{ marginTop: "20px" }}
              onClick={() => navigate(`/apps/${params.name}`)}
            >
              Back to App
            </Button>
          )}
        </>
      )}
    </>
  );
};

export default AppActionView;
