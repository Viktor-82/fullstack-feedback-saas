'use client';

import { Vortex } from "@/components/ui/vortex";

export default function VortexWrapper({ children }: { children: React.ReactNode }) {
    return <Vortex>{children}</Vortex>;
}
