import {
  Breadcrumbs,
  List,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import { FunctionComponent } from "react";
import Link from "../../components/base/MuiLink";
import Loading from "../Loading";
import WorkspacesIcon from "@mui/icons-material/Workspaces";
import { Https } from "@mui/icons-material";
import Subtitle from "../../components/base/Subtitle";
import Title from "../../components/base/Title";
import DisplayError from "../../components/base/DisplayError";
import { useParams } from "react-router-dom";
import { useCluster } from "../../hooks/provisioner";
import { useTitle } from "react-use";

const ClusterView: FunctionComponent = () => {
  const params = useParams();
  useTitle(`Cluster: ${params.id}`);

  const { value, loading, error } = useCluster(params.id as string);

  if (error) {
    return <DisplayError error={error} />;
  }

  if (loading || !value) {
    return <Loading />;
  }

  const poolsElems = (value.pools || []).map((pool) => (
    <ListItemButton href={`/admin/pools/${pool}`} key={pool}>
      <ListItemIcon>
        <WorkspacesIcon />
      </ListItemIcon>
      <ListItemText primary={pool} />
    </ListItemButton>
  ));

  const addressesElems = (value.addresses || []).map((address) => (
    <ListItemButton href={address} key={address}>
      <ListItemIcon>
        <Https />
      </ListItemIcon>
      <ListItemText primary={address} />
    </ListItemButton>
  ));

  const customData = Object.entries(value.custom_data || {});

  return (
    <>
      <Breadcrumbs aria-label="breadcrumb" sx={{ marginBottom: "10px" }}>
        <Link underline="hover" color="inherit" href="/admin/clusters">
          Clusters
        </Link>
        <Typography>{params.id}</Typography>
      </Breadcrumbs>

      <Subtitle>Provisioner</Subtitle>
      <span>{value.provisioner}</span>

      {addressesElems.length > 0 && (
        <>
          <Subtitle>Addresses</Subtitle>
          <List>{addressesElems}</List>
        </>
      )}

      {poolsElems.length > 0 && (
        <>
          <Subtitle>Pools</Subtitle>
          <List>{poolsElems}</List>
        </>
      )}

      {customData.length > 0 && (
        <>
          <Title>Options (custom data)</Title>
          <TableContainer component={Paper}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Value</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customData.map(([key, val]) => (
                  <TableRow
                    hover
                    key={key}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell
                      component="th"
                      scope="row"
                      sx={{ verticalAlign: "top", whiteSpace: "nowrap" }}
                    >
                      {key}
                    </TableCell>
                    <TableCell
                      sx={{
                        fontFamily: "monospace",
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-all",
                      }}
                    >
                      {val}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </>
  );
};

export default ClusterView;
