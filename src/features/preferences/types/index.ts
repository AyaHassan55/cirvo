/** A single editable setting value shown as a labeled input box. */
export interface PreferencesField {
    /** Stable key; also used as the input name. */
    id: string;
    label: string;
    value: string;
}

/** A boolean setting rendered as a divider-topped row with a switch. */
export interface PreferencesToggle {
    /** Stable key; also used as the switch accessible name. */
    id: string;
    label: string;
    /** Optional secondary line rendered under the label. */
    description?: string;
    /** Initial on/off state (comes from the design). */
    defaultChecked?: boolean;
    disabled?: boolean;
}

/** One white card: a title plus optional fields and toggle rows. */
export interface PreferencesSection {
    id: string;
    title: string;
    fields?: PreferencesField[];
    toggles: PreferencesToggle[];
}

/** Optional full-width red-bordered card rendered under the sections. */
export interface PreferencesDangerZone {
    title: string;
    /** Primary line describing the destructive action. */
    message: string;
    /** Secondary consequence line. */
    note: string;
    actionLabel: string;
    onAction?: () => void;
}

export interface PreferencesViewProps {
    sections: PreferencesSection[];
    dangerZone?: PreferencesDangerZone;
}
