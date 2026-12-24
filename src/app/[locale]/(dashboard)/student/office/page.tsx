import { VirtualOfficePage } from "@/features/dashboard/shared/virtual-office/components/virtual-office-page";
import { firstSearchParam } from "@/features/dashboard/shared/virtual-office/utils/search-params";

interface OfficePageProps {
    searchParams: Promise<{
        workspace?: string | string[];
        room?: string | string[];
    }>;
}

export default async function OfficePage({ searchParams }: OfficePageProps) {
    const params = await searchParams;
    return (
        <VirtualOfficePage
            workspaceId={firstSearchParam(params.workspace)}
            roomId={firstSearchParam(params.room)}
        />
    );
}
