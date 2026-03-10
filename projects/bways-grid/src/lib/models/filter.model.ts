/**
 * Condition-based filter model for AG Grid-style advanced filtering.
 * Each column can have up to 2 conditions joined by AND/OR.
 */

// --- Text Filter Types ---
export type TextFilterType =
    | 'contains'
    | 'notContains'
    | 'equals'
    | 'notEqual'
    | 'startsWith'
    | 'endsWith'
    | 'blank'
    | 'notBlank';

// --- Number Filter Types ---
export type NumberFilterType =
    | 'equals'
    | 'notEqual'
    | 'greaterThan'
    | 'greaterThanOrEqual'
    | 'lessThan'
    | 'lessThanOrEqual'
    | 'inRange'
    | 'blank'
    | 'notBlank';

export type FilterConditionType = TextFilterType | NumberFilterType;

export interface FilterCondition {
    type: FilterConditionType;
    value: string;
    valueTo?: string; // For 'inRange' only
}

export type JoinOperator = 'AND' | 'OR';

export interface ColumnConditionFilter {
    condition1: FilterCondition;
    operator: JoinOperator;
    condition2?: FilterCondition;
}
