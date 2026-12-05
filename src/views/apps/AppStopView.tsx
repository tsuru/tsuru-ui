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
import { useState } from "react";
import DeployLogViewer from "../../components/deploys/DeployLogViewer";
import DisplayError from "../../components/base/DisplayError";
import { useAppStreamAction } from "../../hooks/app";
import Title from "../../components/base/Title";

const AppStopView = () => {
  const params = useParams();
  const navigate = useNavigate();

  const [stopInitialized, setStopInitialized] = useState(false);

  const { action, stream } = useAppStreamAction(
    `/apps/${params.name}/stop`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    },
    !stopInitialized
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
        <Typography color="text.primary">Stop</Typography>
      </Breadcrumbs>

      {!stopInitialized ? (
        <>
          <Title>Do you want to stop the app {params.name}?</Title>

          <ButtonGroup sx={{ marginTop: "20px" }}>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                setStopInitialized(true);
              }}
            >
              Stop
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
          <Title>Stopping app {params.name}</Title>
          {action.loading && <LinearProgress sx={{ my: 2 }} />}
          {action.error && (
            <Alert severity="error" sx={{ my: 2 }}>
              Error stopping app {params.name}
            </Alert>
          )}
          {action.value && (
            <Alert severity="success" sx={{ my: 2 }}>
              App {params.name} stopped successfully!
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

export default AppStopView;
