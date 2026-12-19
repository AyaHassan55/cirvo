import type {
    MemberFilter,
    MemberRow,
    MembersTeamFilter,
} from "../types";

export const MEMBER_FILTERS: readonly MemberFilter[] = [
    "all",
    "mentors",
    "students",
    "pendingInvites",
];

export const TEAM_FILTERS: readonly MembersTeamFilter[] = [
    "all",
    "frontend",
    "backend",
    "uiux",
];

/**
 * Admin · Members table rows (Figma 360:20712). Names and phone numbers are
 * sample directory data; labels (team, role, presence, membership) are
 * translated by the components.
 */
export const MEMBERS: readonly MemberRow[] = [
    {
        id: "omar-haddad",
        initials: "OH",
        name: "Omar Haddad",
        mobile: "+20 10 1000 2000",
        role: "mentor",
        team: "frontend",
        presence: "online",
        membership: "active",
    },
    {
        id: "sara-nabil",
        initials: "SN",
        name: "Sara Nabil",
        mobile: "+20 10 1731 2397",
        role: "student",
        team: "frontend",
        presence: "online",
        membership: "active",
    },
    {
        id: "youssef-kamal",
        initials: "YK",
        name: "Youssef Kamal",
        mobile: "+20 10 2462 2794",
        role: "student",
        team: "backend",
        presence: "away",
        membership: "active",
    },
    {
        id: "layla-mansour",
        initials: "LM",
        name: "Layla Mansour",
        mobile: "+20 10 3193 3191",
        role: "mentor",
        team: "uiux",
        presence: "offline",
        membership: "active",
    },
    {
        id: "karim-saeed",
        initials: "KS",
        name: "Karim Saeed",
        mobile: "+20 10 3924 3588",
        role: "student",
        team: "backend",
        presence: "online",
        membership: "active",
    },
    {
        id: "nour-hassan",
        initials: "NH",
        name: "Nour Hassan",
        mobile: "+20 10 4655 3985",
        role: "student",
        team: "uiux",
        presence: "inMeeting",
        membership: "active",
    },
    {
        id: "hany-fathy",
        initials: "HF",
        name: "Hany Fathy",
        mobile: "+20 10 5386 4382",
        role: "mentor",
        team: "backend",
        presence: "online",
        membership: "active",
    },
    {
        id: "mariam-tarek",
        initials: "MT",
        name: "Mariam Tarek",
        mobile: "+20 10 6117 4779",
        role: "student",
        team: "frontend",
        presence: "offline",
        membership: "active",
    },
    {
        id: "ahmed-samir",
        initials: "AS",
        name: "Ahmed Samir",
        mobile: "+20 10 6848 5176",
        role: "student",
        team: "backend",
        presence: "online",
        membership: "active",
    },
    {
        id: "farida-ali",
        initials: "FA",
        name: "Farida Ali",
        mobile: "+20 10 7579 5573",
        role: "student",
        team: "uiux",
        presence: "online",
        membership: "active",
    },
    {
        id: "ziad-morsy",
        initials: "ZM",
        name: "Ziad Morsy",
        mobile: "+20 10 8310 5970",
        role: "student",
        team: "frontend",
        presence: "away",
        membership: "invitePending",
    },
    {
        id: "salma-reda",
        initials: "SR",
        name: "Salma Reda",
        mobile: "+20 10 41 6367",
        role: "student",
        team: "frontend",
        presence: "offline",
        membership: "active",
    },
];

export function filterMembers(
    rows: readonly MemberRow[],
    filter: MemberFilter,
    team: MembersTeamFilter,
): MemberRow[] {
    return rows.filter((row) => {
        if (team !== "all" && row.team !== team) return false;

        switch (filter) {
            case "mentors":
                return row.role === "mentor";
            case "students":
                return row.role === "student";
            case "pendingInvites":
                return row.membership === "invitePending";
            default:
                return true;
        }
    });
}
