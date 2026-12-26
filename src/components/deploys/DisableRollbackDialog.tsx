import { FunctionComponent, useState } from "react";
import {
  Typography,
  Box,
  alpha,
  useTheme,
  Alert,
  Chip,
  Stack,
  Divider,
  Fade,
  TextField,
  CircularProgress,
} from "@mui/material";
import { Block, WarningAmber } from "@mui/icons-material";
import { DisableRollbackState } from "../../hooks/app";
import RollbackDialogShell from "./RollbackDialogShell";

type DisableRollbackDialogProps = {
  open: boolean;
  appName: string;
  version: number;
  image: string;
  state: DisableRollbackState;
  onConfirm: (reason: string) => void;
  onClose: () => void;
};

const DisableRollbackDialog: FunctionComponent<DisableRollbackDialogProps> = ({
  open,
  appName,
  version,
  image,
  state,
  onConfirm,
  onClose,
}) => {
  const theme = useTheme();
  const [reason, setReason] = useState("");
  const { loading, error, success } = state;

  const isExecuting = loading || success || error;

  const handleConfirm = () => {
    if (reason.trim()) {
      onConfirm(reason.trim());
    }
  };

  const handleClose = () => {
    setReason("");
    onClose();
  };

  const getTitle = () => {
    if (loading) return "Disabling Rollback...";
    if (success) return "Rollback Disabled";
    if (error) return "Failed to Disable";
    return "Disable Rollback";
  };

  const getSubtitle = () => {
    if (loading) return `Disabling rollback for version ${version}`;
    if (success) return `Version ${version} can no longer be used for rollback`;
    if (error) return `Failed to disable rollback for version ${version}`;
    return `Prevent rollback to version ${version}`;
  };

  return (
    <RollbackDialogShell
      open={open}
      version={version}
      state={state}
      color="error"
      Icon={Block}
      loadingIcon={<CircularProgress size={24} />}
      title={getTitle()}
      subtitle={getSubtitle()}
      chip={{
        color: success ? "success" : "error",
        variant: success ? "filled" : "outlined",
      }}
      maxWidth="sm"
      confirmLabel="Disable Rollback"
      confirmDisabled={!reason.trim()}
      onConfirm={handleConfirm}
      onClose={handleClose}
    >
      {/* Confirmation View */}
      {!isExecuting && (
        <Fade in timeout={300}>
          <Box>
            <Alert
              severity="warning"
              icon={<WarningAmber />}
              sx={{
                mb: 3,
                borderRadius: 2,
                "& .MuiAlert-message": { width: "100%" },
              }}
            >
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                This action is irreversible
              </Typography>
              <Typography variant="body2">
                Once disabled, this version will no longer be available for
                rollback. Make sure you have a good reason for this action.
              </Typography>
            </Alert>

            <Box
              sx={{
                p: 2.5,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.background.default, 0.5),
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                mb: 3,
              }}
            >
              <Typography
                variant="overline"
                color="text.secondary"
                fontWeight={600}
                sx={{ letterSpacing: 1 }}
              >
                Version Details
              </Typography>
              <Divider sx={{ my: 1.5 }} />
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Application
                  </Typography>
                  <Chip
                    label={appName}
                    size="small"
                    sx={{
                      fontWeight: 600,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main,
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Version
                  </Typography>
                  <Chip
                    label={`Version ${version}`}
                    size="small"
                    color="error"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                </Box>
                <Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Image
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontFamily: "monospace",
                      fontSize: "0.75rem",
                      p: 1,
                      borderRadius: 1,
                      bgcolor: alpha(theme.palette.common.black, 0.05),
                      wordBreak: "break-all",
                    }}
                  >
                    {image}
                  </Typography>
                </Box>
              </Stack>
            </Box>

            <TextField
              label="Reason for disabling"
              placeholder="e.g., Security vulnerability found, Critical bug discovered..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              fullWidth
              required
              multiline
              rows={2}
              helperText="Please provide a reason why this version should not be used for rollback"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                },
              }}
            />
          </Box>
        </Fade>
      )}

      {/* Result View */}
      {isExecuting && (
        <Fade in timeout={300}>
          <Box>
            {/* Loading state */}
            {loading && (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  py: 6,
                  gap: 2,
                }}
              >
                <CircularProgress size={48} />
                <Typography variant="body1" color="text.secondary">
                  Disabling rollback for version {version}...
                </Typography>
              </Box>
            )}

            {/* Success Alert */}
            {success && (
              <Alert
                severity="success"
                sx={{
                  borderRadius: 2,
                  "& .MuiAlert-message": { width: "100%" },
                }}
              >
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Rollback disabled successfully
                </Typography>
                <Typography variant="body2">
                  Version <strong>{version}</strong> of{" "}
                  <strong>{appName}</strong> can no longer be used for rollback
                  operations.
                </Typography>
              </Alert>
            )}

            {/* Error Alert */}
            {error && (
              <Alert
                severity="error"
                sx={{
                  borderRadius: 2,
                  "& .MuiAlert-message": { width: "100%" },
                }}
              >
                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                  Failed to disable rollback
                </Typography>
                <Typography variant="body2">{error.message}</Typography>
              </Alert>
            )}
          </Box>
        </Fade>
      )}
    </RollbackDialogShell>
  );
};

export default DisableRollbackDialog;
