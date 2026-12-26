import { FunctionComponent, ReactNode } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  alpha,
  useTheme,
  LinearProgress,
  Chip,
  ChipProps,
  Slide,
  SvgIconProps,
} from "@mui/material";
import { CheckCircleOutline, ErrorOutline } from "@mui/icons-material";

type RollbackDialogShellProps = {
  open: boolean;
  version: number;
  state: { loading: boolean; error: Error | null; success: boolean };
  // The color of the dialog before the user confirms.
  color: "warning" | "error";
  Icon: FunctionComponent<SvgIconProps>;
  loadingIcon: ReactNode;
  title: string;
  subtitle: string;
  chip: Pick<ChipProps, "color" | "variant">;
  maxWidth: "sm" | "md";
  // Shows a progress bar and keeps the dialog tall while the action runs.
  streams?: boolean;
  confirmLabel: string;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
};

// The frame that the rollback and the disable rollback dialogs share: the
// header that follows the state, the content area, and the buttons.
const RollbackDialogShell: FunctionComponent<RollbackDialogShellProps> = ({
  open,
  version,
  state,
  color,
  Icon,
  loadingIcon,
  title,
  subtitle,
  chip,
  maxWidth,
  streams = false,
  confirmLabel,
  confirmDisabled = false,
  onConfirm,
  onClose,
  children,
}) => {
  const theme = useTheme();
  const { loading, error, success } = state;
  const isExecuting = loading || success || error;

  const headerColor = loading
    ? "primary"
    : success
    ? "success"
    : error
    ? "error"
    : color;
  const headerMain = theme.palette[headerColor].main;
  const iconSx = { color: headerMain, fontSize: 28 };

  return (
    <Dialog
      open={open}
      onClose={success || error ? onClose : undefined}
      maxWidth={maxWidth}
      fullWidth
      TransitionComponent={Slide}
      TransitionProps={{ direction: "up" } as any}
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: "hidden",
          minHeight: streams && isExecuting ? 450 : "auto",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 2,
          p: 3,
          backgroundColor: alpha(headerMain, 0.08),
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 48,
            height: 48,
            borderRadius: 2,
            bgcolor: alpha(headerMain, 0.15),
          }}
        >
          {loading ? (
            loadingIcon
          ) : success ? (
            <CheckCircleOutline sx={iconSx} />
          ) : error ? (
            <ErrorOutline sx={iconSx} />
          ) : (
            <Icon sx={iconSx} />
          )}
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={600}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Box>
        <Chip
          label={`V${version}`}
          size="small"
          {...chip}
          sx={{
            fontWeight: 600,
            fontSize: "0.85rem",
            height: 28,
            px: 0.5,
          }}
        />
      </DialogTitle>

      {streams && loading && (
        <LinearProgress
          sx={{
            height: 3,
            "& .MuiLinearProgress-bar": {
              transition: "none",
            },
          }}
        />
      )}

      <DialogContent sx={{ p: 3 }}>{children}</DialogContent>

      <DialogActions
        sx={{
          p: 2.5,
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
          gap: 1.5,
        }}
      >
        {!isExecuting && (
          <>
            <Button
              onClick={onClose}
              variant="outlined"
              color="inherit"
              sx={{
                px: 3,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={onConfirm}
              variant="contained"
              color={color}
              disabled={confirmDisabled}
              startIcon={<Icon />}
              sx={{
                px: 3,
                borderRadius: 2,
                textTransform: "none",
                fontWeight: 600,
                boxShadow: `0 4px 12px ${alpha(
                  theme.palette[color].main,
                  0.3
                )}`,
                "&:hover": {
                  boxShadow: `0 6px 16px ${alpha(
                    theme.palette[color].main,
                    0.4
                  )}`,
                },
              }}
            >
              {confirmLabel}
            </Button>
          </>
        )}

        {isExecuting && (
          <Button
            onClick={onClose}
            variant={success ? "contained" : "outlined"}
            color={success ? "primary" : "inherit"}
            disabled={loading}
            sx={{
              px: 4,
              borderRadius: 2,
              textTransform: "none",
              fontWeight: 600,
              ...(success && {
                boxShadow: `0 4px 12px ${alpha(
                  theme.palette.primary.main,
                  0.3
                )}`,
              }),
            }}
          >
            {loading ? "Please wait..." : success ? "Done" : "Close"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default RollbackDialogShell;
