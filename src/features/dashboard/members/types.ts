export type MemberRole = "mentor" | "student";

export type MemberTeam = "frontend" | "backend" | "uiux";

export type MemberPresence = "online" | "away" | "offline" | "inMeeting";

export type MemberMembership = "active" | "invitePending";

export type MemberFilter = "all" | "mentors" | "students" | "pendingInvites";

export type MembersTeamFilter = "all" | MemberTeam;

export interface MemberRow {
    id: string;
    initials: string;
    name: string;
    mobile: string;
    role: MemberRole;
    team: MemberTeam;
    presence: MemberPresence;
    membership: MemberMembership;
}
