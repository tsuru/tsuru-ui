import { useAsync } from "react-use";
import { useFetch } from "../contexts/auth";
import { Team, TeamGroup, TeamUser, Token } from "../types/auth";
import { fetchJSON, useJSON, useList } from "./fetchJSON";

const useTokens = () => useList<Token>("/tokens", "tokens");

const useToken = (tokenID: string) =>
  useJSON<Token>(`/tokens/${tokenID}`, "token");

const useTeams = () => useList<Team>("/teams", "teams");

const useTeamUsers = (teamID: string) => {
  const fetch = useFetch();
  return useAsync(async () => {
    const users = await fetchJSON<Array<TeamUser>>(
      fetch,
      `/teams/${teamID}/users`,
      "team users"
    );
    return users.sort((a, b) => a.email.localeCompare(b.email));
  }, [fetch, teamID]);
};

const useTeamGroups = (teamID: string) => {
  const fetch = useFetch();
  return useAsync(async () => {
    const groups = await fetchJSON<Array<TeamGroup>>(
      fetch,
      `/teams/${teamID}/groups`,
      "team groups"
    );
    return groups.sort((a, b) => a.group.localeCompare(b.group));
  }, [fetch, teamID]);
};

export { useTokens, useToken, useTeams, useTeamUsers, useTeamGroups };
