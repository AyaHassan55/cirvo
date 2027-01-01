import "server-only";

import { getDashboardOrganizationContext } from "@/features/dashboard/shared/utils/action-result";
import { RecordingsClient } from "./recordings-client";


export async function RecordingsPage() {
    const context = await getDashboardOrganizationContext();

    return (
        <RecordingsClient
            organizationId={context?.organizationId ?? null}
            isAdmin={context?.isAdmin ?? false}
        />
    );
}
