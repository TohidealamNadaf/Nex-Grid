export interface UltraGridColumn {
  field: string;
  headerName?: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  sortable?: boolean;
  resizable?: boolean;
  hide?: boolean;
  pinned?: 'left' | 'right';
  cellTemplate?: any; // To be used with TemplateRef
  headerCheckboxSelection?: boolean;
  checkboxSelection?: boolean;
  aggFunc?: 'sum' | 'min' | 'max' | 'count' | 'avg';
  pivot?: boolean;
  enableRowGroup?: boolean;
  _leftOffset?: number;
  _rightOffset?: number;
}

export interface ValueColumnModel {
  field: string;
  aggFunc: 'sum' | 'min' | 'max' | 'count' | 'avg';
}
