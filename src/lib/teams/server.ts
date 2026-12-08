import "server-only";
import { getDbClient } from "@/lib/notifications/server";
import {
  isMissingSchemaRelation,
  loadPublicDiscoveryProfiles,
  type PublicBuilderProfile,
} from "@/lib/settings/server";

export interface TeamSummary {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  isOwner: boolean;
  members: { userId: string; fullName: string; role: string }[];
}

export interface TeamInvitationItem {
  id: string;
  teamId: string;
  teamName: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  status: string;
  createdAt: string;
}

export interface TeamJoinRequestItem {
  id: string;
  teamId: string;
  teamName: string;
  requesterId: string;
  requesterName: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface TeamHubData {
  myTeams: TeamSummary[];
  browseTeams: { id: string; name: string; description: string; ownerId: string; hasRequested: boolean; isMember: boolean }[];
  incomingInvitations: TeamInvitationItem[];
  incomingJoinRequests: TeamJoinRequestItem[];
  discoverableBuilders: PublicBuilderProfile[];
  missingTables: string[];
}

export async function loadTeamHubData(
  userId: string,
  query = "",
  role = ""
): Promise<TeamHubData> {
  const client = getDbClient();
  const discovery = await loadPublicDiscoveryProfiles(query, role);
  const missingTables = new Set<string>(discovery.missingTables);

  if (!client) {
    return {
      myTeams: [],
      browseTeams: [],
      incomingInvitations: [],
      incomingJoinRequests: [],
      discoverableBuilders: discovery.profiles,
      missingTables: ["supabase_env_not_configured"],
    };
  }

  const [teamsRes, membersRes, invitesRes, joinReqRes, profilesRes] = await Promise.all([
    client.from("teams").select("id, name, description, owner_id").order("created_at", { ascending: false }).limit(40),
    client.from("team_members").select("team_id, user_id, role"),
    client.from("team_invitations").select("*").or(`recipient_id.eq.${userId},sender_id.eq.${userId}`).order("created_at", { ascending: false }),
    client.from("team_join_requests").select("*").order("created_at", { ascending: false }),
    client.from("user_profiles").select("user_id, full_name, username"),
  ]);

  if (teamsRes.error && isMissingSchemaRelation(teamsRes.error.code, teamsRes.error.message)) missingTables.add("teams");
  if (membersRes.error && isMissingSchemaRelation(membersRes.error.code, membersRes.error.message)) missingTables.add("team_members");
  if (invitesRes.error && isMissingSchemaRelation(invitesRes.error.code, invitesRes.error.message)) missingTables.add("team_invitations");
  if (joinReqRes.error && isMissingSchemaRelation(joinReqRes.error.code, joinReqRes.error.message)) missingTables.add("team_join_requests");

  const nameMap = new Map<string, string>();
  if (Array.isArray(profilesRes.data)) {
    for (const p of profilesRes.data as Record<string, unknown>[]) {
      const name = String(p.full_name || p.username || "Builder");
      nameMap.set(String(p.user_id), name);
    }
  }

  const teams = Array.isArray(teamsRes.data) ? (teamsRes.data as Record<string, unknown>[]) : [];
  const members = Array.isArray(membersRes.data) ? (membersRes.data as Record<string, unknown>[]) : [];
  const teamNameMap = new Map(teams.map((t) => [String(t.id), String(t.name ?? "Team")]));

  const membersByTeam = new Map<string, { userId: string; fullName: string; role: string }[]>();
  const myTeamIds = new Set<string>();

  for (const m of members) {
    const tid = String(m.team_id);
    const uid = String(m.user_id);
    if (uid === userId) myTeamIds.add(tid);
    const list = membersByTeam.get(tid) ?? [];
    list.push({ userId: uid, fullName: nameMap.get(uid) ?? "Builder", role: String(m.role ?? "member") });
    membersByTeam.set(tid, list);
  }

  for (const t of teams) {
    if (String(t.owner_id) === userId) myTeamIds.add(String(t.id));
  }

  const myTeams: TeamSummary[] = teams
    .filter((t) => myTeamIds.has(String(t.id)))
    .map((t) => {
      const id = String(t.id);
      return {
        id,
        name: String(t.name ?? ""),
        description: String(t.description ?? ""),
        ownerId: String(t.owner_id),
        isOwner: String(t.owner_id) === userId,
        members: membersByTeam.get(id) ?? [],
      };
    });

  const joinRows = Array.isArray(joinReqRes.data) ? (joinReqRes.data as Record<string, unknown>[]) : [];
  const myRequestedTeams = new Set(
    joinRows.filter((jr) => String(jr.requester_id) === userId && String(jr.status) === "pending").map((jr) => String(jr.team_id))
  );

  const browseTeams = teams.map((t) => {
    const id = String(t.id);
    return {
      id,
      name: String(t.name ?? ""),
      description: String(t.description ?? ""),
      ownerId: String(t.owner_id),
      isMember: myTeamIds.has(id),
      hasRequested: myRequestedTeams.has(id),
    };
  });

  const invRows = Array.isArray(invitesRes.data) ? (invitesRes.data as Record<string, unknown>[]) : [];
  const incomingInvitations: TeamInvitationItem[] = invRows
    .filter((i) => String(i.recipient_id) === userId && String(i.status) === "pending")
    .map((i) => ({
      id: String(i.id),
      teamId: String(i.team_id),
      teamName: teamNameMap.get(String(i.team_id)) ?? "Hackathon Team",
      senderId: String(i.sender_id),
      senderName: nameMap.get(String(i.sender_id)) ?? "Team Owner",
      recipientId: String(i.recipient_id),
      recipientName: nameMap.get(String(i.recipient_id)) ?? "You",
      status: String(i.status),
      createdAt: String(i.created_at),
    }));

  const ownedTeamIds = new Set(myTeams.filter((t) => t.isOwner).map((t) => t.id));
  const incomingJoinRequests: TeamJoinRequestItem[] = joinRows
    .filter((jr) => ownedTeamIds.has(String(jr.team_id)) && String(jr.status) === "pending")
    .map((jr) => ({
      id: String(jr.id),
      teamId: String(jr.team_id),
      teamName: teamNameMap.get(String(jr.team_id)) ?? "Hackathon Team",
      requesterId: String(jr.requester_id),
      requesterName: nameMap.get(String(jr.requester_id)) ?? "Builder",
      message: String(jr.message ?? ""),
      status: String(jr.status),
      createdAt: String(jr.created_at),
    }));

  return {
    myTeams,
    browseTeams,
    incomingInvitations,
    incomingJoinRequests,
    discoverableBuilders: discovery.profiles.filter((p) => p.userId !== userId),
    missingTables: Array.from(missingTables),
  };
}
