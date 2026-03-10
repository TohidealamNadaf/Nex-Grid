export type UltraGridNodeType = 'group' | 'leaf' | 'group-footer';

export interface UltraGridNode {
    id: string | number;
    type: UltraGridNodeType;
    level: number;
    parent?: UltraGridGroupNode | null;
    data: any; // For leaves: original data. For groups: aggregated data & group keys.
    selected?: boolean;
    height?: number;
    top?: number; // Used for absolute positioning in virtual scroll
}

export interface UltraGridLeafNode extends UltraGridNode {
    type: 'leaf';
}

export interface UltraGridGroupNode extends UltraGridNode {
    type: 'group';
    groupField: string;
    groupKey: any;
    children: UltraGridNode[];
}

export interface UltraGridGroupFooterNode extends UltraGridNode {
    type: 'group-footer';
    groupField: string;
    groupKey: any;
}

// Backwards compatibility alias
export type UltraGridRow = UltraGridLeafNode | UltraGridGroupNode | UltraGridGroupFooterNode;
