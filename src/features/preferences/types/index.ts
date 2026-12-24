import type { HTMLAttributes } from "react";

export interface PreferencesSelectOption {
    value: string;
    label: string;
}

/** A single editable setting value shown as a labeled input or select box. */
export interface PreferencesField {
    /** Stable key; also used as the input name. */
    id: string;
    label: string;
    value: string;
    /** Control type. Defaults to a plain text input. */
    kind?: "input" | "select";
    /** Options used when `kind` is `"select"`. */
    options?: PreferencesSelectOption[];
    placeholder?: string;
    inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
    /** Optional trailing unit rendered inside the input (for example `%`). */
    suffix?: string;
    error?: string;
    disabled?: boolean;
    /** Defaults to `ltr` for technical values. */
    dir?: "ltr" | "rtl" | "auto";
    /** Optional input name override. */
    name?: string;
    /** Provide to make the field controlled. */
    onChange?: (value: string) => void;
}

/** A boolean setting rendered as a divider-topped row with a switch. */
export interface PreferencesToggle {
    /** Stable key; also used as the switch accessible name. */
    id: string;
    label: string;
    /** Optional secondary line rendered under the label. */
    description?: string;
    /** Initial on/off state for uncontrolled usage. */
    defaultChecked?: boolean;
    /** Controlled state. When defined, `defaultChecked` is ignored. */
    checked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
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
