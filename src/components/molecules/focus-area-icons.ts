import {
    AppleIcon,
    BabyIcon,
    BusIcon,
    GraduationCapIcon,
    HandshakeIcon,
    HardHatIcon,
    HeartPulseIcon,
    HouseIcon,
    LaptopIcon,
    LifeBuoyIcon,
    PaletteIcon,
    PawPrintIcon,
    PuzzleIcon,
    ScaleIcon,
    ShirtIcon,
    ShowerHeadIcon,
    SproutIcon,
    WrenchIcon,
    type LucideIcon,
} from 'lucide-react';

import type { FocusArea } from '@/lib/organizations/options';

/**
 * One decorative icon per focus area. Faith has none on purpose: any symbol
 * would pick one religion. Other has none: it's never shown with one.
 */
export const FOCUS_AREA_ICONS: Partial<Record<FocusArea, LucideIcon>> = {
    food: AppleIcon,
    housing: HouseIcon,
    health: HeartPulseIcon,
    general: HandshakeIcon,
    education: GraduationCapIcon,
    legal: ScaleIcon,
    clothing: ShirtIcon,
    hygiene: ShowerHeadIcon,
    labor: HardHatIcon,
    childcare: BabyIcon,
    arts: PaletteIcon,
    transportation: BusIcon,
    environment: SproutIcon,
    animals: PawPrintIcon,
    lending: WrenchIcon,
    hobbies: PuzzleIcon,
    technology: LaptopIcon,
    disasterRelief: LifeBuoyIcon,
};
