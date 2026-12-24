import { ActivityItem } from "../types/audit-log.types";


export const activityTimelineData: ActivityItem[] = [
    {
        id: "1",
        title: "Mona Adel edited Youssef Kamal's attendance",
        time: "6:42 PM",
        description: "Reason: internet outage, ticket #4471",
        badges: [
            { label: "Late", variant: "danger" },
            { label: "Excused", variant: "success" },
        ],
    },
    {
        id: "2",
        title: "Hany Fathy started a recording in Studio A",
        time: "5:10 PM",
    },
    {
        id: "3",
        title: "Mona Adel changed the Frontend schedule",
        time: "3:03 PM",
        badges: [
            { label: "18:00–22:00", variant: "danger" },
            { label: "17:30–21:30", variant: "success" },
        ],
    },
    {
        id: "4",
        title: "Mona Adel reconnected Google Drive",
        time: "12:20 PM",
    },
    {
        id: "5",
        title: "Layla Mansour was promoted to mentor",
        time: "9:01 AM",
        badges: [
            { label: "Student", variant: "danger" },
            { label: "Mentor", variant: "success" },
        ],
    },
    {
        id: "6",
        title: "Guest link cirvo.app/g/nov-demo expired",
        time: "Yesterday",
    },
    {
        id: "7",
        title: "Mona Adel revoked Ziad Morsy's sessions on all devices",
        time: "Yesterday",
        description: "Reason: phone changed",
    },
];
